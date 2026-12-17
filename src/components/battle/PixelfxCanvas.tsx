import { useEffect, useRef } from 'react'
import { createFrame, clearFrame, createFx, composite } from '../../pixelfx/core/index.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as flamePillar from '../../pixelfx/fx/fire/flame-pillar.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as fireRing from '../../pixelfx/fx/fire/fire-ring.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as fireTornado from '../../pixelfx/fx/fire/fire-tornado.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as spiritFlame from '../../pixelfx/fx/fire/spirit-flame.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as geyser from '../../pixelfx/fx/water/geyser.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as waveCrash from '../../pixelfx/fx/water/wave-crash.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as splash from '../../pixelfx/fx/water/splash.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as bubbles from '../../pixelfx/fx/water/bubbles.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as ripples from '../../pixelfx/fx/water/ripples.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as strike from '../../pixelfx/fx/lightning/lightning-strike.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as thunderclap from '../../pixelfx/fx/lightning/thunderclap.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as ballLightning from '../../pixelfx/fx/lightning/ball-lightning.js'
// @ts-ignore — module JS pixelfx, kiểu khai ở src/pixelfx.d.ts
import * as chargeUp from '../../pixelfx/fx/lightning/charge-up.js'

// v77 — hiệu ứng chính riêng từng thẻ, copy nguyên file gốc pixelfx (MIT).
// @ts-ignore
import * as doubleSlash from '../../pixelfx/fx/melee/double-slash.js'
// @ts-ignore
import * as waterfall from '../../pixelfx/fx/water/waterfall.js'
// @ts-ignore
import * as stormCloud from '../../pixelfx/fx/lightning/storm-cloud.js'
// @ts-ignore
import * as blackHole from '../../pixelfx/fx/shadow/black-hole.js'
// @ts-ignore
import * as featherBurst from '../../pixelfx/fx/holy/feather-burst.js'
// @ts-ignore
import * as frostNova from '../../pixelfx/fx/ice/frost-nova.js'
// @ts-ignore
import * as holySmite from '../../pixelfx/fx/holy/smite.js'
// @ts-ignore
import * as portal from '../../pixelfx/fx/arcane/portal.js'
// @ts-ignore
import * as fireBreath from '../../pixelfx/fx/fire/fire-breath.js'
// @ts-ignore
import * as chainLightning from '../../pixelfx/fx/lightning/chain-lightning.js'
// @ts-ignore
import * as whirlpool from '../../pixelfx/fx/water/whirlpool.js'
// @ts-ignore
import * as plasmaBall from '../../pixelfx/fx/lightning/plasma-ball.js'
// @ts-ignore
import * as healingBloom from '../../pixelfx/fx/nature/healing-bloom.js'
// @ts-ignore
import * as fountain from '../../pixelfx/fx/water/fountain.js'
// @ts-ignore
import * as iceLance from '../../pixelfx/fx/ice/ice-lance.js'
// @ts-ignore
import * as fireball from '../../pixelfx/fx/fire/fireball.js'
// @ts-ignore
import * as poisonCloud from '../../pixelfx/fx/nature/poison-cloud.js'
// @ts-ignore
import * as divineShield from '../../pixelfx/fx/holy/divine-shield.js'
// @ts-ignore
import * as forceField from '../../pixelfx/fx/scifi/force-field.js'
// @ts-ignore
import * as zapHit from '../../pixelfx/fx/lightning/zap-hit.js'

// v78 — hiệu ứng chính chiêu 2 của SSR/UR, copy nguyên file gốc pixelfx (MIT).
// @ts-ignore
import * as bigExplosion from '../../pixelfx/fx/explosions/big-explosion.js'
// @ts-ignore
import * as waterOrb from '../../pixelfx/fx/water/water-orb.js'
// @ts-ignore
import * as soulDrain from '../../pixelfx/fx/shadow/soul-drain.js'
// @ts-ignore
import * as halo from '../../pixelfx/fx/holy/halo.js'
// @ts-ignore
import * as nuke from '../../pixelfx/fx/explosions/nuke.js'
// @ts-ignore
import * as starFall from '../../pixelfx/fx/arcane/star-fall.js'
// @ts-ignore
import * as spinSlash from '../../pixelfx/fx/melee/spin-slash.js'

