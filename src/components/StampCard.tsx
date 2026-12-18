import { Crown, Heart, Shield, Swords } from 'lucide-react'
import { RANK_LABEL, enhanceMult, gradeMult, gradeStars, hasAnimatedArt } from '../data/stamps'
import type { Grade, StampDef } from '../game/types'
import { CardArtSwap, getCardFaces, glossClassName, resolveCardFx, type CardFx } from './cardFx'
import { SkillIcon } from './SkillIcon'
import { ElementIcon } from './ElementIcon'
import { AnimatedStampArt, StampArtImg } from './StampArt'
import { skillIconSrc } from '../data/skillAssets'

/**
 * Thẻ tem gọn kiểu NFT (v22); hiệu ứng thẻ v24 theo registry cardFx:
 * viền do NftSlot bọc ngoài (class cfx-b-*), tráng gương + đổi ảnh ở đây
 * (class cfx-g-* / CardArtSwap, LUÔN BẬT không cần hover). v32 khôi phục
 * đúng v29 (viền xoay conic + nhãn vàng + gương cũ), GIỮ từ v30: hover
 * chỉ nghiêng chân dung 3D nhẹ, kích thước thẻ không đổi (bỏ hover:scale).
 * Truyền `fx` để custom 1 thẻ riêng (cùng object với prop fx của NftSlot
 * bọc ngoài); không truyền thì lấy default theo bậc. Viền/border của thẻ
 * nằm ở NftSlot.
 */
export function StampCard({ def, grade, count, selected, onClick, testId, compact = false, enhanceLevel = 0, evolved = false, isLeader = false, fx, framelessAnimated = false }: {
  def: StampDef; grade: Grade; count?: number; selected?: boolean; onClick?: () => void; testId?: string; compact?: boolean
  enhanceLevel?: number; evolved?: boolean; isLeader?: boolean; fx?: Partial<CardFx>
  /** v134: ngữ cảnh nâng cấp — tem có GIF hiện nhân vật idle chuyển động
   *  KHÔNG VIỀN (bỏ nền thẻ/gloss/gradient, nơi gọi cũng bỏ NftSlot).
   *  Mặc định false: card bình thường luôn ảnh bìa tĩnh. */
  framelessAnimated?: boolean
}) {
  const frameless = framelessAnimated && hasAnimatedArt(def.key)
  const m = gradeMult(grade) * enhanceMult(enhanceLevel) * (evolved ? 1.3 : 1)
  const hp = Math.round(def.hp * m)
  const atk = Math.round(def.atk * m)
  const defStat = Math.round(def.def * m)
  const portraitEmoji = evolved && def.evolvedEmoji ? def.evolvedEmoji : def.emoji
  const resolved = resolveCardFx(def.rarity, fx)
  const faces = getCardFaces(def, evolved)
  const swapOn = resolved.swap !== 'none' && faces.length > 1
  return (
    <div data-animated-frameless={frameless || undefined} className={`stamp-perf relative ${frameless ? '' : 'rounded-lg'} ${selected ? 'ring-4 ring-yellow-300' : ''}`}
      style={frameless ? undefined : { boxShadow: '0 8px 20px rgba(0,0,0,.45)' }}>
      <button data-testid={testId} onClick={onClick} title={`${def.name} · bấm để xem chi tiết`}
        className={`block w-full overflow-hidden text-left text-white transition active:scale-95 ${frameless ? 'bg-transparent' : 'rounded-lg bg-gradient-to-b from-[#1d1038] to-[#0b0618]'}`}>
        <div className="flex items-start justify-between px-1.5 pt-1.5">
          <span className="min-w-0 truncate text-[12px] font-black leading-tight">{isLeader ? <Crown size={12} className="mr-0.5 inline text-amber-300" /> : null}{evolved ? '✦ ' : ''}{def.name}{enhanceLevel > 0 ? ` · Cấp ${enhanceLevel}` : ''}</span>
          {frameless ? null : <span className="ml-1 shrink-0 rounded-sm bg-amber-300 px-1 py-px text-[10px] font-black tracking-wide text-slate-900 shadow">{RANK_LABEL[def.rarity]}</span>}
        </div>
        <div className={`stamp-portrait relative mt-1 ${frameless ? 'mx-0 aspect-[4/5]' : `mx-1.5 aspect-square overflow-hidden rounded-md bg-gradient-to-br ${def.gradient}`}`}>
          {frameless ? (
            <AnimatedStampArt stampKey={def.key} rarity={def.rarity} kind="idle" fallback={def.art} alt={def.name} className="h-full w-full object-contain" />
          ) : swapOn ? (
            <CardArtSwap faces={faces} style={resolved.swap} />
          ) : def.art ? (
            <>
              <StampArtImg src={def.art} fallback={def.artFallback} alt={def.name} loading="lazy" className="h-full w-full object-cover object-top" style={evolved ? { filter: 'saturate(1.5) brightness(1.08)', boxShadow: 'inset 0 0 0 3px #facc15' } : undefined} />
              {evolved && def.evolvedEmoji ? <span className="absolute bottom-1 left-1 rounded-full bg-amber-300 px-1.5 py-0.5 text-sm shadow">{def.evolvedEmoji}</span> : null}
            </>
          ) : (
            <div className={`${compact ? 'py-2 text-4xl' : 'py-3 text-5xl'} text-center drop-shadow-lg`}>{portraitEmoji}</div>
          )}
          {frameless ? null : <span className={glossClassName(resolved)} aria-hidden />}
          {/* v70: hệ trên thẻ chỉ hiện ICON (bỏ chữ Nước/Lửa/Sét), title giữ tên hệ. */}
          {frameless ? null : <>
          <span className="absolute left-1 top-1 z-10"><ElementIcon element={def.element} size={20} /></span>
          {def.element2 ? <span className="absolute left-[24px] top-1 z-10 rounded-[22%] ring-1 ring-fuchsia-300/70"><ElementIcon element={def.element2} size={20} /></span> : null}
          <span className="absolute right-1 top-1 z-10 text-[9px] font-black text-yellow-200" style={{ textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>{gradeStars(grade)}</span>
          <span title={def.skillName} className="absolute bottom-1 left-1 z-10 flex h-[22px] w-[22px] items-center justify-center rounded-md bg-black/45">
            <SkillIcon src={skillIconSrc(def.key, def.element, def.skillEffect)} size={20} fallback="✨" />
          </span>
          {count !== undefined ? (
            <span className="absolute bottom-1 right-1 rounded-full bg-black/65 px-1.5 py-0.5 text-[10px] font-bold">x{count}</span>
          ) : null}
          </>}
        </div>
        <div className="flex items-center justify-between px-1.5 py-1.5 text-[11px] font-bold">
          <span className="flex items-center gap-1.5">
            <span title="Công" className="inline-flex items-center gap-0.5"><Swords size={12} className="text-rose-300" />{atk}</span>
            <span title="Thủ" className="inline-flex items-center gap-0.5"><Shield size={12} className="text-sky-300" />{defStat}</span>
            <span title="HP" className="inline-flex items-center gap-0.5"><Heart size={12} className="text-rose-400" />{hp}</span>
          </span>
        </div>
      </button>
    </div>
  )
}
