import { CUSTOM_BUDGET, LEADER_SKILLS, STAMP_MAP, atkSpeedOf, classStatMult, elementMult, enhanceMult, gradeMult, quoteForStamp, quotePoolForStamp, skillMetaOf } from './stamps.ts'
import { activeUnit } from './types.ts'
import type { BattleEvent, BattleUnit, Element, EquipBonus, EquipItem, EquippedPair, GameState, Grade, Rarity, StampDef, TeamSlot } from './types.ts'
import { collKey } from './types.ts'

export const SAVE_KEY = 'temPhepThuatSolo_save_v1'

/** Năng lượng tích được khi ĐÁNH THƯỜNG TRÚNG 1 đòn. Đổi số này để chỉnh
 *  tốc độ nạp chiêu của mọi tem (năng lượng tối đa = chi phí chiêu của tem). */
export const ENERGY_PER_ATTACK = 1
/** Năng lượng thưởng thêm khi HẠ ĐƯỢC 1 tem địch BẰNG ĐÒN THƯỜNG (cộng dồn
 *  với +1 của đòn đánh đó). Hạ địch bằng chiêu thì không cộng — tung chiêu
 *  xong năng lượng luôn reset về 0. */
export const ENERGY_PER_KO = 2

/* ---------- Chí mạng + đánh trượt (v99, cơ chế bản gốc) ----------
 * Đánh thường: MISS_CHANCE trượt hẳn (không sát thương, không +năng
 * lượng), CRIT_CHANCE chí mạng xCRIT_MULT sát thương. Chiêu thức không
 * trượt, chí mạng thấp hơn (SKILL_CRIT_CHANCE xSKILL_CRIT_MULT, chỉ chiêu
 * gây sát thương — hồi máu/khiên không chí mạng). Kỹ năng thủ lĩnh không
 * chí mạng/trượt.
 * Tất định theo hạt giống trận: mỗi nước đánh rút 1 số roll =
 * rollForAction(seed, thứ tự nước đánh) — trận live 2 máy cùng seed
 * (suy từ id trận), replay máy chủ chạy lại cùng seed + log nên kết quả
 * giống hệt. Không truyền roll (log cũ trước v99) = không chí mạng/trượt,
 * giữ tương thích replay cũ. */
export const MISS_CHANCE = 0.08
export const CRIT_CHANCE = 0.12
export const CRIT_MULT = 2
export const SKILL_CRIT_CHANCE = 0.08
export const SKILL_CRIT_MULT = 1.5

