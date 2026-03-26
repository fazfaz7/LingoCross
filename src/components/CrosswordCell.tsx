'use client'

import { useRef, useEffect } from 'react'
import type { GridCell, PlayerCell } from '@/lib/types'

interface CrosswordCellProps {
  gridCell: GridCell
  playerCell: PlayerCell
  isFocused: boolean
  isActiveWord: boolean
  isChecked: boolean
  onClick: () => void
  onKeyDown: (e: React.KeyboardEvent) => void
  onInput: (value: string) => void
  cellSize: number
}

export function CrosswordCell({
  gridCell, playerCell, isFocused, isActiveWord, isChecked, onClick, onKeyDown, onInput, cellSize,
}: CrosswordCellProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus({ preventScroll: true })
    }
  }, [isFocused])

  if (gridCell.isBlack) {
    return (
      <div
        style={{ width: cellSize, height: cellSize, backgroundColor: '#1e293b', borderRadius: 2 }}
      />
    )
  }

  // Determine colors
  let bg = '#ffffff'
  let border = '2px solid #cbd5e1'
  let textColor = '#1e293b'

  if (isChecked && playerCell.userLetter) {
    if (playerCell.isCorrect === true) {
      bg = '#f0fdf4'; border = '2px solid #22c55e'; textColor = '#16a34a'
    } else {
      bg = '#fff1f2'; border = '2px solid #ef4444'; textColor = '#dc2626'
    }
  } else if (isFocused) {
    bg = '#dbeafe'; border = '2px solid #3b82f6'; textColor = '#1e40af'
  } else if (isActiveWord) {
    bg = '#eff6ff'; border = '2px solid #93c5fd'
  }

  const numSize = Math.max(7, Math.round(cellSize * 0.22))
  const fontSize = Math.max(11, Math.round(cellSize * 0.42))

  return (
    <div
      style={{ width: cellSize, height: cellSize, backgroundColor: bg, border, borderRadius: 3, position: 'relative', cursor: 'pointer' }}
      onClick={onClick}
    >
      {/* Clue number */}
      {gridCell.number !== undefined && (
        <span style={{
          position: 'absolute', top: 1, left: 2,
          fontSize: numSize, lineHeight: 1, fontWeight: 800,
          color: isFocused ? '#3b82f6' : '#94a3b8',
          pointerEvents: 'none', zIndex: 1,
        }}>
          {gridCell.number}
        </span>
      )}

      {/* Letter */}
      <span style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize, fontWeight: 900, color: textColor, pointerEvents: 'none',
        fontFamily: 'var(--font-nunito), Nunito, sans-serif',
      }}>
        {playerCell.userLetter}
      </span>

      {/* Correct / wrong indicator */}
      {isChecked && playerCell.userLetter && (
        <span style={{
          position: 'absolute', bottom: 0, right: 1,
          fontSize: 8, fontWeight: 900,
          color: playerCell.isCorrect ? '#16a34a' : '#dc2626',
          pointerEvents: 'none',
        }}>
          {playerCell.isCorrect ? '✓' : '✗'}
        </span>
      )}

      {/* Hidden input — onFocus is a no-op to prevent direction-flip bug */}
      <input
        ref={inputRef}
        style={{ opacity: 0, position: 'absolute', inset: 0, width: '100%', height: '100%', cursor: 'pointer' }}
        value={playerCell.userLetter}
        maxLength={2}
        onChange={e => onInput(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => { /* intentional no-op */ }}
        tabIndex={isFocused ? 0 : -1}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-hidden="true"
      />
    </div>
  )
}
