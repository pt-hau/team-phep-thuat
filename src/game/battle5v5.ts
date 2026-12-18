import { elementMult } from '../data/stamps'
import { CRIT_CHANCE, CRIT_MULT, ENERGY_PER_ATTACK, ENERGY_PER_KO, MISS_CHANCE, SKILL_CRIT_CHANCE, SKILL_CRIT_MULT, rollForAction } from './engine'
import type { BattleUnit, Element, Role, SkillEffect, SkillMeta } from './types'

/**
 * v105 — Engine chế độ 5v5 thật (kiểu LoL Truyền Kỳ): 2 đội đứng 2 bên,
 * cả 10 tem cùng sân, trận thời gian thực theo tick. Luật chốt ở
 * docs/5v5-design.md: đội hình 3 hàng (Tanker đầu, Hồi sức/Người giữa,
 * Quỷ/Thần sau), tốc độ đánh quyết định nhịp đòn thường, chiêu có mục
 * tiêu/rặn chiêu/ngắt chiêu/miễn khống chế, chiêu nhiều đợt 2 trường hợp
 * (caster bị ngắt mất đợt còn lại, deployed trận pháp tự hoạt động).
 * Engine thuần, tất định theo hạt giống + thứ tự hành động (chí mạng/trượt
 * rút bằng rollForAction như v99) để mô phỏng cân bằng và sau này live
 * đồng bộ được. State bị mutate tại chỗ (UI giữ trong ref, vẽ lại theo
 * frame) — không dùng chung với engine tuần tự, chế độ chính không đổi.
 */

export type Row5 = 0 | 1 | 2
export const ROW_LABEL: Record<Row5, string> = { 0: 'Hàng đầu', 1: 'Hàng giữa', 2: 'Hàng sau' }

/** Hàng mặc định theo lớp: Tanker đứng đầu chắn đòn, Hồi sức + Người
 *  (sát thương tầm trung) ở giữa, Quỷ/Thần dame chính/pháp sư phía sau. */
export function roleRow(role: Role): Row5 {
  if (role === 'tanker') return 0
  if (role === 'demon' || role === 'god') return 2
  return 1
}

interface Casting5 {
  skillIndex: 1 | 2
  endsAt: number
  castTime: number
}

interface Channel5 {
  skillIndex: 1 | 2
  hitsLeft: number
  nextHitAt: number
  interval: number
  multPerHit: number
  effect: SkillEffect
  element: Element
  skillName: string
  meta: SkillMeta
}

export interface Unit5 {
  unit: BattleUnit
  row: Row5
  /** Thứ tự trong đội (0..4) để xếp vị trí dọc sân. */
  lane: number
  nextAttackAt: number
  stunUntil: number
  burnUntil: number
  nextBurnAt: number
  casting: Casting5 | null
  /** Chiêu nhiều đợt dạng caster đang duy trì (không đánh thường được). */
  channel: Channel5 | null
}

/** Trận pháp deployed: tự hoạt động, tướng bị khống chế không mất. */
export interface Zone5 extends Channel5 {
  id: number
  side: 'player' | 'enemy'
  casterUid: string
  stampKey: string
}

export interface Fx5 {
  id: number
  /** v136: 'windup' = đòn thường vừa ra (hoạt ảnh đánh bắt đầu, chưa
      chạm) — amount 0, text rỗng nên không vào log/số sát thương. */
  kind: 'windup' | 'attack' | 'skill' | 'heal' | 'shield' | 'miss' | 'ko' | 'cast' | 'interrupt' | 'zone' | 'burn'
  actorUid: string
  targetUid: string | null
  amount: number
  crit?: boolean
  element: Element
  skillIndex?: 1 | 2
  skillName?: string
  /** Câu nói hiện banner khi bắt đầu rặn chiêu (kind = 'cast'). */
  quote?: string
  text: string
}

/** v136: đòn thường đang bay — tới impactAt mới roll trượt/chí mạng
    và áp sát thương (hoạt ảnh đánh chạy trước, chạm sau). */
export interface PendingHit5 {
  actorUid: string
  targetUid: string
  impactAt: number
}

