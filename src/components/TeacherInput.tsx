'use client'

import { useState } from 'react'

interface TeacherInputProps {
  onGenerate: (words: string[]) => void
  initialWords?: string
}

export function TeacherInput({ onGenerate, initialWords = '' }: TeacherInputProps) {
  const [text, setText] = useState(initialWords)

  const words = text.split('\n').map(w => w.trim()).filter(w => w.length > 1)
  const wordCount = words.length
  const isReady = wordCount >= 3

  const placeholder = `Una palabra por línea. Por ejemplo:\n\namistad\nescuela\nbicicleta\ncomputadora\npelícula\nviaje`

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Hero */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-4 text-4xl"
          style={{ background: 'linear-gradient(135deg, #a78bfa, #818cf8)' }}>
          🧩
        </div>
        <h2 className="text-3xl font-black text-slate-800">
          Tu lista de vocabulario
        </h2>
        <p className="text-slate-500 mt-1.5 font-semibold text-base">
          La IA generará las pistas automáticamente
        </p>
      </div>

      {/* Input card */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Card header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400">
            Palabras
          </span>
          <span
            className="text-xs font-black px-3 py-1.5 rounded-full"
            style={{
              backgroundColor: wordCount === 0 ? '#f1f5f9' :
                wordCount < 3 ? '#fee2e2' : '#dcfce7',
              color: wordCount === 0 ? '#94a3b8' :
                wordCount < 3 ? '#ef4444' : '#16a34a',
            }}
          >
            {wordCount} {wordCount === 1 ? 'palabra' : 'palabras'}
          </span>
        </div>

        <div className="px-5 pb-5">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={placeholder}
            rows={10}
            className="w-full p-4 rounded-2xl font-mono text-sm resize-none focus:outline-none transition-all bg-slate-50 text-slate-700 placeholder-slate-300"
            style={{
              border: '2px solid',
              borderColor: text.length > 0 ? '#818cf8' : '#e2e8f0',
            }}
          />
          <p className="text-xs text-slate-400 font-bold mt-2 ml-1">
            Mínimo 3 · Máximo 25 palabras
          </p>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={() => isReady && onGenerate(words)}
        disabled={!isReady}
        className="btn-press mt-5 w-full py-4 rounded-2xl font-black text-lg text-white"
        style={{
          background: isReady ? '#58cc02' : '#e2e8f0',
          color: isReady ? 'white' : '#94a3b8',
          boxShadow: isReady ? '0 5px 0 #46a302' : 'none',
          cursor: isReady ? 'pointer' : 'not-allowed',
        }}
      >
        {isReady ? '¡Generar Crucigrama! 🚀' : 'Escribe al menos 3 palabras'}
      </button>
    </div>
  )
}
