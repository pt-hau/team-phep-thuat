import { ELEMENT_ICON, ELEMENT_LABEL, RANK_LABEL, RARITY_BORDER, enhanceMult, gradeMult, gradeStars } from '../data/stamps'
import type { Grade, StampDef } from '../game/types'

/**
 * Thẻ tem gọn (v20): mặt thẻ chỉ còn tên + huy hiệu bậc + chân dung + 1 dòng
 * chỉ số (Công/Thủ/HP). Mọi thông tin chi tiết (kỹ năng, lớp, tốc, cường hóa)
 * chuyển vào modal chi tiết khi bấm vào thẻ. Thẻ SSR/UR có hiệu ứng foil lấp lánh.
 */
export function StampCard({ def, grade, count, selected, onClick, testId, compact = false, enhanceLevel = 0, evolved = false, isLeader = false }: {
  def: StampDef; grade: Grade; count?: number; selected?: boolean; onClick?: () => void; testId?: string; compact?: boolean
  enhanceLevel?: number; evolved?: boolean; isLeader?: boolean
}) {
  const m = gradeMult(grade) * enhanceMult(enhanceLevel) * (evolved ? 1.3 : 1)
  const hp = Math.round(def.hp * m)
  const atk = Math.round(def.atk * m)
  const defStat = Math.round(def.def * m)
  const portraitEmoji = evolved && def.evolvedEmoji ? def.evolvedEmoji : def.emoji
  const foil = def.rarity === 'orange' || def.rarity === 'purple'
  const glow = def.rarity === 'orange'
    ? '0 0 22px rgba(249,115,22,.55), 0 8px 20px rgba(0,0,0,.45)'
    : def.rarity === 'purple'
      ? '0 0 18px rgba(168,85,247,.5), 0 8px 20px rgba(0,0,0,.45)'
      : '0 8px 20px rgba(0,0,0,.45)'
  return (
    <div className={`stamp-perf relative ${selected ? 'ring-4 ring-yellow-300' : ''}`}
      style={{ border: `3px solid ${RARITY_BORDER[def.rarity]}`, boxShadow: glow }}>
      <button data-testid={testId} onClick={onClick} title={`${def.name} · bấm để xem chi tiết`}
        className="block w-full overflow-hidden bg-[#141824] text-left text-white transition hover:scale-[1.02]">
        <div className="flex items-start justify-between px-2 pt-2">
          <span className="min-w-0 truncate text-[13px] font-black leading-tight">{isLeader ? '👑 ' : ''}{evolved ? '✦ ' : ''}{def.name}{enhanceLevel > 0 ? ` +${enhanceLevel}` : ''}</span>
          <span className="ml-2 shrink-0 rounded-sm bg-amber-300 px-1.5 py-0.5 text-[11px] font-black tracking-wide text-slate-900 shadow">{RANK_LABEL[def.rarity]}</span>
        </div>
        <div className={`relative mx-2 mt-1.5 aspect-square overflow-hidden rounded-md bg-gradient-to-br ${def.gradient}`}>
          {foil ? <span className="card-foil" /> : null}
          <span className="absolute left-1.5 top-1 z-10 rounded-full bg-black/45 px-1.5 py-0.5 text-[10px] font-bold">{ELEMENT_ICON[def.element]} {ELEMENT_LABEL[def.element]}</span>
          <span className="absolute right-1.5 top-1 z-10 text-[10px] font-black text-yellow-200" style={{ textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>{gradeStars(grade)}</span>
          {def.art ? (
            <>
              <img src={def.art} alt={def.name} loading="lazy" className="h-full w-full object-cover object-top" style={evolved ? { filter: 'saturate(1.5) brightness(1.08)', boxShadow: 'inset 0 0 0 3px #facc15' } : undefined} />
              {evolved && def.evolvedEmoji ? <span className="absolute bottom-1.5 left-1.5 rounded-full bg-amber-300 px-1.5 py-0.5 text-sm shadow">{def.evolvedEmoji}</span> : null}
            </>
          ) : (
            <div className={`${compact ? 'py-3 text-5xl' : 'py-4 text-6xl'} text-center drop-shadow-lg`}>{portraitEmoji}</div>
          )}
          {count !== undefined ? (
            <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/65 px-2 py-0.5 text-xs font-bold">x{count}</span>
          ) : null}
        </div>
        <div className="flex items-center justify-between px-2 py-2 text-[12px] font-bold">
          <span className="flex items-center gap-2.5">
            <span title="Công">⚔️ {atk}</span>
            <span title="Thủ">🛡️ {defStat}</span>
            <span title="HP">❤️ {hp}</span>
          </span>
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-black text-white/70 ring-1 ring-white/20">ⓘ</span>
        </div>
      </button>
    </div>
  )
}