export interface Battle5State {
  time: number
  units: Unit5[]
  zones: Zone5[]
  pendingHits: PendingHit5[]
  seed: number
  rollCount: number
  fxSeq: number
  winner: 'player' | 'enemy' | null
  log: string[]
}

export type Command5 = { type: 'cast'; uid: string; skillIndex: 1 | 2 }

/** Xếp hàng mặc định cho 1 đội theo lớp, giữ nguyên thứ tự trong hàng. */
export function defaultRows(units: BattleUnit[]): Row5[] {
  return units.map((u) => roleRow(u.role))
}

/** 10 tem cùng đánh nên máu nhân lên để trận kéo dài ~20–40s thay vì
 *  2–4s (mô phỏng v105); hồi máu/khiên nhân theo một phần. */
export const BATTLE5_HP_MULT = 6
export const BATTLE5_HEAL_MULT = 3
/** v108: nhịp đánh thường trong 5v5 chậm lại 45% so với v105 (user
 *  phản hồi đánh nhanh quá) — khoảng cách 2 đòn = 1/(atkSpeed × hệ số
 *  này). Chỉ áp trong 5v5, chỉ số tốc độ đánh gốc của tem không đổi. */
export const BATTLE5_ATTACK_RATE_MULT = 0.55
/** v136: thời gian từ lúc ra đòn thường tới lúc đòn chạm (giây
    game-time) — hoạt ảnh đánh hiện trước, sát thương áp ở mốc này. */
export const BATTLE5_ATTACK_WINDUP = 0.45

export function createBattle5(
  playerUnits: BattleUnit[],
  enemyUnits: BattleUnit[],
  playerRows: Row5[],
  enemyRows: Row5[],
  seed: number,
): Battle5State {
  const wrap = (units: BattleUnit[], rows: Row5[]): Unit5[] =>
    units.map((unit, i) => ({
      unit: { ...unit, energy: 1, shield: 0, stun: false, burn: 0, maxHp: unit.maxHp * BATTLE5_HP_MULT, hp: unit.hp * BATTLE5_HP_MULT },
      row: rows[i] ?? roleRow(unit.role),
      lane: i,
      // Tốc cao ra đòn đầu sớm hơn; lệch nhẹ theo vị trí để đòn không dồn 1 lúc.
      nextAttackAt: (Math.max(0.35, 1.25 - unit.spd * 0.045) + i * 0.08) * 1.4,
      stunUntil: 0,
      burnUntil: 0,
      nextBurnAt: 0,
      casting: null,
      channel: null,
    }))
  return {
    time: 0,
    units: [...wrap(playerUnits, playerRows), ...wrap(enemyUnits, enemyRows)],
    zones: [],
    pendingHits: [],
    seed,
    rollCount: 0,
    fxSeq: 0,
    winner: null,
    log: ['Trận 5v5 bắt đầu! Tanker chắn hàng đầu, dame chính đứng sau.'],
  }
}

const alive = (u: Unit5) => u.unit.hp > 0
const foesOf = (s: Battle5State, u: Unit5) => s.units.filter((x) => x.unit.side !== u.unit.side && alive(x))
const alliesOf = (s: Battle5State, u: Unit5) => s.units.filter((x) => x.unit.side === u.unit.side && alive(x))
/** Địch đứng trước nhất: hàng nhỏ nhất trước, cùng hàng máu % thấp trước. */
const frontFirst = (a: Unit5, b: Unit5) => a.row - b.row || a.unit.hp / a.unit.maxHp - b.unit.hp / b.unit.maxHp

function roll(s: Battle5State): number {
  return rollForAction(s.seed, s.rollCount++)
}

function pushFx(s: Battle5State, fx: Fx5[], e: Omit<Fx5, 'id'>) {
  fx.push({ ...e, id: ++s.fxSeq })
  if (e.text) s.log = [...s.log, e.text].slice(-30)
}

