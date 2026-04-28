'use client'

import { CrosswordCell } from './CrosswordCell'
import type { CrosswordData, PlayerCell, FocusState } from '@/lib/types'

interface CrosswordGridProps {
  crossword: CrosswordData
  playerGrid: PlayerCell[][]
  focusState: FocusState | null
  activeDirection: 'across' | 'down'
  activeClueNumber: number | undefined
  isChecked: boolean
  onCellClick: (row: number, col: number) => void
  onKeyDown: (e: React.KeyboardEvent) => void
  onCellInput: (row: number, col: number, value: string) => void
  printMode?: boolean
}

function getCellSize(cols: number, printMode: boolean): number {
  if (printMode) return 26
  if (cols <= 6) return 58
  if (cols <= 8) return 52
  if (cols <= 11) return 46
  if (cols <= 14) return 42
  if (cols <= 18) return 36
  return 30
}

export function CrosswordGrid({
  crossword, playerGrid, focusState, activeDirection, activeClueNumber,
  isChecked, onCellClick, onKeyDown, onCellInput, printMode = false,
}: CrosswordGridProps) {
  const cellSize = getCellSize(crossword.cols, printMode)
  const gap = printMode ? 2 : 3

  return (
    <div
      style={{
        display: 'inline-grid',
        gridTemplateColumns: `repeat(${crossword.cols}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${crossword.rows}, ${cellSize}px)`,
        gap,
        padding: printMode ? 8 : 12,
        backgroundColor: '#e2e8f0',
        borderRadius: printMode ? 6 : 16,
        boxShadow: printMode ? 'none' : '0 8px 32px rgba(0,0,0,0.10)',
      }}
    >
      {crossword.grid.map((row, r) =>
        row.map((cell, c) => {
          const isFocused = !printMode && focusState?.row === r && focusState?.col === c
          const wordId = activeDirection === 'across' ? cell.acrossWord : cell.downWord
          const isActiveWord = !printMode && wordId !== undefined && wordId === activeClueNumber

          return (
            <CrosswordCell
              key={`${r}-${c}`}
              gridCell={cell}
              playerCell={printMode ? { userLetter: '' } : playerGrid[r][c]}
              isFocused={!!isFocused}
              isActiveWord={!!isActiveWord}
              isChecked={!printMode && isChecked}
              onClick={() => !printMode && onCellClick(r, c)}
              onKeyDown={e => !printMode && onKeyDown(e)}
              onInput={val => !printMode && onCellInput(r, c, val)}
              cellSize={cellSize}
            />
          )
        })
      )}
    </div>
  )
}