/** Hạt giống trận từ chuỗi bất kỳ (id trận live) — hash FNV-1a 32-bit. */
export function battleSeedFromString(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Số rút tất định [0,1) cho nước đánh thứ `index` của trận `seed`
 *  (trộn mulberry32) — cùng seed + index luôn ra cùng số ở mọi máy. */
export function rollForAction(seed: number, index: number): number {
  let t = (seed + Math.imul(index + 1, 0x6d2b79f5)) >>> 0
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

let uid = 0
const nid = () => `u${Date.now().toString(36)}${(uid++).toString(36)}`

/** Ngày hôm nay theo giờ máy, dạng YYYY-MM-DD — dùng cho giới hạn sự kiện 1 lần/ngày. */
export function todayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Khóa tuần hiện tại: ngày thứ Hai (YYYY-MM-DD) đầu tuần, theo giờ máy. */
export function weekKey(d = new Date()): string {
  const monday = new Date(d)
  monday.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`
}

/** Một thành tích đã đạt điều kiện chưa (chưa tính đã nhận thưởng hay chưa). */
export function achievementDone(p: GameState, id: string): boolean {
  switch (id) {
    case 'a-first-win': return p.wins >= 1
    case 'a-collector-20': {
      const kinds = Object.keys(p.collection).filter((k) => !k.startsWith('mat|') && (p.collection[k] ?? 0) > 0)
      return kinds.length >= 20
    }
    case 'a-stage-10': return p.clearedStage >= 10
    case 'a-stage-19': return p.clearedStage >= 19
    case 'a-stage-70': return p.clearedStage >= 70
    case 'a-honour-100': return p.honour >= 100
    case 'a-enhance-10': return Object.values(p.enhance).some((v) => v >= 10)
    case 'a-evolve': return Object.values(p.evolved).some(Boolean)
    default: return false
  }
}

export function createGame(): GameState {
  const collection: GameState['collection'] = {}
  const add = (key: string, grade: Grade, n: number) => { collection[collKey(key, grade)] = (collection[collKey(key, grade)] ?? 0) + n }
  // Tem khởi đầu: đủ 3 tem trắng bậc 1 để ghép thử ngay, cộng vài tem xanh lá.
  add('cua-da', 1, 3)
  add('ong-vang', 1, 3)
  add('thuy-phap-su', 1, 1)
  add('hoa-ho-ly', 1, 1)
  add('gau-bang', 1, 1)
  add('ran-luc', 1, 1)
  // Tem nguyên liệu khởi đầu để thử hiến ngay: 2 mỗi hệ + 1 Hỗn Mang.
  collection['mat|ngoc-nuoc'] = 2
  collection['mat|ngoc-lua'] = 2
  collection['mat|ngoc-set'] = 2
  collection['mat|ngoc-hon-mang'] = 1
  const now = Date.now()
  return {
    version: 8,
    weeklyId: weekKey(),
    weeklyProgress: {},
    weeklyClaimed: [],
    achievementClaimed: [],
    arenaCoinsDate: null,
    arenaCoinsClaimed: [],
    newbieGiftClaimed: false,
    giftcodeFullClaimed: false,
    giftcodeLuckyClaimed: false,
    giftcodeIceQueenClaimed: false,
    shopDate: null,
    shopBought: {},
    loginClaimedInCycle: 0,
    loginLastClaimDate: null,
    sweepDate: null,
    sweepUsed: 0,
    forestDate: null,
    forestUsed: 0,
    forestCleared: 0,
    enhanceBottles: 0,
    battleSpeed: 1,
    camp: {
      tower: { level: 0, lastCollected: now },
      mine: { level: 0, lastCollected: now },
      camp: { level: 0, lastCollected: now },
    },
    honour: 0,
    honourRewards: [],
    defenseTeam: [null, null, null, null, null],
    dailyChestDate: null,
    pity: 0,
    packsOpened: 0,
    customStamps: [],
    muted: false,
    eventClearedDate: null,
    coins: 500,
    gems: 20,
    collection,
    team: [
      { key: 'cua-da', grade: 1 },
      { key: 'ong-vang', grade: 1 },
      { key: 'hoa-ho-ly', grade: 1 },
      { key: 'thuy-phap-su', grade: 1 },
      { key: 'gau-bang', grade: 1 },
    ],
    // v41: 3 đội lưu sẵn — đội khởi đầu là Đội 1, Đội 2/3 trống chờ xếp.
    teams: [
      [
        { key: 'cua-da', grade: 1 },
        { key: 'ong-vang', grade: 1 },
        { key: 'hoa-ho-ly', grade: 1 },
        { key: 'thuy-phap-su', grade: 1 },
        { key: 'gau-bang', grade: 1 },
      ],
      [null, null, null, null, null],
      [null, null, null, null, null],
    ],
    teamNames: ['Đội 1', 'Đội 2', 'Đội 3'],
    activeTeam: 0,
    equipment: [],
    equipped: {},
    leader: null,
    enhance: {},
    enhanceXp: {},
    rarityUp: {},
    evolved: {},
    materials: { water: 2, fire: 2, lightning: 2, chaos: 0 },
    unlockedStage: 1,
    clearedStage: 0,
    wins: 0,
    losses: 0,
    toast: 'Chào pháp sư! 👋',
    toastSeq: 0,
  }
}

/**
 * Chuyển tem tự tạo cũ sang chuẩn v38: chỉ số cũ là chỉ số gốc (chưa gồm nội
 * tại lớp) — nhân nội tại lớp vào thẳng chỉ số lưu để sức mạnh trong trận giữ
 * nguyên, đánh dấu isCustom; gán energyCost theo bậc nếu chưa có (tem Cam cũ
 * từ cost mặc định 3 lên 5). Idempotent: save v8 chạy lại không đổi nữa.
 */
function migrateCustomStamps(customs: import('./types').StampDef[]): import('./types').StampDef[] {
  return (customs ?? []).map((c) => {
    let out = c
    if (!out.isCustom) {
      const cm = classStatMult(out.role)
      out = { ...out, hp: Math.round(out.hp * cm.hp), atk: Math.round(out.atk * cm.atk), def: Math.round(out.def * cm.def), isCustom: true }
    }
    if (out.energyCost === undefined) out = { ...out, energyCost: CUSTOM_BUDGET[out.rarity].energyCost }
    return out
  })
}

/**
 * v52 + v59: roster rút còn 19 tem người — gỡ khỏi save cũ mọi tem không còn
 * trong danh sách (bộ tem, 3 đội lưu sẵn, đội thủ, thủ lĩnh, trang bị đang
 * gắn, cường hóa/tiến hóa). Chỗ trống do gỡ tem trong đội/đội thủ được bù
 * bằng tem mạnh nhất còn sở hữu (ưu tiên tem chưa có trong đội đó); thủ lĩnh
 * bị gỡ thì chuyển sang tem mạnh nhất. Ô trống sẵn từ trước giữ nguyên.
 * Trang bị của tem bị gỡ trở về kho (vẫn nằm trong `equipment`).
 * Không đụng xu/ngọc/tiến độ màn. Idempotent: save sạch chạy lại không đổi.
 */
function pruneUnknownStamps(state: GameState): GameState {
  const customs = state.customStamps ?? []
  const defs: Record<string, StampDef> = { ...STAMP_MAP, ...Object.fromEntries(customs.map((c) => [c.key, c])) }
  const valid = (key: string) => key in defs
  const collection: GameState['collection'] = {}
  for (const [k, n] of Object.entries(state.collection ?? {})) {
    if (k.startsWith('mat|') || (valid(k.split('|')[0]) && n > 0)) collection[k] = n
  }
  const power = (s: TeamSlot) => {
    const d = defs[s.key]
    return (d.hp / 10 + d.atk + d.def) * gradeMult(s.grade)
  }
  const owned: TeamSlot[] = Object.entries(collection)
    .filter(([k, n]) => !k.startsWith('mat|') && n > 0)
    .map(([k]) => {
      const [key, g] = k.split('|')
      return { key, grade: ([1, 2, 3].includes(Number(g)) ? Number(g) : 1) as Grade }
    })
    .filter((s) => valid(s.key))
    .sort((a, b) => power(b) - power(a))
  const fillTeam = (team: (TeamSlot | null)[]): (TeamSlot | null)[] => {
    const arr = (Array.isArray(team) ? team.slice(0, 5) : []) as (TeamSlot | null)[]
    while (arr.length < 5) arr.push(null)
    const present = new Set(arr.filter((s): s is TeamSlot => !!s && valid(s.key)).map((s) => s.key))
    return arr.map((s) => {
      if (!s) return null
      if (valid(s.key)) return s
      const pick = owned.find((o) => !present.has(o.key)) ?? owned[0] ?? null
      if (pick) present.add(pick.key)
      return pick
    })
  }
  const teams = (state.teams ?? []).map(fillTeam)
  while (teams.length < 3) teams.push([null, null, null, null, null])
  const activeTeam = Math.min(2, Math.max(0, state.activeTeam ?? 0))
  const equipped: Record<string, EquippedPair> = {}
  for (const [key, pair] of Object.entries(state.equipped ?? {})) {
    if (valid(key)) equipped[key] = pair
  }
  const pruneCollRecord = <T,>(rec: Record<string, T> | undefined): Record<string, T> => {
    const out: Record<string, T> = {}
    for (const [k, v] of Object.entries(rec ?? {})) if (valid(k.split('|')[0])) out[k] = v
    return out
  }
  const leader = state.leader && valid(state.leader.key) ? state.leader : state.leader ? owned[0] ?? null : null
  // v97: bậc tiến hóa + điểm cường hóa dở — chỉ giữ tem còn trong roster,
  // bậc hợp lệ; điểm dở kẹp 0..500.
  const rarityUp: Record<string, Rarity> = {}
  for (const [key, rarity] of Object.entries(state.rarityUp ?? {})) {
    if (valid(key) && ['white', 'green', 'blue', 'purple', 'orange'].includes(rarity)) rarityUp[key] = rarity
  }
  const enhanceXp: Record<string, number> = {}
  for (const [k, v] of Object.entries(state.enhanceXp ?? {})) {
    if (valid(k.split('|')[0]) && Number.isFinite(v) && v > 0) enhanceXp[k] = Math.min(500, Math.floor(v))
  }
  // Trường hợp cực đoan: không còn tem nào (chỉ sở hữu tem đã gỡ) — cấp lại
  // bộ khởi đầu để vẫn vào trận được, giữ nguyên xu/ngọc/tiến độ.
  if (owned.length === 0) {
    const fresh = createGame()
    return {
      ...state, collection: { ...fresh.collection, ...collection },
      teams: fresh.teams, team: fresh.team, defenseTeam: fillTeam(state.defenseTeam),
      leader: fresh.team.find((s): s is TeamSlot => !!s) ?? null,
      equipped, enhance: pruneCollRecord(state.enhance), evolved: pruneCollRecord(state.evolved), enhanceXp, rarityUp,
    }
  }
  return {
    ...state, collection, teams, activeTeam, team: teams[activeTeam],
    defenseTeam: fillTeam(state.defenseTeam), leader, equipped,
    enhance: pruneCollRecord(state.enhance), evolved: pruneCollRecord(state.evolved), enhanceXp, rarityUp,
  }
}

/** Áp các sửa save v38 lên mọi save đã chuẩn hóa: tem tự tạo cũ, sửa kẹt mở màn
 *  (unlockedStage = 9 là sự kiện → nâng lên 10), mặc định xu đấu trường/ngày.
 *  Màn đã mở không bao giờ bị khóa lại. */
function migrateV8(state: GameState): GameState {
  // v52: sau khi chuẩn hóa đội/trang bị, gỡ tem không còn trong roster.
  return pruneUnknownStamps(migrateV41({
    ...state,
    // v48: toast đám mây của bản cũ bị lưu vào save và hiện hoài mỗi lần mở
    // game — nạp save thì thay bằng lời chào, không đổi tiến trình/save format.
    toast: state.toast?.startsWith('Đã tải dữ liệu từ đám mây')
      ? 'Chào pháp sư! 👋'
      : state.toast,
    toastSeq: state.toastSeq ?? 0,
    version: 8,
    customStamps: migrateCustomStamps(state.customStamps),
    unlockedStage: state.unlockedStage === 9 ? 10 : state.unlockedStage,
    arenaCoinsDate: state.arenaCoinsDate ?? null,
    arenaCoinsClaimed: state.arenaCoinsClaimed ?? [],
  }))
}

const emptyTeam = (): (TeamSlot | null)[] => [null, null, null, null, null]
const cleanTeam = (t: unknown): (TeamSlot | null)[] => {
  const arr = Array.isArray(t) ? t.slice(0, 5) : []
  while (arr.length < 5) arr.push(null)
  return arr.map((s) => (s && typeof s.key === 'string' && [1, 2, 3].includes(s.grade) ? { key: s.key, grade: s.grade as Grade } : null))
}

/**
 * Chuẩn hóa đội hình v41 + trang bị cho mọi save: save cũ chưa có `teams`
 * thì đội hiện tại thành Đội 1, Đội 2/3 trống; `team` luôn là bản sao của
 * đội đang chọn (code cũ + verify đối chiếu save.team không phải đổi).
 * Trang bị: lọc món hợp lệ, gỡ tham chiếu hỏng/trùng món giữa 2 tem.
 */
function migrateV41(state: GameState): GameState {
  const old = state as Partial<GameState>
  const hasTeams = Array.isArray(old.teams) && old.teams.length > 0
  const teams = hasTeams
    ? [0, 1, 2].map((i) => cleanTeam(old.teams![i]))
    : [cleanTeam(old.team), emptyTeam(), emptyTeam()]
  const activeTeam = Math.min(2, Math.max(0, Math.floor(old.activeTeam ?? 0) || 0))
  const teamNames = [0, 1, 2].map((i) => {
    const n = Array.isArray(old.teamNames) ? old.teamNames[i] : undefined
    return typeof n === 'string' && n.trim() ? n.trim().slice(0, 16) : `Đội ${i + 1}`
  })
  const equipment: EquipItem[] = (Array.isArray(old.equipment) ? old.equipment : [])
    .filter((i): i is EquipItem => !!i && typeof i.id === 'string' && (i.slot === 'weapon' || i.slot === 'armor')
      && ['common', 'rare', 'epic'].includes(i.rarity) && Number.isFinite(i.level))
    .map((i) => ({ id: i.id, slot: i.slot, rarity: i.rarity, level: Math.min(5, Math.max(0, Math.floor(i.level))) }))
  const byId = new Map(equipment.map((i) => [i.id, i]))
  const usedIds = new Set<string>()
  const equipped: Record<string, EquippedPair> = {}
  for (const [key, pair] of Object.entries(old.equipped ?? {})) {
    if (!pair || typeof pair !== 'object') continue
    const out: EquippedPair = {}
    for (const slot of ['weapon', 'armor'] as const) {
      const id = pair[slot]
      const item = id ? byId.get(id) : undefined
      if (item && item.slot === slot && !usedIds.has(item.id)) { out[slot] = item.id; usedIds.add(item.id) }
    }
    if (out.weapon || out.armor) equipped[key] = out
  }
  return { ...state, teams, teamNames, activeTeam, team: teams[activeTeam], equipment, equipped }
}

/**
 * Chuẩn hóa một save bất kỳ (từ localStorage hoặc tải từ đám mây) về
 * GameState v8, giữ nguyên tiến trình, bù mặc định cho trường mới.
 * Trả về null khi dữ liệu không phải save hợp lệ.
 */
export function normalizeSave(raw: unknown): GameState | null {
  try {
    const p = raw as { version: number; collection: GameState['collection']; team?: GameState['team']; fighter?: TeamSlot | null; coins: number; gems: number; unlockedStage: number; clearedStage: number; wins: number; losses: number; toast: string }
    if (!p.collection) return null
    const fresh = createGame()
    // Save v5/v6/v7/v8: giữ nguyên, bù mặc định cho các trường mới (nếu thiếu).
    if ((p.version === 5 || p.version === 6 || p.version === 7 || p.version === 8) && Array.isArray(p.team)) {
      const old = p as unknown as Partial<GameState>
      return migrateV8({
        ...fresh, ...old, version: 8,
        weeklyId: old.weeklyId ?? fresh.weeklyId,
        weeklyProgress: old.weeklyProgress ?? {},
        weeklyClaimed: old.weeklyClaimed ?? [],
        achievementClaimed: old.achievementClaimed ?? [],
        collection: { ...fresh.collection, ...p.collection },
        camp: old.camp ?? fresh.camp,
        honour: old.honour ?? 0,
        honourRewards: old.honourRewards ?? [],
        defenseTeam: old.defenseTeam ?? fresh.defenseTeam,
        dailyChestDate: old.dailyChestDate ?? null,
        pity: old.pity ?? 0,
        packsOpened: old.packsOpened ?? 0,
        customStamps: old.customStamps ?? [],
        muted: old.muted ?? false,
        // v39: save cũ chưa có cờ quà tân thủ → mặc định chưa nhận (thấy quà 1 lần).
        newbieGiftClaimed: old.newbieGiftClaimed ?? false,
        // v57: save cũ chưa có cờ giftcode đủ bộ tem → mặc định chưa nhận.
        giftcodeFullClaimed: old.giftcodeFullClaimed ?? false,
        // v71: save cũ chưa có cờ giftcode may mắn → mặc định chưa nhận.
        giftcodeLuckyClaimed: old.giftcodeLuckyClaimed ?? false,
        giftcodeIceQueenClaimed: old.giftcodeIceQueenClaimed ?? false,
        // v40: cửa hàng ngọc / điểm danh 7 ngày / quét nhanh / tốc độ trận —
        // save cũ thiếu trường thì bù mặc định (chưa mua, chưa điểm danh,
        // chưa quét, tốc độ 1x), không mất tiến trình.
        shopDate: old.shopDate ?? null,
        shopBought: old.shopBought ?? {},
        loginClaimedInCycle: old.loginClaimedInCycle ?? 0,
        loginLastClaimDate: old.loginLastClaimDate ?? null,
        sweepDate: old.sweepDate ?? null,
        sweepUsed: old.sweepUsed ?? 0,
        forestDate: old.forestDate ?? null,
        forestUsed: Math.max(0, Math.floor(old.forestUsed ?? 0) || 0),
        forestCleared: Math.max(0, Math.floor(old.forestCleared ?? 0) || 0),
        enhanceBottles: Math.max(0, Math.floor(old.enhanceBottles ?? 0) || 0),
        battleSpeed: old.battleSpeed === 2 ? 2 : 1,
        eventClearedDate: (old as GameState).eventClearedDate ?? null,
      })
    }
    // Save v4 -> v6: giữ nguyên, thêm tem nguyên liệu khởi đầu + ngày sự kiện + mặc định v6.
    if (p.version === 4 && Array.isArray(p.team)) {
      return migrateV8({ ...(p as unknown as GameState), version: 8, collection: { ...fresh.collection, ...p.collection }, eventClearedDate: null, camp: fresh.camp, honour: 0, honourRewards: [], defenseTeam: fresh.defenseTeam, dailyChestDate: null, pity: 0, packsOpened: 0, customStamps: [], muted: false, weeklyId: fresh.weeklyId, weeklyProgress: {}, weeklyClaimed: [], achievementClaimed: [], arenaCoinsDate: null, arenaCoinsClaimed: [], newbieGiftClaimed: false, giftcodeFullClaimed: false, giftcodeLuckyClaimed: false, giftcodeIceQueenClaimed: false, shopDate: null, shopBought: {}, loginClaimedInCycle: 0, loginLastClaimDate: null, sweepDate: null, sweepUsed: 0, forestDate: null, forestUsed: 0, forestCleared: 0, enhanceBottles: 0, battleSpeed: 1, teams: [], teamNames: [], activeTeam: 0, equipment: [], equipped: {} })
    }
    // Save v3 (đội 5 tem) -> v5: giữ nguyên, thêm mặc định cường hóa/tiến hóa/thủ lĩnh/đá + tem nguyên liệu.
    if (p.version === 3 && Array.isArray(p.team)) {
      return migrateV8({ ...fresh, coins: p.coins, gems: p.gems, collection: { ...fresh.collection, ...p.collection }, team: p.team, unlockedStage: p.unlockedStage, clearedStage: p.clearedStage, wins: p.wins, losses: p.losses, toast: p.toast })
    }
    // Chuyển save solo 1 tem (v2) sang đội 5 tem: giữ tem cũ làm tem đầu đội.
    if (p.version === 2 && p.fighter) {
      return migrateV8({ ...fresh, coins: p.coins, gems: p.gems, collection: { ...fresh.collection, ...p.collection }, team: [p.fighter, null, null, null, null], unlockedStage: p.unlockedStage, clearedStage: p.clearedStage, wins: p.wins, losses: p.losses, toast: p.toast })
    }
    return null
  } catch {
    return null
  }
}
export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    return normalizeSave(JSON.parse(raw))
  } catch {
    return null
  }
}
export function saveGame(s: GameState) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)) } catch { /* bỏ qua */ }
}

/** Số bản của từng tem+bậc đang bị giữ chỗ (3 đội lưu sẵn + đội thủ + thủ
 *  lĩnh) — cường hóa ăn tem (v97) không được ép số bản này. */
export function reservedStampCounts(state: GameState): Record<string, number> {
  const reserve: Record<string, number> = {}
  const countSlot = (s: TeamSlot | null) => { if (s) reserve[collKey(s.key, s.grade)] = (reserve[collKey(s.key, s.grade)] ?? 0) + 1 }
  ;(state.teams ?? []).forEach((t) => t.forEach(countSlot))
  ;(state.defenseTeam ?? []).forEach(countSlot)
  if (state.leader) countSlot(state.leader)
  return reserve
}

export interface MakeUnitOpts {
  /** Uid cố định thay cho uid ngẫu nhiên — bắt buộc ở trận trực tiếp để
   *  2 máy dựng cùng một bộ unit giống hệt nhau. */
  uid?: string
  enhanceLevel?: number
  evolved?: boolean
  /** Hệ của thủ lĩnh đội bạn: tem cùng hệ được buff. */
  leaderElement?: string | null
  isLeader?: boolean
  boss?: boolean
  /** Hệ số HP/Công địch đầu game (v44), nhân vào chỉ số cuối của unit địch. */
  hpMult?: number
  atkMult?: number
  /** Bonus trang bị đang gắn cho tem này (v41), cộng % vào chỉ số cuối. */
  equip?: EquipBonus
}

export function makeUnit(side: BattleUnit['side'], slot: TeamSlot, idx: number, opts: MakeUnitOpts = {}, defs: Record<string, import('./types').StampDef> = STAMP_MAP): BattleUnit {
  const def = defs[slot.key] ?? STAMP_MAP[slot.key]
  const m = gradeMult(slot.grade)
  // Tem tự tạo v38: chỉ số lưu đã gồm nội tại lớp (ngân sách điểm tính sau lớp).
  const c = def.isCustom ? { hp: 1, atk: 1, def: 1 } : classStatMult(def.role)
  const e = enhanceMult(opts.enhanceLevel ?? 0)
  const ev = opts.evolved ? 1.3 : 1
  // Boss v38: ×1,3 chỉ số (trước ×1,5 — boss thành tường riêng, audit §6.2).
  const boss = opts.boss ? 1.3 : 1
  // Buff thủ lĩnh: cùng hệ +10% Công/HP, bản thân thủ lĩnh +15% Công.
  const leaderAtk = opts.leaderElement ? (opts.isLeader ? 1.15 : def.element === opts.leaderElement ? 1.1 : 1) : 1
  const leaderHp = opts.leaderElement && def.element === opts.leaderElement ? 1.1 : 1
  // Đã tiến hóa: dùng kỹ năng mới + hình mới (emoji tiến hóa). Chưa có kỹ năng tiến hóa
  // riêng thì giữ kỹ năng cũ mạnh hơn 0.4 như trước.
  const evolvedSkillName = opts.evolved ? (def.evolvedSkillName ?? def.skillName) : def.skillName
  const evolvedSkillDesc = opts.evolved ? (def.evolvedSkillDesc ?? def.skillDesc) : def.skillDesc
  const evolvedSkillEffect = opts.evolved ? (def.evolvedSkillEffect ?? def.skillEffect) : def.skillEffect
  const baseMult = opts.evolved ? (def.evolvedSkillMult ?? def.skillMult + 0.4) : def.skillMult
  // Hồi sức: kỹ năng hồi máu mạnh hơn 25%.
  // v78: thẻ 2 chiêu thì chiêu 1 yếu đi (x0,72) vì tốn ít năng lượng hơn,
  // chiêu 2 giữ sức mạnh đầy theo hệ phụ.
  const weakened = def.skill2Name ? baseMult * 0.72 : baseMult
  const skillMult = evolvedSkillEffect === 'heal' && def.role === 'healer' ? weakened * 1.25 : weakened
  const skill2 = def.skill2Name && def.element2 && def.skill2Effect && def.skill2Mult
    ? {
        name: def.skill2Name, desc: def.skill2Desc ?? '', effect: def.skill2Effect,
        mult: def.skill2Mult + (opts.evolved ? 0.4 : 0),
        energyCost: def.energyCost ?? 3, element: def.element2,
        meta: skillMetaOf(def, 2),
      }
    : undefined
  // Trang bị v41: cộng % sau mọi hệ số khác (trần +12% Công/HP, +9,6% Thủ).
  const eq = opts.equip ?? { atkPct: 0, hpPct: 0, defPct: 0 }
  const maxHp = Math.round(def.hp * m * c.hp * e * ev * leaderHp * boss * (1 + eq.hpPct) * (opts.hpMult ?? 1))
  return {
    uid: opts.uid ?? `${side}-${idx}-${nid()}`,
    side, key: slot.key, grade: slot.grade,
    name: opts.evolved ? `${def.name} ✦` : def.name, element: def.element, role: def.role, emoji: def.emoji, gradient: def.gradient, art: def.art, artFallback: def.artFallback,
    rarity: def.rarity, skillName: evolvedSkillName, quote: quoteForStamp(def), quotes: quotePoolForStamp(def), skillDesc: evolvedSkillDesc, skillEffect: evolvedSkillEffect, skillMult,
    atkSpeed: atkSpeedOf(def), skillMeta: skillMetaOf(def, 1),
    skillEnergyCost: def.energyCost1 ?? def.energyCost ?? 3, skill2,
    evolvedEmoji: opts.evolved ? def.evolvedEmoji : undefined,
    enhanceLevel: opts.enhanceLevel ?? 0, evolved: !!opts.evolved, isLeader: !!opts.isLeader, isBoss: !!opts.boss,
    equipBonus: eq,
    maxHp, hp: maxHp,
    atk: Math.round(def.atk * m * c.atk * e * ev * leaderAtk * boss * (1 + eq.atkPct) * (opts.atkMult ?? 1)),
    def: Math.round(def.def * m * c.def * e * ev * boss * (1 + eq.defPct)), spd: def.spd,
    energy: 1, maxEnergy: def.energyCost ?? 3, shield: 0, stun: false, burn: 0, acted: false,
  }
}

/**
 * Thứ tự lượt (v100): Tốc cao đánh trước; Tốc bằng nhau thì tốc độ đánh
 * thường cao hơn đánh trước. Ở 5v5 tốc độ đánh quyết định nhịp đòn thường
 * theo thời gian thực (docs/5v5-design.md), chế độ tuần tự chỉ dùng làm
 * tiêu chí phụ để không phá cân bằng hiện tại.
 */
export function compareInitiative(a: BattleUnit, b: BattleUnit): number {
  return b.spd - a.spd || b.atkSpeed - a.atkSpeed
}

function dealDamage(units: BattleUnit[], targetUid: string, raw: number, mult: number, attacker: BattleUnit, attackElement?: Element): { units: BattleUnit[]; dealt: number } {
  const target = units.find((u) => u.uid === targetUid)
  if (!target || target.hp <= 0) return { units, dealt: 0 }
  const eff = elementMult(attackElement ?? attacker.element, target.element)
  // v38: Thủ trừ ×0,35 và sát thương không xuống dưới 15% sát thương gốc
  // (trước: −Thủ×0,4, sàn 1 — đòn của tem yếu vào boss Thủ cao chỉ còn 1).
  const rawDmg = raw * mult * eff
  let dmg = Math.max(1, Math.round(Math.max(rawDmg * 0.15, rawDmg - target.def * 0.35)))
  let shieldLeft = target.shield
  if (shieldLeft > 0) {
    const absorbed = Math.min(shieldLeft, dmg)
    shieldLeft -= absorbed
    dmg -= absorbed
  }
  const next = units.map((u) => u.uid === targetUid ? { ...u, shield: shieldLeft, hp: Math.max(0, u.hp - dmg) } : u)
  return { units: next, dealt: dmg }
}

export interface ActionResult { units: BattleUnit[]; events: BattleEvent[] }

/** Một lượt hành động: đánh thường (mult 1) hoặc kỹ năng (mult = skillMult).
 *  `roll` (v99): số rút tất định [0,1) từ rollForAction(seed, thứ tự nước)
 *  quyết định trượt/chí mạng; bỏ trống = đòn thường như trước v99. */
export function applyAction(units: BattleUnit[], actorUid: string, targetUid: string | null, useSkill: boolean, skillIndex: 1 | 2 = 1, roll?: number): ActionResult {
  const actor = units.find((u) => u.uid === actorUid)
  if (!actor || actor.hp <= 0) return { units, events: [] }
  const events: BattleEvent[] = []
  // Tung chiêu: reset năng lượng về 0 ngay (kể cả chiêu hồi máu/khiên, vốn
  // trả về sớm bên dưới). Đánh thường: năng lượng cộng sau khi gây sát
  // thương — +1 khi trúng, +2 nữa nếu hạ được địch (không tràn quá maxEnergy).
  const second = useSkill && skillIndex === 2 && actor.skill2 ? actor.skill2 : undefined
  const skillName = second ? second.name : actor.skillName
  const skillEffect = second ? second.effect : actor.skillEffect
  const skillMult = second ? second.mult : actor.skillMult
  const skillElement = second ? second.element : actor.element
  const skillCost = second ? second.energyCost : actor.skillEnergyCost
  // v78: tung chiêu trừ đúng chi phí chiêu đó, giữ phần năng lượng dư.
  let next = units.map((u) => u.uid === actorUid ? { ...u, acted: true, energy: useSkill ? Math.max(0, u.energy - skillCost) : u.energy } : u)
  const actorNow = next.find((u) => u.uid === actorUid)!
  const enemies = next.filter((u) => u.side !== actor.side && u.hp > 0)

  const push = (e: BattleEvent) => events.push(e)

  if (skillEffect === 'heal' && useSkill) {
    // Solo: chỉ hồi máu cho chính mình.
    const targets = [actorNow]
    targets.forEach((t) => {
      const amount = Math.round(actorNow.atk * skillMult * gradeMult(actorNow.grade) / gradeMult(actorNow.grade))
      const healed = Math.min(t.maxHp - t.hp, Math.round(actorNow.atk * skillMult))
      next = next.map((u) => u.uid === t.uid ? { ...u, hp: u.hp + healed } : u)
      push({ kind: 'heal', actorUid, targetUid: t.uid, amount: healed, text: `${actorNow.name} dùng ${skillName}: hồi ${healed} máu cho ${t.name}.`, element: skillElement })
      void amount
    })
    return { units: next, events }
  }
  if (skillEffect === 'shield' && useSkill) {
    const amount = Math.round(actorNow.atk * skillMult)
    next = next.map((u) => u.uid === actorUid ? { ...u, shield: u.shield + amount } : u)
    push({ kind: 'shield', actorUid, targetUid: actorUid, amount, text: `${actorNow.name} dùng ${skillName}: tạo khiên ${amount}.`, element: skillElement })
    return { units: next, events }
  }

  const target = enemies.find((u) => u.uid === targetUid) ?? enemies[0]
  if (!target) return { units: next, events }
  // v99: đánh thường có thể trượt hẳn; chí mạng nhân hệ số sát thương.
  // Chiêu thức không trượt, chí mạng tỉ lệ thấp hơn. Hồi máu/khiên đã
  // trả về sớm ở trên nên không chí mạng.
  const miss = !useSkill && roll !== undefined && roll < MISS_CHANCE
  if (miss) {
    push({
      kind: 'attack', actorUid, targetUid: target.uid, amount: 0, miss: true,
      text: `${actorNow.name} tấn công ${target.name} nhưng đánh trượt!`,
      element: actorNow.element,
    })
    return { units: next, events }
  }
  const crit = roll !== undefined && (useSkill
    ? roll < SKILL_CRIT_CHANCE
    : roll >= MISS_CHANCE && roll < MISS_CHANCE + CRIT_CHANCE)
  const critMult = crit ? (useSkill ? SKILL_CRIT_MULT : CRIT_MULT) : 1
  const mult = (useSkill ? skillMult : 1) * critMult
  const { units: after, dealt } = dealDamage(next, target.uid, actorNow.atk, mult, actorNow, useSkill ? skillElement : undefined)
  next = after
  push({
    kind: useSkill ? 'skill' : 'attack', actorUid, targetUid: target.uid, amount: dealt, crit: crit || undefined,
    text: useSkill
      ? `${actorNow.name} tung ${skillName}: gây ${dealt} sát thương lên ${target.name}!${crit ? ' Chí mạng!' : ''}`
      : `${actorNow.name} tấn công ${target.name}: ${dealt} sát thương.${crit ? ' Chí mạng!' : ''}`,
    element: useSkill ? skillElement : actorNow.element,
  })
  const targetNow = next.find((u) => u.uid === target.uid)
  if (targetNow && targetNow.hp <= 0) {
    push({ kind: 'ko', actorUid, targetUid: target.uid, amount: 0, text: `${target.name} đã gục!`, element: actorNow.element })
  }
  // Đánh thường: +1 năng lượng khi trúng, +2 nữa nếu hạ được địch (chỉ đòn
  // thường mới có thưởng hạ địch; tung chiêu xong luôn về 0). Không tràn
  // quá chi phí chiêu của chính tem đó.
  if (!useSkill && dealt > 0) {
    const gain = ENERGY_PER_ATTACK + (targetNow && targetNow.hp <= 0 ? ENERGY_PER_KO : 0)
    next = next.map((u) => u.uid === actorUid ? { ...u, energy: Math.min(u.maxEnergy, u.energy + gain) } : u)
  }
  if (useSkill) {
    if (skillEffect === 'stun' && targetNow && targetNow.hp > 0) {
      next = next.map((u) => u.uid === target.uid ? { ...u, stun: true } : u)
      push({ kind: 'stun', actorUid, targetUid: target.uid, amount: 0, text: `${target.name} bị choáng 1 lượt!`, element: actorNow.element })
    }
    if (skillEffect === 'burn' && targetNow && targetNow.hp > 0) {
      const burnTurns = actorNow.evolved ? 3 : 2
      next = next.map((u) => u.uid === target.uid ? { ...u, burn: burnTurns } : u)
      push({ kind: 'burn', actorUid, targetUid: target.uid, amount: 0, text: `${target.name} bị đốt ${burnTurns} lượt!`, element: actorNow.element })
    }
    if (skillEffect === 'drain' && targetNow) {
      const healed = Math.round(dealt * (actorNow.evolved ? 0.7 : 0.5))
      next = next.map((u) => u.uid === actorUid ? { ...u, hp: Math.min(u.maxHp, u.hp + healed) } : u)
      push({ kind: 'heal', actorUid, targetUid: actorUid, amount: healed, text: `${actorNow.name} hút ${healed} máu.`, element: actorNow.element })
    }
  }
  return { units: next, events }
}

/** Đầu lượt: đốt gây sát thương, choáng thì bỏ lượt. Trả về units + log + có bị choáng không. */
export function startTurn(units: BattleUnit[], uid: string): { units: BattleUnit[]; stunned: boolean; events: BattleEvent[] } {
  const u = units.find((x) => x.uid === uid)
  if (!u) return { units, stunned: false, events: [] }
  let next = units
  const events: BattleEvent[] = []
  if (u.burn > 0 && u.hp > 0) {
    const dmg = Math.round(u.maxHp * 0.05) // v38: đốt 5% máu tối đa/lượt (trước 8%)
    next = next.map((x) => x.uid === uid ? { ...x, hp: Math.max(0, x.hp - dmg), burn: x.burn - 1 } : x)
    events.push({ kind: 'burn', actorUid: uid, targetUid: uid, amount: dmg, text: `${u.name} chịu ${dmg} sát thương đốt.`, element: u.element })
  }
  const now = next.find((x) => x.uid === uid)!
  if (now.stun) {
    next = next.map((x) => x.uid === uid ? { ...x, stun: false, acted: true } : x)
    events.push({ kind: 'stun', actorUid: uid, targetUid: uid, amount: 0, text: `${now.name} đang choáng, mất lượt!`, element: now.element })
    return { units: next, stunned: true, events }
  }
  return { units: next, stunned: false, events }
}

export function battleWinner(units: BattleUnit[]): 'player' | 'enemy' | null {
  if (!units.some((u) => u.side === 'enemy' && u.hp > 0)) return 'player'
  if (!units.some((u) => u.side === 'player' && u.hp > 0)) return 'enemy'
  return null
}

/** AI địch: ưu tiên dùng kỹ năng khi đủ năng lượng (đủ = bằng đúng chi phí
 *  chiêu của chính tem đó), chỉ đánh được nhân vật đang ra trận (tem còn sống đầu tiên).
 *  Chiêu khiên chỉ dùng khi chưa có khiên. */
export function aiChoose(units: BattleUnit[], actorUid: string): { targetUid: string; useSkill: boolean; skillIndex: 1 | 2 } {
  const actor = units.find((u) => u.uid === actorUid)!
  const target = units.find((u) => u.side !== actor.side && u.hp > 0)!
  const canCast = (effect: string) => effect !== 'shield' || actor.shield === 0
  // v78: đủ năng lượng chiêu 2 thì tung chiêu 2 (mạnh hơn); mới đủ chiêu 1
  // thì chỉ tung sớm khi hạ được địch / cần hồi-khiên gấp, còn lại tích tiếp.
  if (actor.skill2 && actor.energy >= actor.skill2.energyCost && canCast(actor.skill2.effect)) {
    return { targetUid: target.uid, useSkill: true, skillIndex: 2 }
  }
  if (actor.energy >= actor.skillEnergyCost && canCast(actor.skillEffect)) {
    const est = actor.atk * actor.skillMult
    const urgent = actor.skillEffect === 'heal' || actor.skillEffect === 'shield'
      ? actor.hp < actor.maxHp * 0.45
      : target.hp <= est || !actor.skill2
    if (urgent) return { targetUid: target.uid, useSkill: true, skillIndex: 1 }
  }
  return { targetUid: target.uid, useSkill: false, skillIndex: 1 }
}

/**
 * Đổi tem thuần túy (dùng chung cho trận máy và trận trực tiếp): đưa tem dự bị
 * lên đầu đội, tốn luôn lượt này. Trả về units mới, hoặc units cũ khi không đổi được.
 */
export function applySwapUnits(units: BattleUnit[], side: BattleUnit['side'], targetUid: string): BattleUnit[] {
  const members = units.filter((u) => u.side === side)
  const chosen = members.find((u) => u.uid === targetUid)
  const current = activeUnit(units, side)
  if (!chosen || chosen.hp <= 0 || !current || chosen.uid === current.uid) return units
  const rest = members.filter((u) => u.uid !== targetUid)
  const reordered = [chosen, ...rest].map((u) => u.uid === targetUid ? { ...u, acted: true } : u)
  // Trả về mảng đã xếp lại thật: tem được chọn lên đầu đội đó (giữ nguyên vị
  // trí của phía còn lại). Bản cũ dùng units.map theo thứ tự gốc nên thứ tự
  // không đổi, activeUnit (lấy tem sống đầu tiên) vẫn trỏ tem cũ.
  const out = [...units]
  let j = 0
  for (let i = 0; i < out.length; i++) {
    if (out[i].side === side) out[i] = reordered[j++]
  }
  return out
}

/* ---------- Kỹ năng thủ lĩnh (v41): 1 lần/trận, không tốn lượt ----------
 * Hiệu ứng theo hệ thủ lĩnh (LEADER_SKILLS ở data/stamps.ts), sức mạnh tính
 * theo Công của thủ lĩnh lúc vào trận. Dùng chung cho trận màn/đấu trường/
 * live và replay phía máy chủ — log nước đi ghi { kind: 'leader', side }. */
export interface LeaderSkillInfo { element: Element; atk: number; name: string; quote: string; quotes: string[]; rarity: Rarity }

/**
 * Thông tin kỹ năng thủ lĩnh của 1 đội: lấy thủ lĩnh đã đặt, chưa đặt thì lấy
 * tem đầu đội. Công tính như unit thật (bậc/lớp/cường hóa/tiến hóa/trang bị
 * + buff thủ lĩnh +15% nếu là thủ lĩnh được đặt).
 */
export function leaderSkillInfo(
  team: (TeamSlot | null)[],
  leader: TeamSlot | null,
  enhance: Record<string, number>,
  evolved: Record<string, boolean>,
  equipOf: (key: string) => EquipBonus,
  defs: Record<string, StampDef> = STAMP_MAP,
): LeaderSkillInfo | null {
  const slot = leader ?? team.find((s): s is TeamSlot => !!s) ?? null
  if (!slot || !defs[slot.key]) return null
  const def = defs[slot.key]
  const unit = makeUnit('player', slot, 0, {
    enhanceLevel: enhance[collKey(slot.key, slot.grade)] ?? 0,
    evolved: !!evolved[collKey(slot.key, slot.grade)],
    leaderElement: def.element,
    isLeader: !!leader,
    equip: equipOf(slot.key),
  }, defs)
  return { element: def.element, atk: unit.atk, name: def.name, quote: unit.quote, quotes: unit.quotes, rarity: def.rarity }
}

/** Áp kỹ năng thủ lĩnh của 1 bên. Không tốn lượt, không đổi năng lượng. */
export function applyLeaderSkill(units: BattleUnit[], side: BattleUnit['side'], info: LeaderSkillInfo): ActionResult {
  const skill = LEADER_SKILLS[info.element]
  const events: BattleEvent[] = []
  const mine = units.filter((u) => u.side === side && u.hp > 0)
  const foe = activeUnit(units, side === 'player' ? 'enemy' : 'player')
  const myActive = activeUnit(units, side)
  if (!myActive || !foe) return { units, events }
  let next = units
  if (info.element === 'water') {
    // Hồi tem đang đánh 2.0x, dự bị còn sống 0.5x Công thủ lĩnh.
    for (const t of mine) {
      const amount = Math.round(info.atk * (t.uid === myActive.uid ? skill.mult : 0.5))
      const healed = Math.min(t.maxHp - t.hp, amount)
      if (healed <= 0) continue
      next = next.map((u) => u.uid === t.uid ? { ...u, hp: u.hp + healed } : u)
      events.push({ kind: 'heal', actorUid: myActive.uid, targetUid: t.uid, amount: healed, text: `👑 ${info.name} dùng ${skill.name}: hồi ${healed} máu cho ${t.name}.`, element: info.element })
    }
    if (events.length === 0) {
      events.push({ kind: 'info', actorUid: myActive.uid, targetUid: myActive.uid, amount: 0, text: `👑 ${info.name} dùng ${skill.name} nhưng đội đã đầy máu.`, element: info.element })
    }
    return { units: next, events }
  }
  // Lửa/Sét: sát thương lên tem địch đang đánh (qua Thủ/khiên như chiêu thường).
  const pseudo = { ...myActive, element: info.element, name: info.name }
  const { units: after, dealt } = dealDamage(next, foe.uid, info.atk, skill.mult, pseudo)
  next = after
  events.push({ kind: 'skill', actorUid: myActive.uid, targetUid: foe.uid, amount: dealt, text: `👑 ${info.name} dùng ${skill.name}: gây ${dealt} sát thương lên ${foe.name}!`, element: info.element })
  const foeNow = next.find((u) => u.uid === foe.uid)
  if (foeNow && foeNow.hp <= 0) {
    events.push({ kind: 'ko', actorUid: myActive.uid, targetUid: foe.uid, amount: 0, text: `${foe.name} đã gục!`, element: info.element })
  } else if (foeNow && info.element === 'fire') {
    next = next.map((u) => u.uid === foe.uid ? { ...u, burn: 2 } : u)
    events.push({ kind: 'burn', actorUid: myActive.uid, targetUid: foe.uid, amount: 0, text: `${foe.name} bị đốt 2 lượt!`, element: info.element })
  } else if (foeNow && info.element === 'lightning') {
    next = next.map((u) => u.uid === foe.uid ? { ...u, stun: true } : u)
    events.push({ kind: 'stun', actorUid: myActive.uid, targetUid: foe.uid, amount: 0, text: `${foe.name} bị choáng 1 lượt!`, element: info.element })
  }
  return { units: next, events }
}

/**
 * AI có nên dùng kỹ năng thủ lĩnh ngay đầu lượt này không (luật xác định,
 * dùng chung client + replay máy chủ + chế độ tự động):
 * Nước: tem đang đánh còn <55% máu. Lửa: địch <50% máu hoặc mình <35%.
 * Sét: địch <55% máu hoặc địch đầy năng lượng sắp tung chiêu (choáng chặn).
 */
export function aiShouldUseLeaderSkill(units: BattleUnit[], side: BattleUnit['side'], element: Element): boolean {
  const mine = activeUnit(units, side)
  const foe = activeUnit(units, side === 'player' ? 'enemy' : 'player')
  if (!mine || !foe) return false
  if (element === 'water') return mine.hp < mine.maxHp * 0.55
  if (element === 'fire') return foe.hp < foe.maxHp * 0.5 || mine.hp < mine.maxHp * 0.35
  return foe.hp < foe.maxHp * 0.55 || foe.energy >= foe.maxEnergy
}
