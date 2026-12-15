import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { ELEMENT_COLOR, ELEMENT_ICON, ELEMENT_LABEL } from '../../data/stamps'
import { skillBannerMs } from './types'
import type { SkillFx } from './types'
import type { BattleUnit } from '../../game/types'
import { MobaSkillFx } from './MobaSkillFx'
import { SkillIcon } from '../SkillIcon'
import { leaderSkillIconSrc, skillIconSrc } from '../../data/skillAssets'
import { cancelSpeech, isQuoteFxEnabled, speakQuote } from '../../game/sound'

/**
 * Hiệu ứng chiến đấu kiểu anime / ma pháp (v23, port nguyên từ mẫu
 * App.sample.tsx dòng 2340–2425 — chỉ tách ra file riêng, không đổi logic).
 * SlashFx thay SlashArc v22, SkillFxLayer thay banner tên chiêu cũ.
 */
const polar = (r: number, deg: number, c = 0) => `${(c + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)},${(c + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`
const HEXA_UP = [0, 1, 2].map((k) => polar(38, -90 + k * 120)).join(' ')
const HEXA_DOWN = [0, 1, 2].map((k) => polar(38, 90 + k * 120)).join(' ')
const PENTA = [0, 1, 2, 3, 4].map((k) => polar(25, -90 + k * 144)).join(' ')
const RUNE_TICKS = Array.from({ length: 24 }, (_, i) => i * 15)
const BURST = Array.from({ length: 24 }, (_, i) => polar(i % 2 ? 15 : 48, i * 15, 50)).join(' ')
const SLASHES: [string, string][] = [['s1', 'M8 14 L92 86'], ['s2', 'M90 12 L12 88'], ['s3', 'M14 56 L90 44']]

/** Vòng ma pháp xoay dưới chân nhân vật (màu theo hệ). `hot` = đang tới lượt / đang tung chiêu.
 *  v27 (battleFx): `dur` = tốc độ xoay riêng [vòng ngoài, vòng trong] tính bằng giây
 *  (mặc định [18, 11] như cũ); `reverse` = xoay ngược (vòng bóng tối); `full` = đầy
 *  năng lượng — vòng chuyển vàng + xoay nhanh hơn (màu vàng do SoloUnit truyền qua `color`). */
export function Sigil({ color, hot = false, size = 150, dur, reverse = false, full = false }: { color: string; hot?: boolean; size?: number; dur?: [number, number]; reverse?: boolean; full?: boolean }) {
  return (
    <div className={`nft-sigil${hot ? ' nft-sigil--hot' : ''}${reverse ? ' nft-sigil--rev' : ''}${full ? ' nft-sigil--full' : ''}`} style={{ '--c': color, '--s': `${size}px`, '--spin-dur': `${dur?.[0] ?? 18}s`, '--spin2-dur': `${dur?.[1] ?? 11}s` } as CSSProperties} aria-hidden>
      <svg viewBox="-50 -50 100 100">
        <circle className="glow" r="46" />
        <g className="spin">
          <circle r="46" />
          <circle r="41" className="dash" />
          {RUNE_TICKS.map((a) => <line key={a} x1="0" y1="-46" x2="0" y2="-41" transform={`rotate(${a})`} />)}
          <polygon points={HEXA_UP} />
          <polygon points={HEXA_DOWN} />
        </g>
        <g className="spin2">
          <circle r="27" className="dash" />
          <polygon points={PENTA} />
        </g>
        <circle r="4" />
      </svg>
    </div>
  )
}

/** Nhát chém chéo + vụ nổ sao trên mục tiêu (đòn thường); hồi máu thì chỉ có vòng sóng xanh. */
export function SlashFx({ kind, color, delayed }: { kind: 'hit' | 'heal'; color: string; delayed: boolean }) {
  return (
    <svg className="nft-slash" viewBox="0 0 100 100" style={{ '--c': color, '--d': delayed ? '.22s' : '0s' } as CSSProperties} aria-hidden>
      {kind === 'hit' ? (
        <>
          {SLASHES.map(([cls, d]) => (
            <g key={cls}>
              <path pathLength={1} className={`halo ${cls}`} d={d} />
              <path pathLength={1} className={`core ${cls}`} d={d} />
            </g>
          ))}
          <polygon className="burst" points={BURST} />
        </>
      ) : null}
      <circle className="ring" cx="50" cy="50" r="12" />
    </svg>
  )
}

