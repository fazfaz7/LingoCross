'use client'

interface ControlBarProps {
  onCheck: () => void
  onReset: () => void
  onPDF: () => void
  onNewList: () => void
  isExportingPDF: boolean
}

const BTN_BASE = 'btn-press inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm cursor-pointer border-0'

export function ControlBar({ onCheck, onReset, onPDF, onNewList, isExportingPDF }: ControlBarProps) {
  return (
    <div className="flex flex-wrap gap-3 mt-5">
      <button
        onClick={onCheck}
        className={BTN_BASE}
        style={{ backgroundColor: '#58cc02', color: 'white', boxShadow: '0 4px 0 #46a302' }}
      >
        ✅ Comprobar
      </button>

      <button
        onClick={onReset}
        className={BTN_BASE}
        style={{ backgroundColor: 'white', color: '#64748b', boxShadow: '0 4px 0 #cbd5e1', border: '2px solid #e2e8f0' }}
      >
        🔄 Reiniciar
      </button>

      <button
        onClick={onPDF}
        disabled={isExportingPDF}
        className={BTN_BASE}
        style={{
          backgroundColor: isExportingPDF ? '#e2e8f0' : '#1cb0f6',
          color: isExportingPDF ? '#94a3b8' : 'white',
          boxShadow: isExportingPDF ? 'none' : '0 4px 0 #0a91d1',
          cursor: isExportingPDF ? 'not-allowed' : 'pointer',
        }}
      >
        {isExportingPDF ? '⏳ Generando…' : '📄 Descargar PDF'}
      </button>

      <button
        onClick={onNewList}
        className={BTN_BASE}
        style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}
      >
        📝 Nueva lista
      </button>
    </div>
  )
}
