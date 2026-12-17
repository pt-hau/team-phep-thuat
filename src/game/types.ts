export type Element = 'water' | 'fire' | 'lightning'
export type Rarity = 'white' | 'green' | 'blue' | 'purple' | 'orange'
/** 6 lớp tem như game gốc: Người – Tanker – Quỷ – Thần – Hồi sức – Nguyên liệu. */
export type Role = 'human' | 'tanker' | 'demon' | 'god' | 'healer' | 'material'
export type SkillEffect = 'damage' | 'heal' | 'shield' | 'stun' | 'burn' | 'drain'
export type Grade = 1 | 2 | 3

export interface StampDef {
  key: string
  name: string
  element: Element
  role: Role
  rarity: Rarity
  /** Art mẫu tự tạo: emoji + gradient. Sau này thay bằng ảnh trong trường `art` này. */
  emoji: string
  gradient: string
  /** Đường dẫn ảnh mẫu trong `public/placeholders/`. Không có thì dùng emoji. */
  art?: string
  /** Ảnh riêng theo bậc độ hiếm (v97): khai báo ở đây nếu muốn đường dẫn
   *  khác quy ước `placeholders/<key>-<bậc>.jpg` (vd hoa-long-ssr.jpg).
   *  Chưa có file thì UI tự dùng ảnh hiện tại (`artFallback`), không vỡ hình. */
  artByRarity?: Partial<Record<Rarity, string>>
  /** Ảnh dự phòng khi ảnh bậc tiến hóa chưa có file (effectiveDef gán). */
  artFallback?: string
  hp: number
  atk: number
  def: number
  spd: number
  skillName: string
  /** Câu nói độc quyền hiện trên banner khi tung chiêu (v43). Tem tự tạo
   *  thiếu trường này thì dùng câu mặc định theo hệ. */
  quote?: string
  skillDesc: string
  skillEffect: SkillEffect
  /** Hệ số sát thương / hồi máu của kỹ năng so với ATK. */
  skillMult: number
  /** Chi phí năng lượng để tung chiêu (năng lượng tối đa của tem = đúng
   *  số này). Quy tắc gán (xem bảng STAMPS): trắng 2 · xanh lá 3 ·
   *  xanh dương 3–4 · tím 4–5 · cam 5 — kỹ năng càng mạnh (hệ số cao,
   *  choáng/đốt/hút máu) càng tốn nhiều. Thiếu thì mặc định 3 (tem tự tạo). */
  energyCost?: number
  /** v78 — thẻ SSR/UR: hệ phụ + chiêu 2 theo hệ phụ. Chiêu 1 (hệ chính)
   *  tốn `energyCost1` (ít hơn, hệ số đã giảm trong skillMult khi makeUnit),
   *  chiêu 2 tốn `energyCost` đầy như cũ. Khắc hệ khi bị đánh: hệ chính. */
  element2?: Element
  energyCost1?: number
  skill2Name?: string
  skill2Desc?: string
  skill2Effect?: SkillEffect
  skill2Mult?: number
  /** Dạng tiến hóa: kỹ năng mới + emoji mới (đổi hình). Chỉ dùng khi đã tiến hóa. */
  evolvedSkillName?: string
  evolvedSkillDesc?: string
  evolvedSkillEffect?: SkillEffect
  evolvedSkillMult?: number
  evolvedEmoji?: string
  /** Tem tự tạo (v38): hp/atk/def đã là chỉ số sau nội tại lớp theo ngân sách
   *  điểm, makeUnit không nhân nội tại lớp lần nữa. Ảnh upload nằm ở `art`
   *  dạng data URL đã nén. */
  isCustom?: boolean
}

export type Collection = Record<string, number>
export const collKey = (key: string, grade: Grade) => `${key}|${grade}`

export interface TeamSlot {
  key: string
  grade: Grade
}

/* ---------- Trang bị (v41) ---------- */
/** 2 ô trang bị cho mỗi tem: Vũ khí tăng Công, Giáp tăng HP/Thủ. */
export type EquipSlot = 'weapon' | 'armor'
/** Bậc trang bị: thường / hiếm / sử thi. */
export type EquipRarity = 'common' | 'rare' | 'epic'
export interface EquipItem {
  id: string
  slot: EquipSlot
  rarity: EquipRarity
  /** Cấp cường hóa trang bị 0..5. */
  level: number
}
/** Trang bị đang gắn cho 1 tem (theo key tem, gồm tem tự tạo): id món trong kho. */
export interface EquippedPair { weapon?: string; armor?: string }
/** Bonus trang bị dạng tỉ lệ (0,12 = +12%) cộng vào chỉ số khi vào trận. */
export interface EquipBonus { atkPct: number; hpPct: number; defPct: number }