/**
 * Toàn bộ hiệu ứng tung chiêu theo trình tự v43:
 * 1) Banner thanh xéo hiện CÂU NÓI độc quyền của nhân vật (chữ lớn),
 *    tên tem + tên chiêu là text nhỏ bên dưới — v71: 1.500ms ở 1x, giọng
 *    đọc đang bật thì 3.000ms cho nghe hết câu (x2 chia đôi).
 * 2) Banner xong mới chạy hiệu ứng thiên tai MOBA (MobaSkillFx, v42).
 * x2 tốc độ chia đôi cả hai giai đoạn.
 * v50: tắt "hiệu ứng câu nói" thì bỏ giai đoạn 1 (không banner, không
 * đọc giọng), vào thẳng hiệu ứng MOBA.
 */
export function SkillFxLayer({ fx, target, actor, icon, speed }: {
  fx: NonNullable<SkillFx>
  target: BattleUnit | null | undefined
  actor: BattleUnit | undefined
  icon: string
  speed: 1 | 2
}) {
  // v50: chốt lựa chọn câu nói tại lúc tung chiêu (component được key theo fx.id).
  // v70: chốt luôn thời lượng banner (1s, hoặc 3s khi giọng đọc sẽ kêu).
  const [quoteOn] = useState(isQuoteFxEnabled)
  const [bannerMs] = useState(skillBannerMs)
  const [phase, setPhase] = useState<'banner' | 'effect'>(quoteOn ? 'banner' : 'effect')
  useEffect(() => {
    if (!quoteOn) { setPhase('effect'); return }
    setPhase('banner')
    const t = window.setTimeout(() => setPhase('effect'), bannerMs / speed)
    return () => window.clearTimeout(t)
  }, [fx.id, speed, quoteOn, bannerMs])
  // v49: banner hiện là đọc câu nói thành lời (nếu bật tiếng + giọng đọc).
  // v50: tắt hiệu ứng câu nói thì không đọc.
  useEffect(() => {
    if (!quoteOn) return
    speakQuote(fx.quote, fx.rarity ?? actor?.rarity)
    return () => cancelSpeech()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fx.id])

  if (phase === 'effect') {
    return (
      <div data-testid="skill-fx-sequence" data-phase="effect" data-quote={fx.quote} data-actor={fx.actorName} data-skill={fx.skillName}>
        <MobaSkillFx fx={fx} target={target} actor={actor} speed={speed} />
      </div>
    )
  }

  const color = ELEMENT_COLOR[fx.element]
  return (
    <div
      data-testid="skill-overlay"
      data-phase="banner"
      data-quote={fx.quote}
      data-actor={fx.actorName}
      data-skill={fx.skillName}
      className="nft-cutin"
      style={{ '--c': color, '--fx-time': 1 / speed, '--banner-dur': `${bannerMs / 1000 / speed}s` } as CSSProperties}
    >
      <div className="nft-cutin-dim" />
      <span className="nft-cutin-ghost" aria-hidden>{fx.actorName.toUpperCase()}</span>
      <div className="nft-cutin-band">
        <div className="nft-cutin-inner">
          <span className="nft-cutin-icon"><SkillIcon testId="banner-skill-icon" size={52} fallback={icon} src={fx.leader ? leaderSkillIconSrc(fx.element) : skillIconSrc(actor?.key, fx.element, fx.effect)} /></span>
          <div className="nft-cutin-text">
            <p className="nft-cutin-tag">{fx.leader ? '👑 Thủ lĩnh · ' : ''}{ELEMENT_ICON[fx.element]} {ELEMENT_LABEL[fx.element]}</p>
            <p className="nft-cutin-quote">“{fx.quote}”</p>
            <p className="nft-cutin-sub">{fx.actorName} · {fx.skillName}</p>
            {target ? (
              <p className="nft-cutin-target">
                {fx.effect === 'heal' || fx.effect === 'shield'
                  ? (fx.leader ? 'Hồi sức cho cả đội!' : `${target.name} tự dùng lên bản thân!`)
                  : `${target.name} trúng chiêu!`}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
