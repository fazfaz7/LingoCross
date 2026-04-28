'use client'

import { useState, useRef, useCallback } from 'react'
import type { AppState, CrosswordData, ClueEntry, Difficulty } from '@/lib/types'
import { TeacherInput } from '@/components/TeacherInput'
import { LoadingState } from '@/components/LoadingState'
import { CrosswordGrid } from '@/components/CrosswordGrid'
import { ClueList } from '@/components/ClueList'
import { ControlBar } from '@/components/ControlBar'
import { PrintView } from '@/components/PrintView'
import { useCrosswordState } from '@/hooks/useCrosswordState'
import { exportToPDF } from '@/lib/pdfExport'

function countWhite(crossword: CrosswordData) {
  return crossword.grid.flat().filter(c => !c.isBlack).length
}

function CrosswordApp({ crossword, onNewList }: { crossword: CrosswordData; onNewList: () => void }) {
  const [isExportingPDF, setIsExportingPDF] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)
  const [showPrintView, setShowPrintView] = useState(false)

  const {
    playerGrid, focusState, isChecked, activeDirection, activeClueNumber,
    handleCellClick, handleKeyDown, handleCellInput, checkAnswers, resetGrid, setFocus,
  } = useCrosswordState(crossword)

  const handleClueClick = useCallback((clue: ClueEntry) => {
    setFocus({ row: clue.startRow, col: clue.startCol, direction: clue.direction })
  }, [setFocus])

  const handlePDF = useCallback(async () => {
    setShowPrintView(true)
    setIsExportingPDF(true)
    await new Promise(r => requestAnimationFrame(r))
    await new Promise(r => requestAnimationFrame(r))
    try {
      if (printRef.current) await exportToPDF(printRef.current, 'crucigrama')
    } finally {
      setShowPrintView(false)
      setIsExportingPDF(false)
    }
  }, [])

  const totalWhite = countWhite(crossword)
  const filled = playerGrid.flat().filter(c => c.userLetter).length
  const correct = playerGrid.flat().filter(c => c.isCorrect === true).length
  const progress = totalWhite > 0 ? Math.round((filled / totalWhite) * 100) : 0
  const isComplete = isChecked && correct === totalWhite && totalWhite > 0

  const allClues = [...crossword.acrossClues, ...crossword.downClues]
  const activeClue = activeClueNumber !== undefined
    ? allClues.find(c => c.number === activeClueNumber && c.direction === activeDirection)
    : null

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f7f8ff', fontFamily: 'var(--font-nunito), Nunito, sans-serif' }}>

      {/* Header */}
      <header className="bg-white border-b-2 border-slate-100 px-5 py-3 sticky top-0 z-10" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🧩</span>
            <span className="text-lg font-black text-slate-800">LingoCross</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Progress */}
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-32 h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, backgroundColor: '#6366f1' }}
                />
              </div>
              <span className="text-xs font-black text-slate-500">{progress}%</span>
            </div>

            {isChecked && (
              <div className="text-xs font-black px-3 py-1.5 rounded-full"
                style={{ backgroundColor: '#ede9fe', color: '#6366f1' }}>
                ✅ {correct}/{totalWhite}
              </div>
            )}

            <button
              onClick={onNewList}
              className="text-sm font-black transition-colors"
              style={{ color: '#3b82f6' }}
            >
              Nueva lista
            </button>
          </div>
        </div>
      </header>

      {/* Completion banner */}
      {isComplete && (
        <div className="text-center py-4 font-black text-lg text-white"
          style={{ background: 'linear-gradient(90deg, #6366f1, #1cb0f6)' }}>
          🎉 ¡Crucigrama completado! ¡Excelente trabajo! 🎉
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">

          {/* LEFT: Grid + controls — wraps tightly around content */}
          <div className="flex flex-col gap-4 w-fit mx-auto lg:mx-0">

            {/* Active clue chip */}
            <div style={{ minHeight: 44 }}>
              {activeClue && (
                <div
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-bold max-w-xl"
                  style={{
                    backgroundColor: 'white',
                    border: `2px solid ${activeDirection === 'across' ? '#3b82f6' : '#8b5cf6'}`,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                    color: '#1e293b',
                  }}
                >
                  <span
                    className="shrink-0 text-xs font-black px-2 py-1 rounded-xl text-white"
                    style={{ backgroundColor: activeDirection === 'across' ? '#3b82f6' : '#8b5cf6' }}
                  >
                    {activeClue.number} {activeDirection === 'across' ? '→' : '↓'}
                  </span>
                  <span>{activeClue.clue}</span>
                </div>
              )}
            </div>

            {/* Grid card — fits tightly around the grid */}
            <div
              className="bg-white rounded-3xl w-fit"
              style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '2px solid #f1f5f9' }}
            >
              <CrosswordGrid
                crossword={crossword}
                playerGrid={playerGrid}
                focusState={focusState}
                activeDirection={activeDirection}
                activeClueNumber={activeClueNumber}
                isChecked={isChecked}
                onCellClick={handleCellClick}
                onKeyDown={handleKeyDown}
                onCellInput={handleCellInput}
              />
            </div>

            <ControlBar
              onCheck={checkAnswers}
              onReset={resetGrid}
              onPDF={handlePDF}
              onNewList={onNewList}
              isExportingPDF={isExportingPDF}
            />
          </div>

          {/* RIGHT: Clues panel */}
          <div
            className="lg:w-72 xl:w-80 bg-white rounded-3xl p-5 h-fit lg:max-h-[80vh] overflow-y-auto w-full lg:sticky lg:top-20"
            style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '2px solid #f1f5f9' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">📋</span>
              <h2 className="font-black text-slate-800 text-base">Pistas</h2>
            </div>
            <ClueList
              acrossClues={crossword.acrossClues}
              downClues={crossword.downClues}
              activeClueNumber={activeClueNumber}
              activeDirection={activeDirection}
              onClueClick={handleClueClick}
            />
          </div>
        </div>
      </main>

      {showPrintView && (
        <div style={{ position: 'absolute', left: -9999, top: 0, zIndex: -1 }}>
          <PrintView ref={printRef} crossword={crossword} />
        </div>
      )}
    </div>
  )
}