/** Đá nguyên liệu cường hóa / tiến hóa, theo hệ + đá hỗn mang. */
export interface Materials { water: number; fire: number; lightning: number; chaos: number }

export type BuildingKey = 'tower' | 'mine' | 'camp'
export interface BuildingState { level: number; lastCollected: number }
export interface CampState { tower: BuildingState; mine: BuildingState; camp: BuildingState }

export interface GameState {
  version: number
  coins: number
  gems: number
  collection: Collection
  /** Đội 5 tem đang dùng (đội đang chọn trong `teams`), đánh tuần tự: hết máu
   *  thì tem tiếp theo trong đội ra trận. Giữ trường này làm bản sao của đội
   *  đang chọn để mọi code cũ (trận, verify đối chiếu save) không phải đổi. */
  team: (TeamSlot | null)[]
  /** 3 đội hình lưu sẵn (v41): chuyển đổi ở trang Ghép đội, đội đang chọn
   *  (`activeTeam`) dùng khi vào trận màn/đấu trường/live. Đội thủ riêng. */
  teams: (TeamSlot | null)[][]
  teamNames: string[]
  activeTeam: number
  /** Kho trang bị (v41) và trang bị đang gắn theo key tem. */
  equipment: EquipItem[]
  equipped: Record<string, EquippedPair>
  /** Tem thủ lĩnh: buff cả đội cùng hệ trong trận. */
  leader: TeamSlot | null
  /** Cấp cường hóa theo từng tem+bậc: collKey -> 0..10. */
  enhance: Record<string, number>
  /** Điểm kinh nghiệm cường hóa đang tích dở (v97, cường hóa ăn tem):
   *  collKey -> điểm đã tích cho cấp tiếp theo. Save cũ thiếu = {}. */
  enhanceXp: Record<string, number>
  /** Bậc độ hiếm đã tiến hóa lên (v97): key tem -> bậc hiện tại (chỉ ghi khi
   *  cao hơn bậc gốc của tem). Áp cho mọi bản/bậc sao của tem đó. Save cũ
   *  thiếu = {} (mọi tem ở bậc gốc). */
  rarityUp: Record<string, Rarity>
  /** Đã tiến hóa theo từng tem+bậc: collKey -> true. */
  evolved: Record<string, boolean>
  materials: Materials
  /** Quân trại: 3 công trình tích tài nguyên theo thời gian. */
  camp: CampState
  /** Điểm danh vọng đấu trường giả lập. Đủ 100 mở Tử Thần Trận (màn 8). */
  honour: number
  /** Các mốc danh vọng đã nhận thưởng. */
  honourRewards: number[]
  /** Bộ tem Thủ: đội phòng thủ cho đấu trường (người khác đánh vào). */
  defenseTeam: (TeamSlot | null)[]
  /** Ngày đã nhận rương hằng ngày. */
  dailyChestDate: string | null
  /** Số gói tem đã mở liên tiếp không ra tem Tím/Cam (bảo hiểm pity). */
  pity: number
  packsOpened: number
  /** Tem do người chơi tự tạo. */
  customStamps: StampDef[]
  muted: boolean
  /** Ngày (YYYY-MM-DD) đã nhận thưởng sự kiện Chinh Phạt Siêu Siêu Hiếm, 1 lần/ngày. */
  eventClearedDate: string | null
  /** Tuần hiện tại của nhiệm vụ tuần: ngày thứ Hai (YYYY-MM-DD) đầu tuần. */
  weeklyId: string | null
  /** Tiến trình nhiệm vụ tuần: id nhiệm vụ -> số lần đã làm trong tuần. */
  weeklyProgress: Record<string, number>
  /** Id nhiệm vụ tuần đã nhận thưởng trong tuần này. */
  weeklyClaimed: string[]
  /** Id thành tích đã nhận thưởng. */
  achievementClaimed: string[]
  /** Ngày (YYYY-MM-DD) của danh sách đối thủ đấu trường đã nhận xu hôm nay (v38:
   *  mỗi đối thủ giả lập chỉ nhận xu 1 lần/ngày, danh vọng vẫn tính khi thắng). */
  arenaCoinsDate: string | null
  arenaCoinsClaimed: string[]
  /** Đã nhận quà tân thủ chưa (v39): gói thẻ mở 1 lần duy nhất, ra ngẫu nhiên
   *  1 tem SR hoặc SSR (50/50). Save cũ thiếu trường này mặc định CHƯA nhận
   *  để người chơi hiện tại cũng thấy quà 1 lần. */
  newbieGiftClaimed: boolean
  /** Đã nhận giftcode đủ bộ tem chưa (v57): mã nhập trong modal tài khoản,
   *  nhận đủ 19 tem chiến đấu ×3 bản bậc 1 + 4 tem Nguyên liệu ×5. Cờ trong
   *  save (đồng bộ đám mây theo save) nên mỗi save chỉ nhận 1 lần. Save cũ
   *  thiếu trường này mặc định CHƯA nhận. */
  giftcodeFullClaimed: boolean
  /** Đã nhận giftcode may mắn chưa (v71): mã TemMayMan2026 tặng ngẫu nhiên
   *  1 tem N + 1 R + 1 SR + 1 SSR, mỗi save 1 lần. Save cũ mặc định chưa nhận. */
  giftcodeLuckyClaimed: boolean
  /** Cửa hàng ngọc (v40): ngày (YYYY-MM-DD) của lượt mua đang tính giới hạn/ngày
   *  và số lần đã mua từng món trong ngày đó (id món -> số lần). Sang ngày mới
   *  tự reset khi mua/xem. */
  shopDate: string | null
  shopBought: Record<string, number>
  /** Điểm danh 7 ngày (v40, chỉ tài khoản đăng nhập): số ngày đã nhận trong
   *  chu kỳ hiện tại (0..7) và ngày nhận gần nhất. Bỏ ngày thì chu kỳ đứng yên
   *  chờ nhận tiếp, không reset mất tiến trình; nhận đủ 7 ngày thì ngày hôm
   *  sau bắt đầu chu kỳ mới. */
  loginClaimedInCycle: number
  loginLastClaimDate: string | null
  /** Quét nhanh màn đã qua (v40): ngày đang tính lượt quét và số lượt đã dùng
   *  trong ngày (giới hạn SWEEP_DAILY_LIMIT lượt/ngày). */
  sweepDate: string | null
  sweepUsed: number
  /** Tốc độ trận (v40): 1 = thường, 2 = nhanh gấp đôi (animation + nhịp đánh).
   *  Chỉ đổi nhịp hiển thị, không đổi luật/kết quả trận. */
  battleSpeed: 1 | 2
  unlockedStage: number
  clearedStage: number
  wins: number
  losses: number
  toast: string
  /** Số thứ tự toast (v63): tăng mỗi lần phát thông báo mới để UI tự ẩn
   *  sau 3,5s và hiện lại kể cả khi nội dung trùng toast trước. */
  toastSeq?: number
}

