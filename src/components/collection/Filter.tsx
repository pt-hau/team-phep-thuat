

import type { ReactNode } from 'react'

export function Filter({ label, active, onClick }: { label: ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`compact-choice inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${active ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{label}</button>
  )
}
