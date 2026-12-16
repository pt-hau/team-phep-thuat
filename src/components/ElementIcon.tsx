import { useState } from 'react'
import { ELEMENT_ICON, ELEMENT_LABEL } from '../data/stamps'
import type { Element } from '../game/types'

/**
 * v81 — icon hệ dùng icon vẽ của gói bobkingg (CC0, public/icons —
 * fallback-damage-{water,fire,lightning}.png, cùng nguồn icon chiêu
 * v75) nhuộm màu theo hệ bằng hue-rotate: Nước cyan, Lửa cam,
 * Sét vàng. Thiếu file thì rơi về emoji cũ, không vỡ giao diện.
 */
const failedSrcs = new Set<string>()
const HUE: Record<Element | 'chaos', string> = {
  water: 'hue-rotate(-80deg) saturate(1.6) brightness(1.15)',
  fire: 'hue-rotate(115deg) saturate(1.7) brightness(1.1)',
  lightning: 'hue-rotate(140deg) saturate(1.8) brightness(1.2)',
  chaos: 'hue-rotate(40deg) saturate(1.7) brightness(1.15)',
}

export function ElementIcon({ element, size = 18, className = '' }: {
  element: Element | 'chaos'
  size?: number
  className?: string
}) {
  const src = element === 'chaos' ? 'icons/fallback-drain.png' : `icons/fallback-damage-${element}.png`
  const [failed, setFailed] = useState(() => failedSrcs.has(src))
  if (failed) {
    return <span data-icon-fallback="true" aria-hidden style={{ fontSize: Math.round(size * 0.82), lineHeight: 1 }}>{element === 'chaos' ? '🌀' : ELEMENT_ICON[element]}</span>
  }
  return (
    <img
      data-testid={`element-icon-${element}`}
      src={src}
      alt={element === 'chaos' ? 'Hỗn Mang' : ELEMENT_LABEL[element]}
      title={element === 'chaos' ? 'Hỗn Mang' : ELEMENT_LABEL[element]}
      draggable={false}
      onError={() => { failedSrcs.add(src); setFailed(true) }}
      className={`shrink-0 rounded-[22%] ${className}`}
      style={{ width: size, height: size, imageRendering: 'pixelated', filter: HUE[element] }}
    />
  )
}