/** Nhân vật đang đánh của một bên: tem còn sống đầu tiên trong danh sách. */
export function activeUnit(units: BattleUnit[], side: BattleUnit['side']): BattleUnit | undefined {
  return units.find((u) => u.side === side && u.hp > 0)
}

/* ---------- Battle ---------- */

export interface SecondSkill {
  name: string
  desc: string
  effect: SkillEffect
  mult: number
  energyCost: number
  element: Element
}

export interface BattleUnit {
  uid: string
  side: 'player' | 'enemy'
  key: string
  grade: Grade
  name: string
  element: Element
  role: Role
  emoji: string
  gradient: string
  art?: string
  /** Ảnh dự phòng khi ảnh bậc tiến hóa chưa có file (v97). */
  artFallback?: string
  rarity: Rarity
  skillName: string
  /** Câu nói đầu kho của tem (v43), dùng làm câu cố định dự phòng. */
  quote: string
  /** Kho câu của nhân vật (v45): mỗi lần tung chiêu bốc ngẫu nhiên 1 câu để
   *  hiện banner. Chỉ hiển thị phía client, không vào log nước đi/verify. */
  quotes: string[]
  skillDesc: string
  skillEffect: SkillEffect
  skillMult: number
  /** Chi phí năng lượng chiêu 1 (v78; thẻ 1 chiêu = maxEnergy). */
  skillEnergyCost: number
  /** Chiêu 2 theo hệ phụ (v78, chỉ SSR/UR). */
  skill2?: SecondSkill
  evolvedEmoji?: string
  enhanceLevel: number
  evolved: boolean
  /** Bonus trang bị đã cộng vào chỉ số của unit này (v41, để hiển thị/kiểm chứng). */
  equipBonus: EquipBonus
  isLeader: boolean
  isBoss: boolean
  maxHp: number
  hp: number
  atk: number
  def: number
  spd: number
  /** Năng lượng hiện tại (bắt đầu trận = 1). Tích bằng đánh thường trúng
   *  (+ENERGY_PER_ATTACK) và hạ địch bằng đòn thường (+ENERGY_PER_KO),
   *  tung chiêu xong reset về 0. */
  energy: number
  /** Năng lượng tối đa = chi phí chiêu của tem (def.energyCost, mặc định 3). */
  maxEnergy: number
  shield: number
  stun: boolean
  burn: number
  acted: boolean
}

export interface BattleEvent {
  kind: 'attack' | 'skill' | 'heal' | 'shield' | 'stun' | 'burn' | 'ko' | 'info'
  actorUid: string
  targetUid: string | null
  amount: number
  text: string
  element: Element
}