// v79 — hiệu ứng đánh thường riêng từng thẻ, copy nguyên file gốc pixelfx (MIT).
// @ts-ignore
import * as waterJet from '../../pixelfx/fx/water/water-jet.js'
// @ts-ignore
import * as flamethrower from '../../pixelfx/fx/fire/flamethrower.js'
// @ts-ignore
import * as sparkArc from '../../pixelfx/fx/lightning/spark-arc.js'
// @ts-ignore
import * as shadowTendrils from '../../pixelfx/fx/shadow/shadow-tendrils.js'
// @ts-ignore
import * as sunburst from '../../pixelfx/fx/holy/sunburst.js'
// @ts-ignore
import * as iceShatter from '../../pixelfx/fx/ice/ice-shatter.js'
// @ts-ignore
import * as brazier from '../../pixelfx/fx/fire/brazier.js'
// @ts-ignore
import * as rainSplash from '../../pixelfx/fx/water/rain-splash.js'
// @ts-ignore
import * as electrified from '../../pixelfx/fx/lightning/electrified.js'
// @ts-ignore
import * as swordSlash from '../../pixelfx/fx/melee/sword-slash.js'
// @ts-ignore
import * as freeze from '../../pixelfx/fx/ice/freeze.js'
// @ts-ignore
import * as arcaneOrb from '../../pixelfx/fx/arcane/arcane-orb.js'
// @ts-ignore
import * as shieldBlock from '../../pixelfx/fx/impacts/shield-block.js'
// @ts-ignore
import * as hitSpark from '../../pixelfx/fx/impacts/hit-spark.js'
// @ts-ignore
import * as acidSplash from '../../pixelfx/fx/nature/acid-splash.js'
// @ts-ignore
import * as snowflakeBurst from '../../pixelfx/fx/ice/snowflake-burst.js'
// @ts-ignore
import * as cherryBlossoms from '../../pixelfx/fx/weather/cherry-blossoms.js'
// @ts-ignore
import * as voidOrb from '../../pixelfx/fx/shadow/void-orb.js'
// @ts-ignore
import * as groundSlam from '../../pixelfx/fx/impacts/ground-slam.js'
export type SkillFxKind = 'meteor' | 'wave' | 'lightning' | 'burn' | 'stun' | 'heal' | 'shield' | 'drain'

/**
 * v76 — hiệu ứng tung chiêu pixelfx (patch-gg/pixelfx, MIT) bản mềm.
 *
 * Thay lớp spritesheet pixel v75 (CodeManu/ansimuz) vốn lạc phong cách thẻ
 * anime: hiệu ứng vẽ bằng code canvas, scale mịn + blur nhẹ + phát sáng
 * cộng màu + palette anime theo hệ, TO vượt thẻ và NHIỀU LỚP chồng nhau
 * (cột chính + vòng nổ + lớp phụ hai bên). Chỉ là hình ảnh, không đổi luật
 * trận; nhịp chuỗi banner -> hiệu ứng ~900ms ở 1x giữ nguyên, x2 chia đôi.
 * Khung vẽ cắt quanh mục tiêu, glow nửa độ phân giải, mobile bớt lớp phụ.
 */

interface LayerDef {
  mod: unknown
  dx: number
  dy: number
  delay: number
  speed: number
  seed: number
  flip?: boolean
  /** true = nhuộm palette của loại chiêu; false = giữ màu gốc của hiệu ứng. */
  tint: boolean
}

const L = (
  mod: unknown, dx = 0, dy = 0, delay = 0, speed = 2, seed = 5, flip = false, tint = true,
): LayerDef => ({ mod, dx, dy, delay, speed, seed, flip, tint })

