export type AppState = 'input' | 'loading' | 'playing' | 'error'

export interface GridCell {
  letter: string
  number?: number
  acrossWord?: number
  downWord?: number
  isBlack: boolean
  row: number
  col: number
}

export interface CrosswordData {
  grid: GridCell[][]
  rows: number
  cols: number
  acrossClues: ClueEntry[]
  downClues: ClueEntry[]
}

export interface ClueEntry {
  number: number
  clue: string
  answer: string
  startRow: number
  startCol: number
  length: number
  direction: 'across' | 'down'
}

export interface PlayerCell {
  userLetter: string
  isCorrect?: boolean
}

export interface FocusState {
  row: number
  col: number
  direction: 'across' | 'down'
}

export interface WordClue {
  word: string
  clue: string
}

export type Difficulty = 'basico' | 'intermedio' | 'avanzado'

export interface GenerateRequest {
  words: string[]
  difficulty?: Difficulty
}

export interface GenerateResponse {
  success: boolean
  crossword?: CrosswordData
  error?: string
}

export interface LayoutEntry {
  answer: string
  clue: string
  startx: number
  starty: number
  orientation: 'across' | 'down' | 'none'
  position: number
}
