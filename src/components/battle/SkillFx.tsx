import { PixelfxCanvas, type SkillFxKind } from './PixelfxCanvas'
import type { BattleUnit, Rarity } from '../../game/types'
import type { SkillFx } from './types'

/**
 * v82 — tung chiêu CHỈ còn hiệu ứng pixelfx riêng từng tướng/chiêu
 * (v77–v79). Lớp MOBA CSS cũ (sóng nước/thiên thạch/sét CSS/vòng nổ/
 * hạt canvas v42) đã gỡ hẳn vì chồng chập đè lên pixelfx. File này chỉ
 * còn: chọn loại hiệu ứng + quy mô/rung theo bậc + neo PixelfxCanvas
 * tại mục tiêu. Banner câu nói, số sát thương, vòng phép dưới chân,
 * vòng năng lượng giữ nguyên ở nơi khác.
 */
interface FxProfile {
  scale: number
  shake: number
}

const RARITY_PROFILE: Record<Rarity, FxProfile> = {
  white: { scale: 0.68, shake: 0 },
  green: { scale: 0.82, shake: 0 },
  blue: { scale: 0.98, shake: 4 },
  purple: { scale: 1.18, shake: 7 },
  orange: { scale: 1.4, shake: 10 },
}

const LEADER_PROFILE: FxProfile = { scale: 1.58, shake: 13 }

function resolveKind(fx: NonNullable<SkillFx>): SkillFxKind {
  if (fx.leader) return fx.element === 'fire' ? 'meteor' : fx.element === 'water' ? 'wave' : 'lightning'
  if (fx.effect === 'damage') return fx.element === 'fire' ? 'meteor' : fx.element === 'water' ? 'wave' : 'lightning'
  return fx.effect
}

function resolveProfile(fx: NonNullable<SkillFx>, actor: BattleUnit | undefined): FxProfile {
  if (fx.leader) return LEADER_PROFILE
  const base = RARITY_PROFILE[actor?.rarity ?? 'blue']
  if (!actor?.evolved) return base
  return { scale: Math.min(1.55, base.scale * 1.12), shake: base.shake + 2 }
}

/** Biên độ rung sân cho BattleView, dùng chung bảng quy mô với hiệu ứng. */
export function skillFxShake(fx: NonNullable<SkillFx>, actor: BattleUnit | undefined): number {
  return resolveProfile(fx, actor).shake
}

export function SkillEffectFx({ fx, target, actor, speed }: {
  fx: NonNullable<SkillFx>
  target: BattleUnit | null | undefined
  actor: BattleUnit | undefined
  speed: 1 | 2
}) {
  const compact = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches
  const kind = resolveKind(fx)
  const profile = resolveProfile(fx, actor)
  const targetSide = target?.side ?? actor?.side ?? 'enemy'
  const tx = targetSide === 'enemy' ? 77 : 23
  return (
    <div
      data-testid="skill-effect-fx"
      data-kind={kind}
      data-rarity={actor?.rarity ?? 'unknown'}
      data-leader={fx.leader ? 'true' : 'false'}
      className="pointer-events-none absolute inset-0 z-[26] overflow-hidden"
      aria-hidden
    >
      <PixelfxCanvas
        kind={kind}
        leader={!!fx.leader}
        scale={profile.scale}
        speed={speed}
        tx={tx}
        targetSide={targetSide}
        compact={compact}
        fxId={fx.id}
        stampKey={actor?.key}
        skillIndex={fx.skillIndex}
      />
    </div>
  )
}
