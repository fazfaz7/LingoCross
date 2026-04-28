'use client'

import { useState } from 'react'
import type { Difficulty } from '@/lib/types'

interface TeacherInputProps {
  onGenerate: (words: string[], difficulty: Difficulty) => void
  initialWords?: string
}

const DIFFICULTIES: { value: Difficulty; label: string; desc: string }[] = [
  { value: 'basico',      label: 'Básico',      desc: 'Vocabulario sencillo, frases para completar' },
  { value: 'intermedio',  label: 'Intermedio',  desc: 'Definiciones claras, nivel medio' },
  { value: 'avanzado',    label: 'Avanzado',    desc: 'Vocabulario rico, descripciones abstractas' },
]

export function TeacherInput({ onGenerate, initialWords = '' }: TeacherInputProps) {
  const [text, setText] = useState(initialWords)
  const [difficulty, setDifficulty] = useState<Difficulty>('intermedio')

  const words = text.split('\n').map(w => w.trim()).filter(w => w.length > 1)
  const wordCount = words.length
  const isReady = wordCount >= 3

  const placeholder = `Una palabra por línea. Por ejemplo:\n\namistad\nescuela\nbicicleta\ncomputadora\npelícula\nviaje`

  return (
    <div className="w-full max-w-md mx-auto relative z-10">

      {/* Hero */}
      <div className="text-center mb-6">
        <div className="text-6xl mb-3">✏️</div>
        <h2 className="text-3xl font-black text-slate-800 leading-tight">
          Tu lista de vocabulario
        </h2>
        <p className="text-slate-400 mt-1.5 font-bold text-sm">
          La IA generará las pistas automáticamente ✨
        </p>
      </div>

      {/* How it works */}
      <div className="flex items-center justify-center gap-4 mb-5 text-xs font-black text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="text-base">📝</span> Escribe palabras
        </div>
        <span style={{ color: '#c7d2fe' }}>›</span>
        <div className="flex items-center gap-1.5">
          <span className="text-base">🤖</span> IA genera pistas
        </div>
        <span style={{ color: '#c7d2fe' }}>›</span>
        <div className="flex items-center gap-1.5">
          <span className="text-base">🧩</span> ¡Listo en segundos!
        </div>
      </div>

      {/* Card */}
      <div
        className="bg-white rounded-3xl p-5"
        style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '2px solid #f1f5f9' }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400">
            Palabras
          </span>
          <span
            className="text-xs font-black px-3 py-1.5 rounded-full"
            style={{
              backgroundColor: wordCount === 0 ? '#f1f5f9' : wordCount < 3 ? '#fee2e2' : '#ede9fe',
              color: wordCount === 0 ? '#94a3b8' : wordCount < 3 ? '#ef4444' : '#6366f1',
            }}
          >
            {wordCount} {wordCount === 1 ? 'palabra' : 'palabras'}
          </span>
        </div>

        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={placeholder}
          rows={10}
          className="w-full p-4 rounded-2xl font-mono text-sm resize-none focus:outline-none transition-all bg-slate-50 text-slate-700 placeholder-slate-300"
          style={{
            border: '2px solid',
            borderColor: text.length > 0 ? '#6366f1' : '#e2e8f0',
          }}
        />

        <p className="text-xs text-slate-400 font-bold mt-2 ml-1">
          Mínimo 3 · Máximo 25 palabras
        </p>
      </div>

      {/* Difficulty selector */}
      <div
        className="bg-white rounded-3xl p-4 mt-3"
        style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '2px solid #f1f5f9' }}
      >
        <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-3">
          Dificultad de las pistas
        </span>
        <div className="flex gap-2">
          {DIFFICULTIES.map(({ value, label, desc }) => {
            const isSelected = difficulty === value
            return (
              <button
                key={value}
                onClick={() => setDifficulty(value)}
                title={desc}
                className="flex-1 py-2.5 rounded-2xl text-xs font-black transition-all"
                style={{
                  backgroundColor: isSelected ? '#6366f1' : '#f1f5f9',
                  color: isSelected ? 'white' : '#64748b',
                  boxShadow: isSelected ? '0 3px 0 #4338ca' : 'none',
                  transform: isSelected ? 'translateY(-1px)' : 'none',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
        <p className="text-xs text-slate-400 font-semibold mt-2 ml-1">
          {DIFFICULTIES.find(d => d.value === difficulty)?.desc}
        </p>
      </div>

      {/* CTA — always says the same thing, just dimmed when not ready */}
      <button
        onClick={() => isReady && onGenerate(words, difficulty)}
        disabled={!isReady}
        className="btn-press mt-4 w-full py-4 rounded-2xl font-black text-lg text-white"
        style={{
          backgroundColor: '#6366f1',
          opacity: isReady ? 1 : 0.4,
          boxShadow: isReady ? '0 5px 0 #4338ca' : 'none',
          cursor: isReady ? 'pointer' : 'not-allowed',
        }}
      >
        ¡Generar Crucigrama! 🚀
      </button>
    </div>
  )
}