export default function Home() {
  const [appState, setAppState] = useState<AppState>('input')
  const [crossword, setCrossword] = useState<CrosswordData | null>(null)
  const [error, setError] = useState('')
  const [savedWords, setSavedWords] = useState('')

  const handleGenerate = useCallback(async (words: string[], difficulty: Difficulty) => {
    setSavedWords(words.join('\n'))
    setAppState('loading')
    setError('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ words, difficulty }),
      })
      const data = await res.json()
      if (!data.success || !data.crossword) {
        setError(data.error ?? 'Error desconocido.')
        setAppState('error')
        return
      }
      setCrossword(data.crossword)
      setAppState('playing')
    } catch {
      setError('Error de conexión. Verifica tu internet e intenta de nuevo.')
      setAppState('error')
    }
  }, [])

  const handleNewList = useCallback(() => {
    setAppState('input')
    setCrossword(null)
    setError('')
  }, [])

  if (appState === 'playing' && crossword) {
    return <CrosswordApp crossword={crossword} onNewList={handleNewList} />
  }

  /* Floating emojis — language / education themed */
  const floatingLeft = ['📚', '✏️', '🌍', '🎓', '🔤', '🏆']
  const floatingRight = ['💬', '📖', '⭐', '💡', '🎯', '🌟']

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f7f8ff', fontFamily: 'var(--font-nunito), Nunito, sans-serif' }}>
      {/* Header */}
      <header className="bg-white px-5 py-4" style={{ borderBottom: '2px solid #f1f5f9', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
        <div className="flex items-center justify-center gap-2">
          <span className="text-2xl">🧩</span>
          <span className="text-xl font-black text-slate-800">LingoCross</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10 relative overflow-hidden">

        {/* Floating emojis — left side, spread across full height */}
        {floatingLeft.map((emoji, i) => (
          <span
            key={`left-${emoji}`}
            className={`hidden lg:block absolute pointer-events-none select-none ${i % 2 === 0 ? 'float-up' : 'float-down'}`}
            style={{
              left: `${4 + (i % 2) * 4}%`,
              top: `${12 + i * 22}%`,
              fontSize: 38,
              opacity: 0.3,
              animationDelay: `${i * 0.6}s`,
            }}
          >
            {emoji}
          </span>
        ))}

        {/* Floating emojis — right side, spread across full height */}
        {floatingRight.map((emoji, i) => (
          <span
            key={`right-${emoji}`}
            className={`hidden lg:block absolute pointer-events-none select-none ${i % 2 === 0 ? 'float-down' : 'float-up'}`}
            style={{
              right: `${4 + (i % 2) * 4}%`,
              top: `${18 + i * 20}%`,
              fontSize: 38,
              opacity: 0.3,
              animationDelay: `${i * 0.8}s`,
            }}
          >
            {emoji}
          </span>
        ))}

        {appState === 'input' && (
          <TeacherInput onGenerate={handleGenerate} initialWords={savedWords} />
        )}

        {appState === 'loading' && <LoadingState />}

        {appState === 'error' && (
          <div className="w-full max-w-md mx-auto">
            <div className="bg-white rounded-3xl p-8 mb-5 text-center"
              style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '2px solid #fee2e2' }}>
              <div className="text-6xl mb-4">😕</div>
              <h2 className="font-black text-red-500 text-xl mb-2">Algo salió mal</h2>
              <p className="text-slate-500 font-semibold text-sm">{error}</p>
            </div>
            <button
              onClick={handleNewList}
              className="btn-press w-full py-4 rounded-2xl font-black text-lg text-white"
              style={{ backgroundColor: '#6366f1', boxShadow: '0 5px 0 #4338ca' }}
            >
              Intentar de nuevo
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
