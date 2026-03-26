'use client'

import { useState, useEffect } from 'react'

const STEPS = [
  { emoji: '🔍', label: 'Analizando vocabulario…',         color: '#818cf8' },
  { emoji: '🤖', label: 'Generando definiciones con IA…',  color: '#f59e0b' },
  { emoji: '🤖', label: 'Generando definiciones con IA…',  color: '#f59e0b' },
  { emoji: '🧩', label: 'Construyendo el crucigrama…',     color: '#58cc02' },
  { emoji: '🧩', label: 'Construyendo el crucigrama…',     color: '#58cc02' },
  { emoji: '✨', label: '¡Casi listo!',                    color: '#ec4899' },
]

export function LoadingState() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setStep(p => Math.min(p + 1, STEPS.length - 1)), 1500)
    return () => clearInterval(id)
  }, [])

  const current = STEPS[step]
  const dotCount = 3
  const activeDot = Math.floor(step / 2)

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-8">
      {/* Big animated icon */}
      <div
        key={step}
        className="w-28 h-28 rounded-3xl flex items-center justify-center text-6xl animate-bounce shadow-xl"
        style={{ backgroundColor: current.color + '22', border: `3px solid ${current.color}` }}
      >
        {current.emoji}
      </div>

      {/* Progress dots */}
      <div className="flex gap-3 items-center">
        {Array.from({ length: dotCount }).map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-500"
            style={{
              width: i === activeDot ? 32 : 12,
              height: 12,
              backgroundColor: i <= activeDot ? current.color : '#e2e8f0',
            }}
          />
        ))}
      </div>

      <p className="text-slate-600 text-lg font-black">{current.label}</p>
    </div>
  )
}
