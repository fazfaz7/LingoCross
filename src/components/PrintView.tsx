'use client'

import { forwardRef } from 'react'
import type { CrosswordData } from '@/lib/types'
import { CrosswordGrid } from './CrosswordGrid'

interface PrintViewProps {
  crossword: CrosswordData
}

export const PrintView = forwardRef<HTMLDivElement, PrintViewProps>(
  function PrintView({ crossword }, ref) {
    return (
      <div
        ref={ref}
        style={{ width: 700, padding: 32, backgroundColor: '#fff', fontFamily: 'Arial, sans-serif' }}
      >
        <h1 style={{ textAlign: 'center', fontSize: 24, marginBottom: 8, color: '#111' }}>
          LingoCross
        </h1>
        <p style={{ textAlign: 'center', fontSize: 12, color: '#666', marginBottom: 24 }}>
          Completa el crucigrama con las palabras correspondientes
        </p>

        {/* Grid */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
          <CrosswordGrid
            crossword={crossword}
            playerGrid={Array.from({ length: crossword.rows }, () =>
              Array.from({ length: crossword.cols }, () => ({ userLetter: '' }))
            )}
            focusState={null}
            activeDirection="across"
            activeClueNumber={undefined}
            isChecked={false}
            onCellClick={() => {}}
            onKeyDown={() => {}}
            onCellInput={() => {}}
            printMode
          />
        </div>

        {/* Clues */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, color: '#444' }}>
              Horizontal
            </h2>
            {crossword.acrossClues.map(clue => (
              <div key={`p-across-${clue.number}`} style={{ fontSize: 11, marginBottom: 4, lineHeight: 1.4 }}>
                <strong>{clue.number}.</strong> {clue.clue}
              </div>
            ))}
          </div>
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, color: '#444' }}>
              Vertical
            </h2>
            {crossword.downClues.map(clue => (
              <div key={`p-down-${clue.number}`} style={{ fontSize: 11, marginBottom: 4, lineHeight: 1.4 }}>
                <strong>{clue.number}.</strong> {clue.clue}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
)
