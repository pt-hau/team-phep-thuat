import { ELEMENT_LABEL, CLASS_DESC, EQUIP_RARITY_COLOR, EQUIP_RARITY_LABEL, EQUIP_SLOT_ICON, RANK_LABEL, RARITY_LABEL, ROLE_LABEL, enhanceMult, equipBonusFor, equipName, gradeMult, gradeStars } from '../../data/stamps'
import type { EquipItem, EquippedPair, Grade, StampDef } from '../../game/types'
import { Crown, Heart, Shield, Swords, Wind, X } from 'lucide-react'
import { CardArtSwap, borderClassName, getCardFaces, glossClassName, resolveCardFx } from '../cardFx'
import { SkillIcon } from '../SkillIcon'
import { ElementIcon } from '../ElementIcon'
import { StampArtImg } from '../StampArt'
import { skillIconSrc } from '../../data/skillAssets'

/** Modal chi tiết tem (v20): bấm vào thẻ bất kỳ để mở — đầy đủ chỉ số, kỹ năng, lớp. */
export function StampDetailModal({ def, grade, count, enhanceLevel, evolved, isLeader, equipPair, equipment, onClose }: {
  def: StampDef; grade: Grade; count: number; enhanceLevel: number; evolved: boolean; isLeader: boolean
  /** Trang bị đang gắn cho tem này (v41) — chỉ số hiển thị đã gồm bonus. */
  equipPair?: EquippedPair; equipment?: EquipItem[]
  onClose: () => void
}) {
  const m = gradeMult(grade) * enhanceMult(enhanceLevel) * (evolved ? 1.3 : 1)
  const bonus = equipBonusFor(equipPair, equipment ?? [])
  const hp = Math.round(def.hp * m * (1 + bonus.hpPct))
  const atk = Math.round(def.atk * m * (1 + bonus.atkPct))
  const defStat = Math.round(def.def * m * (1 + bonus.defPct))
  const equipItems = (['weapon', 'armor'] as const).map((slot) => {
    const item = equipPair?.[slot] ? (equipment ?? []).find((i) => i.id === equipPair[slot]) : undefined
    return { slot, item }
  })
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
    { label: 'Công', icon: Swords, value: atk, max: 120 },
    { label: 'Thủ', icon: Shield, value: defStat, max: 50 },
    { label: 'HP', icon: Heart, value: hp, max: 650 },
    { label: 'Tốc', icon: Wind, value: def.spd, max: 20 },
  ]
  return (
    <div data-testid="stamp-detail-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex items-start justify-between">
          <div className="flex gap-3">
            {/* v92: khung ảnh dùng viền chạy 2 cung theo bậc như thẻ Bộ tem
                (NftSlot classes + .cfx-line), ôm sát ảnh, không khoảng xám. */}
            <div data-testid="detail-portrait-frame" className={`nft-slot nft-slot--${def.rarity} ${borderClassName(detailFx)} detail-portrait-frame relative h-28 w-28 shrink-0`}>
              <span className="cfx-line-glow" aria-hidden><span className="cfx-line-rot" aria-hidden /></span>
              <span className="cfx-line" aria-hidden><span className="cfx-line-rot" aria-hidden /></span>
              <div className={`relative h-full w-full overflow-hidden rounded-[13px] bg-gradient-to-br ${def.gradient}`}>
                {detailSwapOn ? (
                  <CardArtSwap faces={detailFaces} style={detailFx.swap} emojiClassName="text-6xl" />
                ) : def.art ? <StampArtImg src={def.art} fallback={def.artFallback} alt={def.name} className="h-full w-full object-cover object-top" style={evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} /> : <div className="flex h-full items-center justify-center text-6xl">{portraitEmoji}</div>}
                <span className={glossClassName(detailFx)} aria-hidden />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-lg font-black leading-tight">{isLeader ? <Crown size={16} className="mr-1 inline text-amber-300" /> : null}{evolved ? '✦ ' : ''}{def.name}{enhanceLevel > 0 ? ` +${enhanceLevel}` : ''}</p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[11px] font-black text-slate-900">{RANK_LABEL[def.rarity]}</span>
                <span className="text-sm font-black text-yellow-200">{gradeStars(grade)}</span>
                <span className="text-xs text-white/60">Bậc {grade}</span>
              </p>
              <p className="mt-1.5 flex flex-wrap items-center gap-1 text-xs text-white/70"><ElementIcon element={def.element} size={18} /> {ELEMENT_LABEL[def.element]}{def.element2 ? <><span>+</span><ElementIcon element={def.element2} size={18} /> {ELEMENT_LABEL[def.element2]}</> : null} · {ROLE_LABEL[def.role]}</p>
              <p className="text-xs text-white/60">{RARITY_LABEL[def.rarity]} · {count > 0 ? `Đang có x${count}` : 'Chưa sở hữu'}</p>
            </div>
          </div>
          <button data-testid="close-detail" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
        <p className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-xs leading-relaxed text-white/75"><b className="text-amber-300">{ROLE_LABEL[def.role]}:</b> {CLASS_DESC[def.role]}</p>
        <div className="mt-3 space-y-2">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-2 text-sm font-bold">
              <span className="flex w-[68px] shrink-0 items-center gap-1 whitespace-nowrap text-[13px]"><r.icon size={14} className="text-amber-300" />{r.label}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${Math.min(100, (r.value / r.max) * 100)}%` }} />
              </div>
              <span className="w-12 shrink-0 text-right">{r.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 ring-1 ring-amber-300/30">
          <div className="flex items-center gap-2.5">
            <SkillIcon testId="detail-skill-icon" src={skillIconSrc(def.key, def.element, def.skillEffect)} size={40} fallback="⚡" />
            <div className="min-w-0">
              <p className="text-sm font-black text-amber-200">{skillName} · {effectLabel} x{skillMult}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/80">{skillDesc}</p>
            </div>
          </div>
        </div>
        {def.skill2Name && def.element2 && def.skill2Effect ? (
          <div className="mt-2 rounded-xl bg-fuchsia-400/10 px-3 py-2 ring-1 ring-fuchsia-300/30">
            <div className="flex items-center gap-2.5">
              <SkillIcon testId="detail-skill2-icon" src={skillIconSrc(undefined, def.element2, def.skill2Effect)} size={40} fallback="✨" />
              <div className="min-w-0">
                <p className="text-sm font-black text-fuchsia-200">{def.skill2Name} · hệ {ELEMENT_LABEL[def.element2]}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/80">{def.skill2Desc}</p>
              </div>
            </div>
          </div>
        ) : null}
        {equipItems.some((e) => e.item) ? (
          <div data-testid="detail-equip" className="mt-3 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/15">
            <p className="flex items-center gap-1.5 text-sm font-black"><Swords size={15} className="text-amber-300" />Trang bị đang gắn</p>
            {equipItems.map(({ slot, item }) => item ? (
              <p key={slot} className="mt-0.5 text-xs font-bold" style={{ color: EQUIP_RARITY_COLOR[item.rarity] }}>
                {EQUIP_SLOT_ICON[slot]} {equipName(item)}{item.level ? ` +${item.level}` : ''} · {EQUIP_RARITY_LABEL[item.rarity]}
              </p>
            ) : null)}
            <p className="mt-0.5 text-xs font-bold text-emerald-300">
              Bonus đã tính vào chỉ số trên: +{Math.round(bonus.atkPct * 1000) / 10}% Công · +{Math.round(bonus.hpPct * 1000) / 10}% HP · +{Math.round(bonus.defPct * 1000) / 10}% Thủ
            </p>
          </div>
        ) : null}
        {enhanceLevel > 0 || evolved ? <p className="mt-2 text-center text-xs font-bold text-emerald-300">{evolved ? 'Đã tiến hóa ✦ · +30% chỉ số, kỹ năng + hình mới ' : ''}{enhanceLevel > 0 ? `Cường hóa +${enhanceLevel}/10` : ''}</p> : null}
        </div>
        <button onClick={onClose} className="modal-footer mt-3 w-full nft-btn btn-primary">Đóng</button>
      </div>
    </div>
  )
}