function dealDamage5(attacker: Unit5, target: Unit5, mult: number, element: Element): number {
  const eff = elementMult(element, target.unit.element)
  const rawDmg = attacker.unit.atk * mult * eff
  let dmg = Math.max(1, Math.round(Math.max(rawDmg * 0.15, rawDmg - target.unit.def * 0.35)))
  if (target.unit.shield > 0) {
    const absorbed = Math.min(target.unit.shield, dmg)
    target.unit.shield -= absorbed
    dmg -= absorbed
  }
  target.unit.hp = Math.max(0, target.unit.hp - dmg)
  return dmg
}

function skillOf(u: Unit5, skillIndex: 1 | 2) {
  if (skillIndex === 2 && u.unit.skill2) {
    const s2 = u.unit.skill2
    return { name: s2.name, effect: s2.effect, mult: s2.mult, cost: s2.energyCost, element: s2.element, meta: s2.meta }
  }
  return {
    name: u.unit.skillName, effect: u.unit.skillEffect, mult: u.unit.skillMult,
    cost: u.unit.skillEnergyCost, element: u.unit.element, meta: u.unit.skillMeta,
  }
}

export function canCast5(s: Battle5State, uid: string, skillIndex: 1 | 2): boolean {
  const u = s.units.find((x) => x.unit.uid === uid)
  if (!u || !alive(u) || s.winner) return false
  if (skillIndex === 2 && !u.unit.skill2) return false
  if (u.casting || u.channel || s.time < u.stunUntil) return false
  return u.unit.energy >= skillOf(u, skillIndex).cost
}

/** Bắt đầu rặn chiêu: trừ năng lượng ngay, hết castTime chiêu mới tung.
 *  Bị khống chế lúc rặn (không miễn khống chế) thì mất chiêu. */
export function startCast5(s: Battle5State, uid: string, skillIndex: 1 | 2, fx: Fx5[]): boolean {
  if (!canCast5(s, uid, skillIndex)) return false
  const u = s.units.find((x) => x.unit.uid === uid)!
  const sk = skillOf(u, skillIndex)
  u.unit.energy = Math.max(0, u.unit.energy - sk.cost)
  u.casting = { skillIndex, endsAt: s.time + sk.meta.castTime, castTime: sk.meta.castTime }
  const quotes = u.unit.quotes.length ? u.unit.quotes : [u.unit.quote]
  const quote = quotes[Math.floor(roll(s) * quotes.length)] ?? quotes[0]
  pushFx(s, fx, {
    kind: 'cast', actorUid: uid, targetUid: null, amount: 0, element: sk.element,
    skillIndex, skillName: sk.name, quote,
    text: `${u.unit.name} rặn ${sk.name}…`,
  })
  return true
}

function targetsFor(s: Battle5State, caster: Unit5, meta: SkillMeta, effect: SkillEffect): Unit5[] {
  const allies = alliesOf(s, caster)
  const foes = foesOf(s, caster).sort(frontFirst)
  if (effect === 'heal' || effect === 'shield') {
    if (meta.target === 'all-ally') return allies
    if (meta.target === 'self') return [caster]
    // weakest-ally (và mọi trường hợp còn lại): đồng đội % máu thấp nhất.
    return [[...allies].sort((a, b) => a.unit.hp / a.unit.maxHp - b.unit.hp / b.unit.maxHp)[0] ?? caster]
  }
  switch (meta.target) {
    case 'all-enemy': return foes
    case 'multi-enemy': return foes.slice(0, 3)
    case 'area-enemy': {
      const frontRow = foes[0]?.row
      return foes.filter((f) => f.row === frontRow)
    }
    case 'self': case 'weakest-ally': case 'all-ally': return foes.slice(0, 1)
    default: return foes.slice(0, 1)
  }
}