const PALETTES: Record<SkillFxKind, string[]> = {
  meteor: ['#2b0a2e', '#6d1039', '#b91c4d', '#e63b2e', '#f97316', '#fbbf24', '#fde68a', '#fff7d6', '#ffffff'],
  burn: ['#2b0a2e', '#6d1039', '#b91c4d', '#e63b2e', '#f97316', '#fbbf24', '#fde68a', '#fff7d6', '#ffffff'],
  wave: ['#082f49', '#075985', '#0284c7', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe', '#ffffff'],
  lightning: ['#2e1065', '#5b21b6', '#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#a5f3fc', '#ecfeff', '#ffffff'],
  stun: ['#2e1065', '#5b21b6', '#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#a5f3fc', '#ecfeff', '#ffffff'],
  heal: ['#052e22', '#065f46', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5', '#ffffff'],
  shield: ['#082f49', '#0e4a6e', '#0369a1', '#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe', '#ffffff'],
  drain: ['#2a0a3a', '#4c1d95', '#6d28d9', '#8b5cf6', '#a78bfa', '#c4b5fd', '#f0abfc', '#fae8ff', '#ffffff'],
}

const LAYERS: Record<SkillFxKind, LayerDef[]> = {
  meteor: [
    L(flamePillar, 0, 0, 0, 1.9, 5),
    L(fireRing, 0, 4, 0.1, 2.6, 8),
    L(fireTornado, -54, 2, 0.04, 1.8, 7),
    L(fireTornado, 54, 2, 0.1, 1.8, 11, true),
    L(spiritFlame, -82, -34, 0.08, 1.7, 3),
    L(spiritFlame, 82, -50, 0.16, 1.7, 9, true),
  ],
  burn: [
    L(fireTornado, 0, 0, 0, 1.9, 7),
    L(flamePillar, 0, 0, 0.06, 2.2, 13),
    L(spiritFlame, -46, -26, 0.05, 1.8, 3),
    L(spiritFlame, 46, -40, 0.13, 1.8, 9, true),
    L(fireRing, 0, 4, 0.14, 2.7, 8),
  ],
  wave: [
    L(geyser, 0, 0, 0, 3.0, 5),
    L(waveCrash, 0, 6, 0.14, 2.4, 8),
    L(splash, 0, 4, 0.22, 2.3, 12),
    L(bubbles, -58, -8, 0.02, 1.9, 4),
    L(bubbles, 58, -22, 0.12, 1.9, 9, true),
    L(ripples, 0, 8, 0.08, 2.1, 6),
  ],
  lightning: [
    L(strike, 0, 0, 0, 2.2, 5),
    L(thunderclap, 0, 2, 0.14, 2.5, 8, false, false),
    L(chargeUp, 0, 0, 0, 3.2, 6, false, false),
    L(ballLightning, -62, -58, 0.05, 1.9, 3),
    L(ballLightning, 62, -84, 0.12, 1.9, 11, true),
    L(strike, 44, 0, 0.18, 2.6, 17, true),
  ],
  stun: [
    L(ballLightning, 0, -52, 0, 2.0, 3),
    L(chargeUp, 0, 0, 0.02, 3.0, 6, false, false),
    L(ballLightning, -48, -26, 0.08, 2.0, 11, true),
    L(ballLightning, 48, -70, 0.14, 2.0, 17),
    L(thunderclap, 0, 2, 0.18, 2.6, 8, false, false),
  ],
  heal: [
    L(spiritFlame, 0, -6, 0, 1.8, 3),
    L(bubbles, -40, -4, 0.04, 2.0, 4),
    L(bubbles, 40, -18, 0.12, 2.0, 9, true),
    L(spiritFlame, -64, -38, 0.1, 1.7, 13),
    L(spiritFlame, 64, -52, 0.18, 1.7, 17, true),
    L(ripples, 0, 8, 0.06, 2.1, 6),
  ],
  shield: [
    L(bubbles, 0, -14, 0, 2.0, 4),
    L(bubbles, -52, -6, 0.06, 2.0, 9, true),
    L(bubbles, 52, -24, 0.12, 2.0, 13),
    L(splash, 0, 4, 0.1, 2.3, 12),
    L(ripples, 0, 8, 0.04, 2.1, 6),
    L(geyser, 0, 2, 0.16, 3.4, 21),
  ],
  drain: [
    L(spiritFlame, 0, -8, 0, 1.8, 3),
    L(fireRing, 0, 4, 0.08, 2.6, 8),
    L(bubbles, -48, -16, 0.05, 2.0, 4),
    L(bubbles, 48, -34, 0.13, 2.0, 9, true),
    L(spiritFlame, -72, -44, 0.12, 1.7, 13),
    L(spiritFlame, 72, -60, 0.2, 1.7, 17, true),
  ],
}


/**
 * v77 — hiệu ứng CHÍNH riêng của từng thẻ (file gốc pixelfx, đối chiếu
 * gallery patch-gg/pixelfx). Lớp chính này thay lớp đầu của bộ theo loại
 * chiêu; các lớp phụ theo hệ/loại chiêu của v76 giữ nguyên phía sau.
 * Tem tự tạo / không có trong bảng: dùng nguyên bộ theo loại chiêu.
 * tint=false = giữ màu gốc của hiệu ứng cho dễ nhận diện.
 */
const STAMP_MAIN_FX: Record<string, LayerDef> = {
  // UR — hoành tráng
  'triet-huy-song-kiem': L(doubleSlash, -34, -18, 0, 1.5, 6), // melee/double-slash, nhuộm lửa
  'thuy-than': L(waterfall, 0, 0, 0, 2.0, 5, false, false), // water/waterfall
  'than-ho-loi': L(stormCloud, 0, 0, 0, 2.6, 5, false, false), // lightning/storm-cloud
  // SSR
  'quy-vuc-sau': L(blackHole, 0, -34, 0, 3.4, 4, false, false), // shadow/black-hole
  'phuong-hoang': L(featherBurst, 0, -46, 0, 3.0, 5, false, false), // holy/feather-burst
  'bang-ma': L(frostNova, 0, 0, 0, 2.2, 5, false, false), // ice/frost-nova (video tham khảo user 16/12)
  'ky-lan-bong-toi': L(portal, 0, -20, 0, 2.8, 5, false, false), // arcane/portal
  'nu-hoang-bang': L(frostNova, 0, 0, 0, 2.2, 5, false, false), // ice/frost-nova (video tham khảo user 16/12)
  // SR
  'hoa-long': L(fireBreath, -72, -30, 0, 2.0, 5, false, false), // fire/fire-breath
  'loi-than': L(chainLightning, -44, -14, 0, 2.2, 5, false, false), // lightning/chain-lightning
  'thuy-long': L(whirlpool, 0, -34, 0, 2.8, 5, false, false), // water/whirlpool
  'loi-bao': L(plasmaBall, 0, -20, 0, 2.6, 5, false, false), // lightning/plasma-ball
  'hac-trang': L(healingBloom, 0, 0, 0, 3.0, 5, false, false), // nature/healing-bloom
  // R
  'thuy-phap-su': L(fountain, 0, 0, 0, 2.0, 5, false, false), // water/fountain
  'kiem-si-bang': L(iceLance, 36, -44, 0, 2.0, 5, false, false), // ice/ice-lance
  'hoa-ho-ly': L(fireball, 30, -46, 0, 2.0, 5, false, false), // fire/fireball
  'ran-luc': L(poisonCloud, 0, -10, 0, 2.0, 5, false, false), // nature/poison-cloud
  'gau-bang': L(divineShield, 0, -16, 0, 2.0, 5), // holy/divine-shield, nhuộm băng
  // N — đơn giản
  'cua-da': L(forceField, 0, -12, 0, 1.8, 5), // scifi/force-field, nhuộm nước
  'ong-vang': L(zapHit, 0, -42, 0, 1.5, 5, false, false), // lightning/zap-hit
}


/** v78 — hiệu ứng CHÍNH chiêu 2 (hệ phụ) của 7 thẻ SSR/UR, file gốc pixelfx. */
const STAMP_MAIN_FX2: Record<string, LayerDef> = {
  'bang-ma': L(bigExplosion, 0, -30, 0, 2.2, 5, false, false), // explosions/big-explosion (Boss Nóng Tính)
  'ky-lan-bong-toi': L(waterOrb, 0, -36, 0, 2.2, 5, false, false), // water/water-orb (Queen Tạt Nước)
  'quy-vuc-sau': L(soulDrain, 0, -30, 0, 2.4, 5, false, false), // shadow/soul-drain (Bất Tử Giật Điện)
  'phuong-hoang': L(halo, 0, -52, 0, 2.2, 5, false, false), // holy/halo (Ẩn Thân Tắm Mát)
  'than-ho-loi': L(nuke, 0, -10, 0, 2.0, 5, false, false), // explosions/nuke (Trùm Nổ Tung)
  'thuy-than': L(starFall, 0, -20, 0, 2.4, 5, false, false), // arcane/star-fall (Top Giật Điện)
  'triet-huy-song-kiem': L(spinSlash, 0, -30, 0, 2.0, 5), // melee/spin-slash nhuộm sét (Song Kiếm Chém Sét)
  'nu-hoang-bang': L(holySmite, 0, -10, 0, 2.2, 5, false, false), // holy/smite (Thánh Lôi Giáng Thế, video tham khảo user 16/12)
}


/** v79 — hiệu ứng ĐÁNH THƯỜNG riêng từng thẻ (file gốc pixelfx), gọn/nhanh
 *  hơn chiêu. Tem tự tạo: fallback theo hệ ở cuối bảng. */
const STAMP_NORMAL_FX: Record<string, LayerDef> = {
  'thuy-phap-su': L(waterJet, -30, -20, 0, 2.4, 5, false, false), // water/water-jet
  'hoa-long': L(flamethrower, -56, -26, 0, 2.2, 5, false, false), // fire/flamethrower
  'loi-than': L(sparkArc, 0, -36, 0, 2.4, 5, false, false), // lightning/spark-arc
  'quy-vuc-sau': L(shadowTendrils, 0, -16, 0, 2.4, 5, false, false), // shadow/shadow-tendrils
  'phuong-hoang': L(sunburst, 0, -44, 0, 2.2, 5, false, false), // holy/sunburst
  'kiem-si-bang': L(iceShatter, 0, -30, 0, 2.4, 5, false, false), // ice/ice-shatter
  'hoa-ho-ly': L(brazier, 0, -6, 0, 2.4, 5, false, false), // fire/brazier
  'thuy-long': L(rainSplash, 0, -8, 0, 2.6, 5, false, false), // water/rain-splash
  'loi-bao': L(electrified, 0, -30, 0, 2.4, 5, false, false), // lightning/electrified
  'triet-huy-song-kiem': L(swordSlash, -26, -22, 0, 1.8, 5), // melee/sword-slash nhuộm lửa
  'bang-ma': L(freeze, 0, -26, 0, 2.4, 5, false, false), // ice/freeze
  'thuy-than': L(arcaneOrb, 0, -40, 0, 2.4, 5, false, false), // arcane/arcane-orb
  'cua-da': L(shieldBlock, 0, -30, 0, 2.2, 5, false, false), // impacts/shield-block
  'ong-vang': L(hitSpark, 0, -36, 0, 2.2, 5, false, false), // impacts/hit-spark
  'ran-luc': L(acidSplash, 0, -20, 0, 2.4, 5, false, false), // nature/acid-splash
  'gau-bang': L(snowflakeBurst, 0, -40, 0, 2.4, 5, false, false), // ice/snowflake-burst
  'hac-trang': L(cherryBlossoms, 0, -30, 0, 2.6, 5, false, false), // weather/cherry-blossoms
  'ky-lan-bong-toi': L(voidOrb, 0, -40, 0, 2.4, 5, false, false), // shadow/void-orb
  'than-ho-loi': L(groundSlam, 0, -6, 0, 2.2, 5, false, false), // impacts/ground-slam
  'nu-hoang-bang': L(iceShatter, 0, -30, 0, 2.4, 5, false, false), // ice/ice-shatter
}
const NORMAL_FALLBACK: Record<string, LayerDef> = {
  meteor: L(fireball, 20, -40, 0, 2.2, 5, false, false),
  wave: L(splash, 0, -10, 0, 2.4, 5, false, false),
  lightning: L(zapHit, 0, -40, 0, 1.8, 5, false, false),
}

// Khung vẽ quanh mục tiêu (world px của pixelfx); điểm neo = chân thẻ.
// v84: nới khung 380×330 -> 500×420 (đệm ~60 world px mỗi phía, neo
// giữ nguyên khoảng cách tới đáy) để quầng sáng/hạt lớp phụ lệch ±82px
// không bị cắt cụt ở cạnh khung vẽ; hệ số phóng/neo trên sân giữ nguyên.
const FW = 500
const FH = 420
const OX = 250
const OY = 352

export function PixelfxCanvas({ kind, leader, scale, speed, tx, targetSide, compact, fxId, stampKey, skillIndex, normal }: {
  kind: SkillFxKind
  leader: boolean
  /** Hệ số quy mô theo bậc (profile.scale của SkillFx). */
  scale: number
  speed: 1 | 2
  /** Vị trí mục tiêu theo % sân đấu. */
  tx: number
  targetSide: 'player' | 'enemy'
  compact: boolean
  fxId: number
  /** Khóa thẻ tung chiêu để chọn hiệu ứng chính riêng (v77). */
  stampKey?: string
  skillIndex?: 1 | 2
  /** v79: hiệu ứng đánh thường — gọn/nhanh hơn chiêu. */
  normal?: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) return
    const w = parent.clientWidth
    const h = parent.clientHeight
    if (!w || !h) return
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const frame = createFrame(FW, FH)
    const img = new ImageData(FW, FH)
    const off = document.createElement('canvas')
    off.width = FW
    off.height = FH
    const octx = off.getContext('2d')
    const glow = document.createElement('canvas')
    glow.width = FW >> 1
    glow.height = FH >> 1
    const gctx = glow.getContext('2d')
    if (!octx || !gctx) return

    // Thủ lĩnh: thêm 1 lớp chính lệch bên, to/nhiều lớp nhất.
    // Mobile: bỏ 2 lớp phụ ngoài cùng cho nhẹ.
    let defs = LAYERS[kind]
    // v77: thẻ có hiệu ứng chính riêng thì thay lớp đầu bằng hiệu ứng đó,
    // giữ lớp phụ theo hệ/loại chiêu. Thủ lĩnh giữ bộ riêng to nhất v76.
    const mainFx = !leader && stampKey ? (skillIndex === 2 ? STAMP_MAIN_FX2[stampKey] : STAMP_MAIN_FX[stampKey]) : undefined
    if (mainFx) defs = [mainFx, ...defs.slice(1)]
    if (normal) {
      const nFx = (stampKey && STAMP_NORMAL_FX[stampKey]) || NORMAL_FALLBACK[kind] || defs[0]
      defs = compact ? [nFx] : [nFx, defs[1] ?? defs[0]]
    }
    if (leader) defs = [...defs, { ...defs[0], dx: defs[0].dx - 40, delay: 0.12, seed: 29, flip: true },
      { ...defs[0], dx: defs[0].dx + 40, delay: 0.2, seed: 31 },
      // v82: thánh quang giáng xuống mục tiêu (holy/smite, nhịp video tham
      // khảo: vòng phép dưới chân -> tia sáng -> nổ sáng trúng đòn).
      L(holySmite, 0, -10, 0.18, 2.4, 37, false, false)]
    if (compact) defs = defs.slice(0, 4)

    const palette = PALETTES[kind]
    const layers = defs.map((d) => ({
      ...d,
      fx: createFx(d.mod, {
        x: OX + d.dx,
        y: OY + d.dy,
        seed: d.seed + (fxId % 97),
        flip: d.flip ?? false,
        light: 1.5,
        ...(d.tint ? { palette } : {}),
      }),
    }))

    // world px -> CSS px: to vượt thẻ (thẻ desktop ~211-256px, cột chính
    // ~140 world px -> ~300-430px tùy bậc; thủ lĩnh lớn nhất).
    const factor = (compact ? 1.5 : 2.05) * scale * (normal ? 0.58 : 1)
    // Điểm neo = chân thẻ đang đánh (đo từ bố cục trận thật; tx/ty của
    // lớp MOBA là tâm hiệu ứng nên lệch chân thẻ, nhất là desktop).
    const anchorX = (compact ? tx / 100 : targetSide === 'enemy' ? 0.815 : 0.18) * w
    const anchorY = (compact
      ? targetSide === 'enemy' ? 0.31 : 0.83
      : targetSide === 'enemy' ? 0.435 : 0.725) * h
    const total = (normal ? 0.44 : 0.95) / speed

    let raf = 0
    let last = performance.now()
    let t = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      const ft = t * speed
      for (const l of layers) if (ft >= l.delay) l.fx.update(dt * speed * l.speed)

      clearFrame(frame)
      for (const l of layers) if (ft >= l.delay) l.fx.draw(frame)
      composite(frame, img.data, null, 1.4)
      octx.putImageData(img, 0, 0)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = normal ? (ft > 0.3 ? Math.max(0, 1 - (ft - 0.3) / 0.14) : 1) : ft > 0.72 ? Math.max(0, 1 - (ft - 0.72) / 0.23) : 1
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      const dw = FW * factor
      const dh = FH * factor
      const dx = anchorX - OX * factor
      const dy = anchorY - OY * factor
      ctx.filter = 'blur(0.7px) saturate(1.28) brightness(1.08)'
      ctx.drawImage(off, dx, dy, dw, dh)
      gctx.clearRect(0, 0, glow.width, glow.height)
      gctx.drawImage(off, 0, 0, glow.width, glow.height)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha *= 0.55
      ctx.filter = 'blur(9px) saturate(1.35)'
      ctx.drawImage(glow, dx, dy, dw, dh)
      ctx.globalCompositeOperation = 'source-over'
      ctx.filter = 'none'
      ctx.globalAlpha = 1

      if (t < total) raf = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [kind, leader, scale, speed, tx, targetSide, compact, fxId, stampKey, skillIndex, normal])

  return <canvas ref={ref} className="pixelfx-vfx" data-testid="pixelfx-vfx" data-kind={kind} data-stamp={stampKey ?? ''} data-skill-index={skillIndex ?? 1} data-normal={normal ? 'true' : 'false'} aria-hidden />
}
