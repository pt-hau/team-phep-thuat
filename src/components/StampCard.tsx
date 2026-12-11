import { ELEMENT_ICON, ELEMENT_LABEL, RANK_LABEL, enhanceMult, gradeMult, gradeStars } from '../data/stamps'
import type { Grade, StampDef } from '../game/types'
import { CardArtSwap, getCardFaces, glossClassName, rankBadgeClassName, resolveCardFx, type CardFx } from './cardFx'

/**
 * Thẻ tem gọn kiểu NFT (v22); hiệu ứng thẻ v24 theo registry cardFx, viết
 * lại v30: viền 2 vệt chạy quanh do NftSlot bọc ngoài, tráng gương quét
 * bằng transform ở đây (class cfx-g-*, LUÔN BẬT không cần hover), nhãn bậc
 * đơn sắc N/R/SR — VIP SSR/UR mới có gradient (rankBadgeClassName).
 * Hover (v30): chỉ chân dung nghiêng 3D nhẹ, kích thước thẻ không đổi
 * (bỏ hover:scale cả thẻ). Truyền `fx` để custom 1 thẻ riêng (cùng object
 * với prop fx của NftSlot bọc ngoài); không truyền thì lấy default theo bậc.
 */
export function StampCard({ def, grade, count, selected, onClick, testId, compact = false, enhanceLevel = 0, evolved = false, isLeader = false, fx }: {
  def: StampDef; grade: Grade; count?: number; selected?: boolean; onClick?: () => void; testId?: string; compact?: boolean
  enhanceLevel?: number; evolved?: boolean; isLeader?: boolean; fx?: Partial<CardFx>
}) {
  const m = gradeMult(grade) * enhanceMult(enhanceLevel) * (evolved ? 1.3 : 1)
  const hp = Math.round(def.hp * m)
  const atk = Math.round(def.atk * m)
  const defStat = Math.round(def.def * m)
  const portraitEmoji = evolved && def.evolvedEmoji ? def.evolvedEmoji : def.emoji
  const resolved = resolveCardFx(def.rarity, fx)
  const faces = getCardFaces(def, evolved)
  const swapOn = resolved.swap !== 'none' && faces.length > 1
  return (
    <div className={`stamp-perf relative rounded-lg ${selected ? 'ring-4 ring-yellow-300' : ''}`}
      style={{ boxShadow: '0 8px 20px rgba(0,0,0,.45)' }}>
      <button data-testid={testId} onClick={onClick} title={`${def.name} · bấm để xem chi tiết`}
        className="block w-full overflow-hidden rounded-lg bg-gradient-to-b from-[#1d1038] to-[#0b0618] text-left text-white transition active:scale-95">
        <div className="flex items-start justify-between px-1.5 pt-1.5">
          <span className="min-w-0 truncate text-[12px] font-black leading-tight">{isLeader ? '👑 ' : ''}{evolved ? '✦ ' : ''}{def.name}{enhanceLevel > 0 ? ` +${enhanceLevel}` : ''}</span>
          <span className={`ml-1 shrink-0 rounded-sm px-1 py-px text-[10px] font-black tracking-wide shadow ${rankBadgeClassName(def.rarity)}`}>{RANK_LABEL[def.rarity]}</span>
        </div>
        <div className={`stamp-portrait relative mx-1.5 mt-1 aspect-square overflow-hidden rounded-md bg-gradient-to-br ${def.gradient}`}>
          {swapOn ? (
            <CardArtSwap faces={faces} style={resolved.swap} />
          ) : def.art ? (
            <>
              <img src={def.art} alt={def.name} loading="lazy" className="h-full w-full object-cover object-top" style={evolved ? { filter: 'saturate(1.5) brightness(1.08)', boxShadow: 'inset 0 0 0 3px #facc15' } : undefined} />
              {evolved && def.evolvedEmoji ? <span className="absolute bottom-1 left-1 rounded-full bg-amber-300 px-1.5 py-0.5 text-sm shadow">{def.evolvedEmoji}</span> : null}
            </>
          ) : (
            <div className={`${compact ? 'py-2 text-4xl' : 'py-3 text-5xl'} text-center drop-shadow-lg`}>{portraitEmoji}</div>
          )}
          <span className={glossClassName(resolved)} aria-hidden />
          <span className="absolute left-1 top-1 z-10 rounded-full bg-black/45 px-1 py-0.5 text-[9px] font-bold">{ELEMENT_ICON[def.element]} {ELEMENT_LABEL[def.element]}</span>
          <span className="absolute right-1 top-1 z-10 text-[9px] font-black text-yellow-200" style={{ textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>{gradeStars(grade)}</span>
          {count !== undefined ? (
            <span className="absolute bottom-1 right-1 rounded-full bg-black/65 px-1.5 py-0.5 text-[10px] font-bold">x{count}</span>
          ) : null}
        </div>
        <div className="flex items-center justify-between px-1.5 py-1.5 text-[11px] font-bold">
          <span className="flex items-center gap-1.5">
            <span title="Công">⚔️ {atk}</span>
            <span title="Thủ">🛡️ {defStat}</span>
            <span title="HP">❤️ {hp}</span>
          </span>
        </div>
      </button>
    </div>
  )
}