/** Áp 1 đợt hiệu ứng chiêu lên các mục tiêu hiện tại theo phạm vi. */
function applySkillHit(
  s: Battle5State, fx: Fx5[], caster: Unit5,
  hit: { skillIndex: 1 | 2; skillName: string; effect: SkillEffect; element: Element; meta: SkillMeta; multPerHit: number },
) {
  const targets = targetsFor(s, caster, hit.meta, hit.effect)
  const crit = hit.effect !== 'heal' && hit.effect !== 'shield' && roll(s) < SKILL_CRIT_CHANCE
  const mult = hit.multPerHit * (crit ? SKILL_CRIT_MULT : 1)
  let totalDealt = 0
  for (const t of targets) {
    if (!alive(t)) continue
    if (hit.effect === 'heal') {
      const healed = Math.min(t.unit.maxHp - t.unit.hp, Math.round(caster.unit.atk * mult * BATTLE5_HEAL_MULT))
      t.unit.hp += healed
      pushFx(s, fx, { kind: 'heal', actorUid: caster.unit.uid, targetUid: t.unit.uid, amount: healed, element: hit.element, skillIndex: hit.skillIndex, skillName: hit.skillName, text: `${caster.unit.name} dùng ${hit.skillName}: hồi ${healed} máu cho ${t.unit.name}.` })
      continue
    }
    if (hit.effect === 'shield') {
      const amount = Math.round(caster.unit.atk * mult * BATTLE5_HEAL_MULT)
      t.unit.shield += amount
      pushFx(s, fx, { kind: 'shield', actorUid: caster.unit.uid, targetUid: t.unit.uid, amount, element: hit.element, skillIndex: hit.skillIndex, skillName: hit.skillName, text: `${caster.unit.name} dùng ${hit.skillName}: khiên ${amount} cho ${t.unit.name}.` })
      continue
    }
    const dealt = dealDamage5(caster, t, mult, hit.element)
    totalDealt += dealt
    pushFx(s, fx, {
      kind: 'skill', actorUid: caster.unit.uid, targetUid: t.unit.uid, amount: dealt, crit: crit || undefined,
      element: hit.element, skillIndex: hit.skillIndex, skillName: hit.skillName,
      text: `${caster.unit.name} tung ${hit.skillName}: ${dealt} sát thương lên ${t.unit.name}!${crit ? ' Chí mạng!' : ''}`,
    })
    if (!alive(t)) {
      t.casting = null; t.channel = null
      pushFx(s, fx, { kind: 'ko', actorUid: caster.unit.uid, targetUid: t.unit.uid, amount: 0, element: hit.element, text: `${t.unit.name} đã gục!` })
      continue
    }
    if (hit.effect === 'stun') applyStun(s, fx, caster, t, hit.skillName)
    if (hit.effect === 'burn') {
      t.burnUntil = s.time + (caster.unit.evolved ? 6 : 4)
      t.nextBurnAt = s.time + 2
    }
  }
  if (hit.effect === 'drain' && totalDealt > 0 && alive(caster)) {
    const healed = Math.round(totalDealt * (caster.unit.evolved ? 0.7 : 0.5) * BATTLE5_HEAL_MULT)
    caster.unit.hp = Math.min(caster.unit.maxHp, caster.unit.hp + healed)
    pushFx(s, fx, { kind: 'heal', actorUid: caster.unit.uid, targetUid: caster.unit.uid, amount: healed, element: hit.element, skillIndex: hit.skillIndex, skillName: hit.skillName, text: `${caster.unit.name} hút ${healed} máu.` })
  }
}

/** Choáng 1,6s; đang rặn/duy trì chiêu caster mà không miễn khống chế
 *  thì mất chiêu/đợt còn lại. Trận pháp deployed không bị ảnh hưởng. */
