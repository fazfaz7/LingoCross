'use client'

import type { ClueEntry } from '@/lib/types'

interface ClueListProps {
  acrossClues: ClueEntry[]
  downClues: ClueEntry[]
  activeClueNumber: number | undefined
  activeDirection: 'across' | 'down'
  onClueClick: (clue: ClueEntry) => void
}

function ClueSection({
  title, icon, color, clues, activeClueNumber, activeDirection, directionKey, onClueClick,
}: {
  title: string; icon: string; color: string
  clues: ClueEntry[]
  activeClueNumber: number | undefined
  activeDirection: 'across' | 'down'
  directionKey: 'across' | 'down'
  onClueClick: (clue: ClueEntry) => void
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2.5 px-1">
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-black"
          style={{ backgroundColor: color }}
        >
          {icon}
        </div>
        <span className="text-xs font-black uppercase tracking-widest" style={{ color }}>
          {title}
        </span>
      </div>

      <ul className="space-y-1">
        {clues.map(clue => {
          const isActive = activeDirection === directionKey && activeClueNumber === clue.number
          return (
            <li
              key={`${directionKey}-${clue.number}`}
              onClick={() => onClueClick(clue)}
              className="flex gap-2.5 px-3 py-2.5 rounded-2xl cursor-pointer transition-all text-sm font-semibold select-none"
              style={{
                backgroundColor: isActive ? color : 'transparent',
                color: isActive ? 'white' : '#475569',
              }}
              onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = '#f1f5f9' }}
              onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
            >
              <span
                className="shrink-0 font-black text-right"
                style={{ minWidth: 20, color: isActive ? 'white' : color }}
              >
                {clue.number}.
              </span>
              <span className="leading-snug">{clue.clue}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function ClueList({ acrossClues, downClues, activeClueNumber, activeDirection, onClueClick }: ClueListProps) {
  return (
    <div className="flex flex-col gap-5">
      <ClueSection
        title="Horizontal" icon="→" color="#3b82f6"
        clues={acrossClues} activeClueNumber={activeClueNumber}
        activeDirection={activeDirection} directionKey="across" onClueClick={onClueClick}
      />
      <div className="border-t-2 border-slate-100" />
      <ClueSection
        title="Vertical" icon="↓" color="#8b5cf6"
        clues={downClues} activeClueNumber={activeClueNumber}
        activeDirection={activeDirection} directionKey="down" onClueClick={onClueClick}
      />
    </div>
  )
}
