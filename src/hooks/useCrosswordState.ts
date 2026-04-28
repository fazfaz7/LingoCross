'use client'

import { useState, useCallback } from 'react'
import type { CrosswordData, PlayerCell, FocusState } from '@/lib/types'
import { normalizeForCheck } from '@/lib/utils'

function initPlayerGrid(rows: number, cols: number): PlayerCell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ userLetter: '' }))
  )
}

export function useCrosswordState(crossword: CrosswordData) {
  const [playerGrid, setPlayerGrid] = useState<PlayerCell[][]>(() =>
    initPlayerGrid(crossword.rows, crossword.cols)
  )
  const [focusState, setFocusState] = useState<FocusState | null>(null)
  const [isChecked, setIsChecked] = useState(false)
  const [activeDirection, setActiveDirection] = useState<'across' | 'down'>('across')

  const getCell = useCallback(
    (r: number, c: number) =>
      r >= 0 && r < crossword.rows && c >= 0 && c < crossword.cols
        ? crossword.grid[r][c]
        : null,
    [crossword]
  )

  // Move focus in a direction, skipping black cells
  const moveFocus = useCallback(
    (r: number, c: number, dr: number, dc: number): { r: number; c: number } | null => {
      let nr = r + dr
      let nc = c + dc
      while (nr >= 0 && nr < crossword.rows && nc >= 0 && nc < crossword.cols) {
        if (!crossword.grid[nr][nc].isBlack) return { r: nr, c: nc }
        nr += dr
        nc += dc
      }
      return null
    },
    [crossword]
  )

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      const cell = crossword.grid[row][col]
      if (cell.isBlack) return

      if (focusState && focusState.row === row && focusState.col === col) {
        // Toggle direction if cell supports both
        const hasAcross = cell.acrossWord !== undefined
        const hasDown = cell.downWord !== undefined
        if (hasAcross && hasDown) {
          const newDir = activeDirection === 'across' ? 'down' : 'across'
          setActiveDirection(newDir)
          setFocusState({ row, col, direction: newDir })
        }
      } else {
        // Determine preferred direction
        const hasAcross = cell.acrossWord !== undefined
        const hasDown = cell.downWord !== undefined
        let dir = activeDirection
        if (!hasAcross && hasDown) dir = 'down'
        if (hasAcross && !hasDown) dir = 'across'
        setActiveDirection(dir)
        setFocusState({ row, col, direction: dir })
      }
    },
    [focusState, activeDirection, crossword]
  )

  // Advance to next cell in active direction within the same word
  const advanceCursor = useCallback(
    (row: number, col: number, direction: 'across' | 'down') => {
      const dr = direction === 'down' ? 1 : 0
      const dc = direction === 'across' ? 1 : 0
      const next = moveFocus(row, col, dr, dc)
      if (next) {
        const nextCell = crossword.grid[next.r][next.c]
        const wordId = direction === 'across' ? nextCell.acrossWord : nextCell.downWord
        const currentWordId =
          direction === 'across'
            ? crossword.grid[row][col].acrossWord
            : crossword.grid[row][col].downWord
        // Only advance if we're still in the same word
        if (wordId !== undefined && wordId === currentWordId) {
          setFocusState({ row: next.r, col: next.c, direction })
        }
      }
    },
    [moveFocus, crossword]
  )

  const retreatCursor = useCallback(
    (row: number, col: number, direction: 'across' | 'down') => {
      const dr = direction === 'down' ? -1 : 0
      const dc = direction === 'across' ? -1 : 0
      const prev = moveFocus(row, col, dr, dc)
      if (prev) {
        const prevCell = crossword.grid[prev.r][prev.c]
        const wordId = direction === 'across' ? prevCell.acrossWord : prevCell.downWord
        const currentWordId =
          direction === 'across'
            ? crossword.grid[row][col].acrossWord
            : crossword.grid[row][col].downWord
        if (wordId !== undefined && wordId === currentWordId) {
          setFocusState({ row: prev.r, col: prev.c, direction })
        }
      }
    },
    [moveFocus, crossword]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!focusState) return
      const { row, col, direction } = focusState

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        const next = moveFocus(row, col, 0, 1)
        if (next) setFocusState({ row: next.r, col: next.c, direction: 'across' })
        setActiveDirection('across')
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        const next = moveFocus(row, col, 0, -1)
        if (next) setFocusState({ row: next.r, col: next.c, direction: 'across' })
        setActiveDirection('across')
        return
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const next = moveFocus(row, col, 1, 0)
        if (next) setFocusState({ row: next.r, col: next.c, direction: 'down' })
        setActiveDirection('down')
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        const next = moveFocus(row, col, -1, 0)
        if (next) setFocusState({ row: next.r, col: next.c, direction: 'down' })
        setActiveDirection('down')
        return
      }

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        const cell = crossword.grid[row][col]
        const hasAcross = cell.acrossWord !== undefined
        const hasDown = cell.downWord !== undefined
        if (hasAcross && hasDown) {
          const newDir = direction === 'across' ? 'down' : 'across'
          setActiveDirection(newDir)
          setFocusState({ row, col, direction: newDir })
        }
        return
      }

      if (e.key === 'Backspace') {
        e.preventDefault()
        setIsChecked(false)
        const currentLetter = playerGrid[row][col].userLetter
        if (currentLetter) {
          // Clear current cell
          setPlayerGrid(prev => {
            const next = prev.map(r => r.map(c => ({ ...c })))
            next[row][col] = { userLetter: '', isCorrect: undefined }
            return next
          })
        } else {
          // Move backward and clear
          retreatCursor(row, col, direction)
          const dr = direction === 'down' ? -1 : 0
          const dc = direction === 'across' ? -1 : 0
          const prev = moveFocus(row, col, dr, dc)
          if (prev) {
            setPlayerGrid(pg => {
              const next = pg.map(r => r.map(c => ({ ...c })))
              next[prev.r][prev.c] = { userLetter: '', isCorrect: undefined }
              return next
            })
          }
        }
        return
      }

      if (e.key === 'Delete') {
        e.preventDefault()
        setIsChecked(false)
        setPlayerGrid(prev => {
          const next = prev.map(r => r.map(c => ({ ...c })))
          next[row][col] = { userLetter: '', isCorrect: undefined }
          return next
        })
        return
      }

      if (e.key === 'Tab') {
        e.preventDefault()
        const allClues = [...crossword.acrossClues, ...crossword.downClues].sort(
          (a, b) => a.number - b.number || (a.direction === 'across' ? -1 : 1)
        )
        if (allClues.length === 0) return
        const currentWordId =
          direction === 'across'
            ? crossword.grid[row]?.[col]?.acrossWord
            : crossword.grid[row]?.[col]?.downWord
        const currentIdx = allClues.findIndex(
          c => c.number === currentWordId && c.direction === direction
        )
        // If not found (-1), start from 0 (forward) or last (backward)
        const baseIdx = currentIdx === -1 ? (e.shiftKey ? 0 : -1) : currentIdx
        const nextIdx = e.shiftKey
          ? (baseIdx - 1 + allClues.length) % allClues.length
          : (baseIdx + 1) % allClues.length
        const nextClue = allClues[nextIdx]
        if (nextClue) {
          setActiveDirection(nextClue.direction)
          setFocusState({ row: nextClue.startRow, col: nextClue.startCol, direction: nextClue.direction })
        }
        return
      }

      // Letter input
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        const letter = e.key.toUpperCase()
        setIsChecked(false)
        setPlayerGrid(prev => {
          const next = prev.map(r => r.map(c => ({ ...c })))
          next[row][col] = { userLetter: letter, isCorrect: undefined }
          return next
        })
        advanceCursor(row, col, direction)
      }
    },
    [focusState, playerGrid, crossword, moveFocus, advanceCursor, retreatCursor]
  )

  const handleCellInput = useCallback(
    (row: number, col: number, value: string) => {
      // For mobile: handle input from the hidden <input> element
      if (!value) return
      const letter = value.slice(-1).toUpperCase()
      setIsChecked(false)
      setPlayerGrid(prev => {
        const next = prev.map(r => r.map(c => ({ ...c })))
        next[row][col] = { userLetter: letter, isCorrect: undefined }
        return next
      })
      if (focusState) {
        advanceCursor(row, col, focusState.direction)
      }
    },
    [focusState, advanceCursor]
  )

  const checkAnswers = useCallback(() => {
    setPlayerGrid(prev => {
      const next = prev.map((rowArr, r) =>
        rowArr.map((cell, c) => {
          const gridCell = crossword.grid[r][c]
          if (gridCell.isBlack || !cell.userLetter) return cell
          const isCorrect =
            normalizeForCheck(cell.userLetter) === normalizeForCheck(gridCell.letter)
          return { ...cell, isCorrect }
        })
      )
      return next
    })
    setIsChecked(true)
  }, [crossword])

  const resetGrid = useCallback(() => {
    setPlayerGrid(initPlayerGrid(crossword.rows, crossword.cols))
    setIsChecked(false)
    setFocusState(null)
  }, [crossword])

  // Combined setter: updates both focusState and activeDirection together.
  // Using the raw setFocusState alone (e.g. from clue list clicks) would leave
  // activeDirection stale, causing the wrong clue direction to highlight.
  const setFocus = useCallback((fs: FocusState | null) => {
    setFocusState(fs)
    if (fs) setActiveDirection(fs.direction)
  }, [])

  // Determine which word number is currently active
  const activeClueNumber = focusState
    ? activeDirection === 'across'
      ? crossword.grid[focusState.row]?.[focusState.col]?.acrossWord
      : crossword.grid[focusState.row]?.[focusState.col]?.downWord
    : undefined

  return {
    playerGrid,
    focusState,
    isChecked,
    activeDirection,
    activeClueNumber,
    handleCellClick,
    handleKeyDown,
    handleCellInput,
    checkAnswers,
    resetGrid,
    setFocus,
    getCell,
  }
}