function applyStun(s: Battle5State, fx: Fx5[], source: Unit5, target: Unit5, skillName: string) {
  const castingMeta = target.casting ? skillOf(target, target.casting.skillIndex).meta : null
  const channelMeta = target.channel?.meta ?? null
  const immune = !!(castingMeta?.ccImmune || channelMeta?.ccImmune)
  if (immune) {
    pushFx(s, fx, { kind: 'interrupt', actorUid: source.unit.uid, targetUid: target.unit.uid, amount: 0, element: source.unit.element, skillName, text: `${target.unit.name} miễn khống chế khi tung chiêu!` })
    return
  }
  target.stunUntil = Math.max(target.stunUntil, s.time + 1.6)
  if (target.casting) {
    const name = skillOf(target, target.casting.skillIndex).name
    target.casting = null
    pushFx(s, fx, { kind: 'interrupt', actorUid: source.unit.uid, targetUid: target.unit.uid, amount: 0, element: source.unit.element, skillName, text: `${target.unit.name} bị khống chế, mất chiêu ${name}!` })
  } else if (target.channel) {
    const name = target.channel.skillName
    const lost = target.channel.hitsLeft
    target.channel = null
    pushFx(s, fx, { kind: 'interrupt', actorUid: source.unit.uid, targetUid: target.unit.uid, amount: 0, element: source.unit.element, skillName, text: `${target.unit.name} bị khống chế, mất ${lost} đợt còn lại của ${name}!` })
  } else {
    pushFx(s, fx, { kind: 'interrupt', actorUid: source.unit.uid, targetUid: target.unit.uid, amount: 0, element: source.unit.element, skillName, text: `${target.unit.name} bị choáng!` })
  }
}

/** Hết rặn: tung chiêu. Nhiều đợt thì đợt 1 ngay, đợt sau theo
 *  channelKind — caster gắn vào tướng, deployed thành trận pháp riêng. */
function fireSkill(s: Battle5State, fx: Fx5[], caster: Unit5, skillIndex: 1 | 2) {
  const sk = skillOf(caster, skillIndex)
  const hits = Math.max(1, sk.meta.hits ?? 1)
  const multPerHit = sk.mult / hits
  applySkillHit(s, fx, caster, { skillIndex, skillName: sk.name, effect: sk.effect, element: sk.element, meta: sk.meta, multPerHit })
  if (hits <= 1 || sk.effect === 'heal' || sk.effect === 'shield') return
  const interval = sk.meta.hitInterval ?? (sk.meta.channelTime ? sk.meta.channelTime / hits : 0.5)
  const rest: Channel5 = {
    skillIndex, hitsLeft: hits - 1, nextHitAt: s.time + interval, interval,
    multPerHit, effect: sk.effect, element: sk.element, skillName: sk.name, meta: sk.meta,
  }
  if (sk.meta.channelKind === 'deployed') {
    s.zones.push({ ...rest, id: ++s.fxSeq, side: caster.unit.side, casterUid: caster.unit.uid, stampKey: caster.unit.key })
    pushFx(s, fx, { kind: 'zone', actorUid: caster.unit.uid, targetUid: null, amount: 0, element: sk.element, skillIndex, skillName: sk.name, text: `${caster.unit.name} gọi trận pháp ${sk.name} — tự hoạt động ${hits - 1} đợt nữa!` })
  } else {
    caster.channel = rest
  }
}

/**
 * v136 — Đòn thường 2 pha. Pha 1 (ra đòn): chỉ phát 'windup' để UI chạy
 * hoạt ảnh đánh + xếp đòn chờ chạm sau BATTLE5_ATTACK_WINDUP giây
 * game-time, chưa roll/chưa sát thương. Pha 2 (resolvePendingHit, tới
 * impactAt trong stepBattle5): mới roll trượt/chí mạng + áp sát thương
 * + năng lượng + KO như cũ.
 */
function normalAttack(s: Battle5State, fx: Fx5[], u: Unit5) {
  const foes = foesOf(s, u).sort(frontFirst)
  const target = foes[0]
  if (!target) return
  pushFx(s, fx, { kind: 'windup', actorUid: u.unit.uid, targetUid: target.unit.uid, amount: 0, element: u.unit.element, text: '' })
  s.pendingHits.push({ actorUid: u.unit.uid, targetUid: target.unit.uid, impactAt: s.time + BATTLE5_ATTACK_WINDUP })
}

/** Pha 2 của đòn thường: đòn chạm. Người đánh đã gục trước lúc chạm
 *  thì hủy đòn; mục tiêu đã gục thì chuyển sang địch hàng trước còn
 *  sống, không còn ai thì hủy đòn. */
