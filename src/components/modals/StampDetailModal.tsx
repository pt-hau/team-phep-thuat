import { ELEMENT_ICON, ELEMENT_LABEL, CLASS_DESC, RANK_LABEL, RARITY_BORDER, RARITY_LABEL, ROLE_LABEL, enhanceMult, gradeMult, gradeStars } from '../../data/stamps'
import type { Grade, StampDef } from '../../game/types'
import type { CSSProperties } from 'react'
import { X } from 'lucide-react'
import { CardArtSwap, getCardFaces, rankBadgeClassName, resolveCardFx } from '../cardFx'

/** Modal chi tiết tem (v20): bấm vào thẻ bất kỳ để mở — đầy đủ chỉ số, kỹ năng, lớp. */
export function StampDetailModal({ def, grade, count, enhanceLevel, evolved, isLeader, onClose }: {
  def: StampDef; grade: Grade; count: number; enhanceLevel: number; evolved: boolean; isLeader: boolean; onClose: () => void
}) {
  const m = gradeMult(grade) * enhanceMult(enhanceLevel) * (evolved ? 1.3 : 1)
  const hp = Math.round(def.hp * m)
  const atk = Math.round(def.atk * m)
  const defStat = Math.round(def.def * m)
  const skillName = evolved && def.evolvedSkillName ? def.evolvedSkillName : def.skillName
  const skillDesc = evolved && def.evolvedSkillDesc ? def.evolvedSkillDesc : def.skillDesc
  const skillMult = evolved && def.evolvedSkillMult ? def.evolvedSkillMult : def.skillMult
  const portraitEmoji = evolved && def.evolvedEmoji ? def.evolvedEmoji : def.emoji
  // Đổi ảnh (v24): chỉ SSR mới đổi mặt (UR không đổi) — dùng chung registry
  // với StampCard để modal và thẻ luôn cùng 1 hiệu ứng.
  const detailFx = resolveCardFx(def.rarity)
  const detailFaces = getCardFaces(def, evolved)
  const detailSwapOn = detailFx.swap !== 'none' && detailFaces.length > 1
  const effectLabel = { damage: 'Sát thương', heal: 'Hồi máu', shield: 'Khiên', stun: 'Choáng', burn: 'Đốt', drain: 'Hút máu' }[def.skillEffect]
  const rows = [
    { label: 'Công', icon: '⚔️', value: atk, max: 120 },
    { label: 'Thủ', icon: '🛡️', value: defStat, max: 50 },
    { label: 'HP', icon: '❤️', value: hp, max: 650 },
    { label: 'Tốc', icon: '💨', value: def.spd, max: 20 },
  ]
  return (
    <div data-testid="stamp-detail-modal" className="absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-pop nft-panel nft-panel-roomy max-h-[90dvh] w-full max-w-md overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex gap-3">
            <div className={`nft-portrait relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${def.gradient} shadow-lg`} style={{ border: `3px solid ${RARITY_BORDER[def.rarity]}`, '--c': RARITY_BORDER[def.rarity] } as CSSProperties}>
              {detailSwapOn ? (
                <CardArtSwap faces={detailFaces} style={detailFx.swap} emojiClassName="text-6xl" />
              ) : def.art ? <img src={def.art} alt={def.name} className="h-full w-full object-cover object-top" style={evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} /> : <div className="flex h-full items-center justify-center text-6xl">{portraitEmoji}</div>}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-black leading-tight">{isLeader ? '👑 ' : ''}{evolved ? '✦ ' : ''}{def.name}{enhanceLevel > 0 ? ` +${enhanceLevel}` : ''}</p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className={`rounded px-1.5 py-0.5 text-[11px] font-black ${rankBadgeClassName(def.rarity)}`}>{RANK_LABEL[def.rarity]}</span>
                <span className="text-sm font-black text-yellow-200">{gradeStars(grade)}</span>
                <span className="text-xs text-white/60">Bậc {grade}</span>
              </p>
              <p className="mt-1.5 text-xs text-white/70">{ELEMENT_ICON[def.element]} {ELEMENT_LABEL[def.element]} · {ROLE_LABEL[def.role]}</p>
              <p className="text-xs text-white/60">{RARITY_LABEL[def.rarity]} · {count > 0 ? `Đang có x${count}` : 'Chưa sở hữu'}</p>
            </div>
          </div>
          <button data-testid="close-detail" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <p className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-xs leading-relaxed text-white/75"><b className="text-amber-300">{ROLE_LABEL[def.role]}:</b> {CLASS_DESC[def.role]}</p>
        <div className="mt-3 space-y-2">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-2 text-sm font-bold">
              <span className="w-[68px] shrink-0 whitespace-nowrap text-[13px]">{r.icon} {r.label}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${Math.min(100, (r.value / r.max) * 100)}%` }} />
              </div>
              <span className="w-12 shrink-0 text-right">{r.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 ring-1 ring-amber-300/30">
          <p className="text-sm font-black text-amber-200">⚡ {skillName} · {effectLabel} x{skillMult}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-white/80">{skillDesc}</p>
        </div>
        {enhanceLevel > 0 || evolved ? <p className="mt-2 text-center text-xs font-bold text-emerald-300">{evolved ? 'Đã tiến hóa ✦ · +30% chỉ số, kỹ năng + hình mới ' : ''}{enhanceLevel > 0 ? `Cường hóa +${enhanceLevel}/10` : ''}</p> : null}
        <button onClick={onClose} className="mt-3 w-full nft-btn btn-primary">Đóng</button>
      </div>
    </div>
  )
}
