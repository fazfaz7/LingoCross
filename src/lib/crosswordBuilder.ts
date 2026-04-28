import layoutGenerator from 'crossword-layout-generator'
import type { CrosswordData, GridCell, ClueEntry, WordClue } from './types'
import { normalizeSpanish } from './utils'

export function buildCrossword(wordClues: WordClue[]): CrosswordData | null {
  if (wordClues.length < 2) return null

  // Build a map from normalized -> original word (preserving accents)
  const normalizedToOriginal: Record<string, string> = {}
  for (const wc of wordClues) {
    const normalized = normalizeSpanish(wc.word).toUpperCase()
    normalizedToOriginal[normalized] = wc.word.toUpperCase()
  }

  // Prepare input for the layout generator (uses normalized ASCII words)
  const inputWords = wordClues.map(wc => ({
    answer: normalizeSpanish(wc.word).toUpperCase(),
    clue: wc.clue,
  }))

  const MAX_GRID = 20

  let layoutResult: ReturnType<typeof layoutGenerator.generateLayout>
  try {
    layoutResult = layoutGenerator.generateLayout(inputWords)
  } catch {
    return null
  }

  if (!layoutResult?.result || !Array.isArray(layoutResult.result)) return null
  let placed = layoutResult.result.filter(e => e.orientation !== 'none')

  if (placed.length === 0) return null

  // Compute bounding box (library uses 1-based coords)
  const computeBounds = (entries: typeof placed) => {
    let maxRow = 0, maxCol = 0
    for (const entry of entries) {
      if (entry.orientation === 'across') {
        maxCol = Math.max(maxCol, entry.startx - 1 + entry.answer.length)
        maxRow = Math.max(maxRow, entry.starty)
      } else {
        maxRow = Math.max(maxRow, entry.starty - 1 + entry.answer.length)
        maxCol = Math.max(maxCol, entry.startx)
      }
    }
    return { maxRow, maxCol }
  }

  // If grid exceeds max size, iteratively remove the longest word that
  // extends beyond bounds until it fits within MAX_GRID x MAX_GRID
  let bounds = computeBounds(placed)
  while ((bounds.maxRow > MAX_GRID || bounds.maxCol > MAX_GRID) && placed.length > 2) {
    // Remove the word that contributes most to the oversized dimension
    placed = placed.filter(entry => {
      const endRow = entry.orientation === 'down'
        ? entry.starty - 1 + entry.answer.length
        : entry.starty
      const endCol = entry.orientation === 'across'
        ? entry.startx - 1 + entry.answer.length
        : entry.startx
      return endRow <= MAX_GRID && endCol <= MAX_GRID
    })
    bounds = computeBounds(placed)
  }

  if (placed.length === 0) return null

  const rows = bounds.maxRow
  const cols = bounds.maxCol

  // Initialize grid with all black cells
  const grid: GridCell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      letter: '',
      isBlack: true,
      row: r,
      col: c,
    }))
  )

  // Build clue lookup from normalized answer
  const clueByNormalized: Record<string, string> = {}
  for (const wc of wordClues) {
    clueByNormalized[normalizeSpanish(wc.word).toUpperCase()] = wc.clue
  }

  // Paint placed words into the grid
  const placedEntries: Array<{
    normalizedAnswer: string
    orientation: 'across' | 'down'
    startRow: number
    startCol: number
    position: number
  }> = []

  for (const entry of placed) {
    if (entry.orientation === 'none') continue
    const orientation = entry.orientation as 'across' | 'down'
    const startRow = entry.starty - 1
    const startCol = entry.startx - 1
    const normalizedAnswer = entry.answer
    const originalWord = normalizedToOriginal[normalizedAnswer] ?? normalizedAnswer
    const letters = originalWord.split('')

    letters.forEach((letter, i) => {
      const r = orientation === 'down' ? startRow + i : startRow
      const c = orientation === 'across' ? startCol + i : startCol
      grid[r][c].letter = letter
      grid[r][c].isBlack = false
      if (orientation === 'across') grid[r][c].acrossWord = entry.position
      if (orientation === 'down') grid[r][c].downWord = entry.position
    })

    placedEntries.push({ normalizedAnswer, orientation, startRow, startCol, position: entry.position })
  }

  // Assign clue numbers: top-to-bottom, left-to-right
  // A cell gets a number if it starts an across or down word
  const wordStartCells: Array<{ r: number; c: number }> = []

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = grid[r][c]
      if (cell.isBlack) continue

      const startsAcross =
        cell.acrossWord !== undefined &&
        (c === 0 || grid[r][c - 1].isBlack)

      const startsDown =
        cell.downWord !== undefined &&
        (r === 0 || grid[r - 1][c].isBlack)

      if (startsAcross || startsDown) {
        wordStartCells.push({ r, c })
      }
    }
  }

  // Assign sequential numbers to word-start cells
  const cellToNumber: Record<string, number> = {}
  wordStartCells.forEach(({ r, c }, idx) => {
    const num = idx + 1
    grid[r][c].number = num
    cellToNumber[`${r},${c}`] = num
  })

  // Build clue entries
  const acrossClues: ClueEntry[] = []
  const downClues: ClueEntry[] = []

  for (const pe of placedEntries) {
    const key = `${pe.startRow},${pe.startCol}`
    const number = cellToNumber[key]
    if (number === undefined) continue

    const originalWord = normalizedToOriginal[pe.normalizedAnswer] ?? pe.normalizedAnswer
    const clue = clueByNormalized[pe.normalizedAnswer] ?? `Palabra: ${originalWord.toLowerCase()}`
    const entry: ClueEntry = {
      number,
      clue,
      answer: originalWord,
      startRow: pe.startRow,
      startCol: pe.startCol,
      length: originalWord.length,
      direction: pe.orientation,
    }

    if (pe.orientation === 'across') acrossClues.push(entry)
    else downClues.push(entry)
  }

  acrossClues.sort((a, b) => a.number - b.number)
  downClues.sort((a, b) => a.number - b.number)

  // Update acrossWord/downWord references to use the new sequential numbers
  for (const entry of acrossClues) {
    for (let i = 0; i < entry.length; i++) {
      grid[entry.startRow][entry.startCol + i].acrossWord = entry.number
    }
  }
  for (const entry of downClues) {
    for (let i = 0; i < entry.length; i++) {
      grid[entry.startRow + i][entry.startCol].downWord = entry.number
    }
  }

  return { grid, rows, cols, acrossClues, downClues }
}