function resolvePendingHit(s: Battle5State, fx: Fx5[], hit: PendingHit5) {
  const u = s.units.find((x) => x.unit.uid === hit.actorUid)
  if (!u || !alive(u)) return
  let target = s.units.find((x) => x.unit.uid === hit.targetUid)
  if (!target || !alive(target)) target = foesOf(s, u).sort(frontFirst)[0]
  if (!target) return
  const r = roll(s)
  if (r < MISS_CHANCE) {
    pushFx(s, fx, { kind: 'miss', actorUid: u.unit.uid, targetUid: target.unit.uid, amount: 0, element: u.unit.element, text: `${u.unit.name} đánh trượt ${target.unit.name}!` })
    return
  }
  const crit = r >= MISS_CHANCE && r < MISS_CHANCE + CRIT_CHANCE
  const dealt = dealDamage5(u, target, crit ? CRIT_MULT : 1, u.unit.element)
  pushFx(s, fx, {
    kind: 'attack', actorUid: u.unit.uid, targetUid: target.unit.uid, amount: dealt, crit: crit || undefined,
    element: u.unit.element, text: `${u.unit.name} tấn công ${target.unit.name}: ${dealt} sát thương.${crit ? ' Chí mạng!' : ''}`,
  })
  if (dealt > 0) {
    const gain = ENERGY_PER_ATTACK + (!alive(target) ? ENERGY_PER_KO : 0)
    u.unit.energy = Math.min(u.unit.maxEnergy, u.unit.energy + gain)
  }
  if (!alive(target)) {
    target.casting = null; target.channel = null
    pushFx(s, fx, { kind: 'ko', actorUid: u.unit.uid, targetUid: target.unit.uid, amount: 0, element: u.unit.element, text: `${target.unit.name} đã gục!` })
  }
}

/** AI tung chiêu: chiêu 2 khi đủ, chiêu 1 khi hạ được địch/cần hồi-khiên
 *  gấp hoặc không có chiêu 2 — cùng luật aiChoose của chế độ tuần tự. */
function aiCast(s: Battle5State, fx: Fx5[], u: Unit5) {
  const foes = foesOf(s, u).sort(frontFirst)
  const target = foes[0]
  if (!target) return
  const canUse = (effect: SkillEffect) => effect !== 'shield' || alliesOf(s, u).some((a) => a.unit.shield === 0)
  if (u.unit.skill2 && canCast5(s, u.unit.uid, 2) && canUse(u.unit.skill2.effect)) {
    startCast5(s, u.unit.uid, 2, fx)
    return
  }
  if (canCast5(s, u.unit.uid, 1) && canUse(u.unit.skillEffect)) {
    const weakestAllyHp = Math.min(...alliesOf(s, u).map((a) => a.unit.hp / a.unit.maxHp))
    const urgent = u.unit.skillEffect === 'heal' || u.unit.skillEffect === 'shield'
      ? weakestAllyHp < 0.55
      : target.unit.hp <= u.unit.atk * u.unit.skillMult || !u.unit.skill2
    if (urgent) startCast5(s, u.unit.uid, 1, fx)
  }
}

/**
 * Tiến trận dt giây (chia bước nhỏ 0,05s để thứ tự sự kiện ổn định).
 * Lệnh cast của người chơi áp ngay đầu bước; địch luôn tự tung chiêu,
 * đội mình tự tung khi autoPlayer bật. Trả về các sự kiện hiệu ứng mới.
 */
export function stepBattle5(s: Battle5State, dt: number, commands: Command5[] = [], autoPlayer = false): Fx5[] {
  const fx: Fx5[] = []
  if (s.winner) return fx
  for (const c of commands) if (c.type === 'cast') startCast5(s, c.uid, c.skillIndex, fx)
  let remaining = dt
  while (remaining > 0 && !s.winner) {
    const step = Math.min(0.05, remaining)
    remaining -= step
    s.time += step
    // Đốt theo thời gian: 5% máu tối đa mỗi 2s.
    for (const u of s.units) {
      if (!alive(u) || s.time >= u.burnUntil || s.time < u.nextBurnAt) continue
      const dmg = Math.max(1, Math.round(u.unit.maxHp * 0.05))
      u.unit.hp = Math.max(0, u.unit.hp - dmg)
      u.nextBurnAt += 2
      pushFx(s, fx, { kind: 'burn', actorUid: u.unit.uid, targetUid: u.unit.uid, amount: dmg, element: 'fire', text: `${u.unit.name} chịu ${dmg} sát thương đốt.` })
      if (!alive(u)) { u.casting = null; u.channel = null }
    }
    // Hết rặn -> tung chiêu.
    for (const u of s.units) {
      if (alive(u) && u.casting && s.time >= u.casting.endsAt) {
        const idx = u.casting.skillIndex
        u.casting = null
        fireSkill(s, fx, u, idx)
      }
    }
    // Đợt tiếp theo của chiêu caster đang duy trì.
    for (const u of s.units) {
      while (alive(u) && u.channel && s.time >= u.channel.nextHitAt) {
        const ch = u.channel
        applySkillHit(s, fx, u, { skillIndex: ch.skillIndex, skillName: ch.skillName, effect: ch.effect, element: ch.element, meta: ch.meta, multPerHit: ch.multPerHit })
        ch.hitsLeft -= 1
        ch.nextHitAt += ch.interval
        if (ch.hitsLeft <= 0) u.channel = null
      }
    }
    // Trận pháp deployed tự hoạt động kể cả khi tướng bị khống chế/gục.
    for (const z of [...s.zones]) {
      while (z.hitsLeft > 0 && s.time >= z.nextHitAt) {
        const caster = s.units.find((x) => x.unit.uid === z.casterUid)
        if (caster) {
          applySkillHit(s, fx, caster, { skillIndex: z.skillIndex, skillName: z.skillName, effect: z.effect, element: z.element, meta: z.meta, multPerHit: z.multPerHit })
        }
        z.hitsLeft -= 1
        z.nextHitAt += z.interval
      }
    }
    s.zones = s.zones.filter((z) => z.hitsLeft > 0)
    // v136: đòn thường tới mốc chạm — áp sát thương theo thứ tự ra đòn
    // (epsilon chống lệch số thực khi cộng dồn bước 0,05s).
    if (s.pendingHits.length) {
      const due = s.pendingHits.filter((h) => s.time + 1e-9 >= h.impactAt)
      if (due.length) {
        s.pendingHits = s.pendingHits.filter((h) => s.time + 1e-9 < h.impactAt)
        for (const h of due) resolvePendingHit(s, fx, h)
      }
    }
    // AI tung chiêu (địch luôn tự đánh; đội mình theo auto).
    for (const u of s.units) {
      if (!alive(u) || u.casting || u.channel || s.time < u.stunUntil) continue
      if (u.unit.side === 'enemy' || autoPlayer) aiCast(s, fx, u)
    }
    // Đánh thường theo nhịp tốc độ đánh; đang rặn/duy trì/choáng thì đứng yên.
    for (const u of [...s.units].sort((a, b) => b.unit.spd - a.unit.spd || b.unit.atkSpeed - a.unit.atkSpeed)) {
      if (!alive(u) || u.casting || u.channel || s.time < u.stunUntil) continue
      if (s.time < u.nextAttackAt) continue
      normalAttack(s, fx, u)
      u.nextAttackAt = s.time + 1 / (Math.max(0.2, u.unit.atkSpeed) * BATTLE5_ATTACK_RATE_MULT)
    }
    if (!s.units.some((u) => u.unit.side === 'enemy' && alive(u))) s.winner = 'player'
    else if (!s.units.some((u) => u.unit.side === 'player' && alive(u))) s.winner = 'enemy'
  }
  return fx
}

/** Hết giờ: đội còn % máu tổng cao hơn thắng (tránh trận treo vô hạn). */
export function timeoutWinner5(s: Battle5State): 'player' | 'enemy' {
  const pct = (side: 'player' | 'enemy') => {
    const us = s.units.filter((u) => u.unit.side === side)
    return us.reduce((a, u) => a + u.unit.hp, 0) / Math.max(1, us.reduce((a, u) => a + u.unit.maxHp, 0))
  }
  return pct('player') >= pct('enemy') ? 'player' : 'enemy'
}
