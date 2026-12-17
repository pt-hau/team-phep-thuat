import { useCallback, useEffect, useRef, useState } from 'react'
import { ONLINE_WIN_HONOUR } from '../lib/online'
import { ACHIEVEMENTS, BUILDING_MAP, CUSTOM_BUDGET, CUSTOM_MAX, CUSTOM_SPD_MIN, ENHANCE_MAX, EQUIP_ENHANCE_MAX, EQUIP_INVENTORY_MAX, EQUIP_RARITY_LABEL, EQUIP_SLOT_LABEL, EVOLVE_MAT_CHAOS, EVOLVE_MAT_SAME, EVOLVE_MIN_ENHANCE, ENHANCE_BOTTLE_POINTS, FEED_COINS_PER_STAMP, FOREST_DAILY_LIMIT, FOREST_FLOORS, HONOUR_MILESTONES, LOGIN_REWARDS, MATERIAL_STAMP_MAP, MATERIAL_STAMPS, MAX_STAGE_ID, NEXT_RARITY, PACK_COST, PITY_THRESHOLD, RANK_LABEL, RARITY_EVOLVE_COST, SACRIFICE_COINS, SHOP_ITEM_MAP, STAMP_MAP, STAMPS, STAGES, WEEKLY_MISSIONS, bossEquipWeights, buildingPending, buildingRate, buildingUpgradeCost, customPoints, customSkillCap, customSkillDesc, DEFAULT_ELEMENT_QUOTES, defaultAtkSpeed, defaultSkillMeta, effectiveDef, enhanceCost, enhanceXpNeeded, equipEnhanceCost, equipName, equipSellCoins, evolveCost, feedMaterialPoints, feedPoints, loginRewardState, materialFor, matKey, rollEquip, rollNewbieGift, rollPackItem, rollRareStamp, shopBoughtToday, stampMapWith, sweepCoins, sweepsLeftToday } from '../data/stamps'
import { achievementDone, createGame, loadGame, normalizeSave, reservedStampCounts, saveGame, todayKey, weekKey } from './engine'
import type { BuildingKey, Element, EquipItem, EquipRarity, EquipSlot, GameState, Grade, Rarity, Role, SkillEffect, StampDef, TeamSlot } from './types'
import { collKey } from './types'

export function useGame() {
  const [state, setStateRaw] = useState<GameState>(() => loadGame() ?? createGame())
  /** v63: bọc setState để tự tăng toastSeq khi nội dung toast đổi — UI
   *  dựa vào đó hiện toast rồi tự ẩn sau 3,5s. Chỗ nào phát toast trùng
   *  nguyên văn lần trước (mở gói, mua hàng...) tự cộng toastSeq sẵn,
   *  wrapper thấy đã tăng thì không cộng thêm. */
  const setState = useCallback((updater: GameState | ((prev: GameState) => GameState)) => {
    setStateRaw((prev) => {
      const next = typeof updater === 'function' ? (updater as (p: GameState) => GameState)(prev) : updater
      if (!next || next === prev) return prev
      if (next.toast !== prev.toast && (next.toastSeq ?? 0) === (prev.toastSeq ?? 0)) {
        return { ...next, toastSeq: (prev.toastSeq ?? 0) + 1 }
      }
      return next
    })
  }, [])
  useEffect(() => { saveGame(state) }, [state])
  /** Bản sao state mới nhất cho các action cần đọc cờ đồng bộ (quà tân thủ). */
  const stateRef = useRef(state)
  useEffect(() => { stateRef.current = state }, [state])

  /** Tra cứu tem, gồm cả tem tự tạo lưu trong save. */
  const lookupDef = useCallback((p: GameState, key: string): StampDef => p.customStamps.find((c) => c.key === key) ?? STAMP_MAP[key], [])

  /** Cộng tiến trình nhiệm vụ tuần; sang tuần mới (thứ Hai) thì reset tiến trình + đã nhận. */
  const bumpWeekly = (p: GameState, id: string, n = 1): GameState => {
    const wk = weekKey()
    const base = p.weeklyId === wk ? p : { ...p, weeklyId: wk, weeklyProgress: {}, weeklyClaimed: [] }
    return { ...base, weeklyProgress: { ...base.weeklyProgress, [id]: (base.weeklyProgress[id] ?? 0) + n } }
  }

  // Mở game sang tuần mới thì reset nhiệm vụ tuần ngay (không cần đợi làm gì đó).
  useEffect(() => {
    setState((prev) => (prev.weeklyId === weekKey() ? prev : { ...prev, weeklyId: weekKey(), weeklyProgress: {}, weeklyClaimed: [] }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const update = useCallback((fn: (p: GameState) => GameState | null, toast?: string) => {
    setState((prev) => {
      const next = fn(prev)
      if (!next) return prev
      return toast ? { ...next, toast, toastSeq: (prev.toastSeq ?? 0) + 1 } : next
    })
  }, [])

  /** Chỉ hiện thông báo, không đổi state — dùng khi kết quả bị máy chủ từ chối. */
  const notify = useCallback((msg: string) => update((p) => p, msg), [update])
  /** Toast kết quả cụ thể (v104): mọi thao tác cập nhật đều báo rõ tên/số
   *  nhận được; toastSeq tăng để toast trùng nội dung vẫn hiện lại. */
  const toastOf = (p: GameState, msg: string) => ({ toast: msg, toastSeq: (p.toastSeq ?? 0) + 1 })

  /**
   * Thay toàn bộ state bằng save tải từ đám mây (v48: mặc định IM LẶNG —
   * trước đây mỗi lần khôi phục phiên/đăng nhập đều ghi toast "Đã tải dữ
   * liệu từ đám mây!" và thanh toast không tự tắt nên hiện hoài). Chỉ khi
   * App truyền `toast` (dữ liệu mây ghi đè thay đổi đáng kể, 1 lần/phiên)
   * mới báo; còn lại giữ nguyên toast hiện tại của máy này.
   */
  const replaceState = useCallback((next: GameState, toast?: string) => {
    const norm = normalizeSave(next)
    if (!norm) return
    setState((prev) => ({
      ...norm,
      toast: toast ?? (prev.toast.startsWith('Đã tải dữ liệu từ đám mây')
        ? 'Chào pháp sư! 👋'
        : prev.toast),
      // Đồng bộ mây im lặng không phát lại toast cũ; chỉ báo khi có toast mới.
      toastSeq: toast ? (prev.toastSeq ?? 0) + 1 : (prev.toastSeq ?? 0),
    }))
  }, [])

  const merge = useCallback((key: string, grade: Grade) => {
    if (grade >= 3) return
    update((p) => {
      const k = collKey(key, grade)
      if ((p.collection[k] ?? 0) < 3) return null
      const nextGrade = (grade + 1) as Grade
      return bumpWeekly({
        ...p,
        ...toastOf(p, `Ghép thành công! 3 ${lookupDef(p, key).name} bậc ${grade} → 1 tem bậc ${grade + 1} ${'★'.repeat(grade + 1)}.`),
        collection: {
          ...p.collection,
          [k]: p.collection[k] - 3,
          [collKey(key, nextGrade)]: (p.collection[collKey(key, nextGrade)] ?? 0) + 1,
        },
      }, 'w-merge')
    })
  }, [update])

  const setTeamSlot = useCallback((index: number, slot: TeamSlot | null) => {
    update((p) => {
      const team = [...p.team] as (TeamSlot | null)[]
      while (team.length < 5) team.push(null)
      team[index] = slot
      const nextTeam = team.slice(0, 5)
      // v41: đội đang sửa là đội đang chọn — đồng bộ vào teams[activeTeam].
      const teams = p.teams.map((t, i) => (i === p.activeTeam ? nextTeam : t))
      return { ...p, team: nextTeam, teams }
    })
  }, [update])

  /** Chuyển đội hình đang dùng (v41): đội được chọn dùng khi vào trận. */
  const switchTeam = useCallback((index: number) => {
    update((p) => {
      const i = Math.min(2, Math.max(0, index))
      if (i === p.activeTeam) return null
      return { ...p, activeTeam: i, team: p.teams[i], ...toastOf(p, `Đã chuyển sang ${p.teamNames[i]}.`) }
    })
  }, [update])

  /** Đặt tên đội hình (v41), tối đa 16 ký tự, trống thì về tên mặc định. */
  const renameTeam = useCallback((index: number, name: string) => {
    update((p) => {
      const i = Math.min(2, Math.max(0, index))
      const clean = name.trim().slice(0, 16) || `Đội ${i + 1}`
      if (p.teamNames[i] === clean) return null
      return { ...p, teamNames: p.teamNames.map((n, j) => (j === i ? clean : n)), ...toastOf(p, `Đã đổi tên đội thành "${clean}".`) }
    })
  }, [update])

  /* ---------- Trang bị (v41) ---------- */
  let equipSeq = 0
  /** Thêm 1 món trang bị vào kho; kho đầy thì quy đổi thành xu. Trả về state mới + mô tả món. */
  const grantEquip = (p: GameState, rolled: { slot: EquipSlot; rarity: EquipRarity }): { next: GameState; label: string } => {
    const label = `${equipName(rolled)} (${EQUIP_RARITY_LABEL[rolled.rarity]} · ${EQUIP_SLOT_LABEL[rolled.slot]})`
    if (p.equipment.length >= EQUIP_INVENTORY_MAX) {
      const coins = equipSellCoins({ rarity: rolled.rarity, level: 0 })
      return { next: { ...p, coins: p.coins + coins }, label: `${label} — kho đầy, quy đổi ${coins} xu` }
    }
    const item: EquipItem = { id: `eq-${Date.now().toString(36)}-${(equipSeq++).toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`, slot: rolled.slot, rarity: rolled.rarity, level: 0 }
    return { next: { ...p, equipment: [...p.equipment, item] }, label }
  }

  /** Gắn trang bị cho tem (theo key): món đang gắn ở tem khác sẽ tự chuyển sang. */
  const equipItem = useCallback((stampKey: string, itemId: string) => {
    update((p) => {
      const item = p.equipment.find((i) => i.id === itemId)
      if (!item) return null
      const equipped = { ...p.equipped }
      for (const k of Object.keys(equipped)) {
        if (equipped[k][item.slot] === itemId) {
          const pair = { ...equipped[k] }
          delete pair[item.slot]
          if (pair.weapon || pair.armor) equipped[k] = pair; else delete equipped[k]
        }
      }
      equipped[stampKey] = { ...equipped[stampKey], [item.slot]: itemId }
      return { ...p, equipped, ...toastOf(p, `Đã gắn ${equipName(item)} (${EQUIP_RARITY_LABEL[item.rarity]}) cho ${lookupDef(p, stampKey).name}.`) }
    })
  }, [update])

  const unequipItem = useCallback((stampKey: string, slot: EquipSlot) => {
    update((p) => {
      if (!p.equipped[stampKey]?.[slot]) return null
      const pair = { ...p.equipped[stampKey] }
      delete pair[slot]
      const equipped = { ...p.equipped }
      if (pair.weapon || pair.armor) equipped[stampKey] = pair; else delete equipped[stampKey]
      return { ...p, equipped, ...toastOf(p, `Đã tháo ${EQUIP_SLOT_LABEL[slot]} khỏi ${lookupDef(p, stampKey).name}.`) }
    })
  }, [update])

  /** Cường hóa trang bị +1 cấp (tối đa +5): xu, từ cấp 3 thêm 1 đá Hỗn Mang. */
  const enhanceEquip = useCallback((itemId: string) => {
    update((p) => {
      const item = p.equipment.find((i) => i.id === itemId)
      if (!item || item.level >= EQUIP_ENHANCE_MAX) return null
      const cost = equipEnhanceCost(item.level)
      if (p.coins < cost.coins || p.materials.chaos < cost.chaos) return null
      return {
        ...p,
        coins: p.coins - cost.coins,
        materials: { ...p.materials, chaos: p.materials.chaos - cost.chaos },
        equipment: p.equipment.map((i) => (i.id === itemId ? { ...i, level: i.level + 1 } : i)),
        ...toastOf(p, `Cường hóa trang bị thành công! ${equipName(item)} cấp ${item.level} → cấp ${item.level + 1}.`),
      }
    })
  }, [update])

  /** Bán trang bị thừa lấy xu (món đang gắn sẽ tự tháo). */
  const sellEquip = useCallback((itemId: string) => {
    update((p) => {
      const item = p.equipment.find((i) => i.id === itemId)
      if (!item) return null
      const equipped = { ...p.equipped }
      for (const k of Object.keys(equipped)) {
        if (equipped[k][item.slot] === itemId) {
          const pair = { ...equipped[k] }
          delete pair[item.slot]
          if (pair.weapon || pair.armor) equipped[k] = pair; else delete equipped[k]
        }
      }
      return { ...p, coins: p.coins + equipSellCoins(item), equipment: p.equipment.filter((i) => i.id !== itemId), equipped, ...toastOf(p, `Đã bán ${equipName(item)}${item.level ? ` cấp ${item.level}` : ''}: +${equipSellCoins(item)} xu.`) }
    })
  }, [update])

  /** Mở `packs` gói (mỗi gói 3 món) vào state: tính bảo hiểm pity theo từng
   *  gói, cộng tiến trình nhiệm vụ tuần. Dùng chung cho mở gói bằng xu,
   *  mua gói ở cửa hàng ngọc và gói thưởng điểm danh. Trả về key các món
   *  nhận được để hiện modal kết quả. Roll ngoài updater (gọi trong
   *  setState updater sẽ bị React gọi 2 lần ở StrictMode dev). */
  const rollPacksInto = (prev: GameState, packs: number): { next: GameState; keys: string[]; gotRare: boolean } => {
    const collection = { ...prev.collection }
    const keys: string[] = []
    let pity = prev.pity ?? 0
    let gotRareAny = false
    for (let p = 0; p < packs; p++) {
      const items = [rollPackItem(), rollPackItem(), rollPackItem()]
      let gotRare = items.some((it) => it.kind === 'stamp' && (it.def.rarity === 'purple' || it.def.rarity === 'orange'))
      if (!gotRare && pity >= PITY_THRESHOLD) {
        items[0] = { kind: 'stamp', def: rollRareStamp() }
        gotRare = true
      }
      pity = gotRare ? 0 : pity + 1
      gotRareAny = gotRareAny || gotRare
      items.forEach((it) => {
        const k = it.kind === 'material' ? matKey(it.def.key) : collKey(it.def.key, 1)
        collection[k] = (collection[k] ?? 0) + 1
        keys.push(it.kind === 'material' ? matKey(it.def.key) : it.def.key)
      })
    }
    const next = bumpWeekly({
      ...prev, collection, pity,
      packsOpened: (prev.packsOpened ?? 0) + packs,
    }, 'w-open-packs', packs)
    return { next, keys, gotRare: gotRareAny }
  }

  /** Mở gói 3 món bằng xu: mỗi món 12% ra tem Nguyên liệu, còn lại ra tem
   *  chiến đấu bậc 1. Bảo hiểm: sau 9 gói không ra Tím/Cam, gói này chắc
   *  chắn có 1 tem Tím/Cam. */
  const openPack = useCallback((): string[] => {
    const prev = stateRef.current
    if (prev.coins < PACK_COST) return []
    const { next, keys, gotRare } = rollPacksInto(prev, 1)
    setState({ ...next, coins: next.coins - PACK_COST, toastSeq: (next.toastSeq ?? 0) + 1, toast: gotRare ? 'Đã mở 3 tem mới! (Có tem hiếm!)' : 'Đã mở 3 tem mới!' })
    return keys
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setLeader = useCallback((slot: TeamSlot | null) => {
    update((p) => ({ ...p, leader: slot }), slot ? 'Đã đặt thủ lĩnh! Cả đội cùng hệ được buff trong trận.' : 'Đã gỡ thủ lĩnh.')
  }, [update])

  /** Cường hóa 1 cấp: +7% chỉ số, tốn xu + 1 đá cùng hệ (cấp 6+ thêm 1 đá hỗn mang). */
  const enhance = useCallback((key: string, grade: Grade) => {
    update((p) => {
      const k = collKey(key, grade)
      const level = p.enhance[k] ?? 0
      if (level >= ENHANCE_MAX || (p.collection[k] ?? 0) <= 0) return null
      const cost = enhanceCost(level)
      const element = lookupDef(p, key).element as Element
      if (p.coins < cost.coins || p.materials[element] < 1 || p.materials.chaos < cost.chaos) return null
      return bumpWeekly({
        ...p,
        ...toastOf(p, `Cường hóa thành công! ${lookupDef(p, key).name} lên cấp ${level} → cấp ${level + 1} (+7% chỉ số).`),
        coins: p.coins - cost.coins,
        materials: { ...p.materials, [element]: p.materials[element] - 1, chaos: p.materials.chaos - cost.chaos },
        enhance: { ...p.enhance, [k]: level + 1 },
        enhanceXp: { ...p.enhanceXp, [k]: 0 },
      }, 'w-enhance')
    })
  }, [update])

  /** Hiến 1 tem Nguyên liệu (cùng hệ, hoặc Hỗn Mang cho mọi hệ) để +1 cấp cường hóa, tốn ít xu. */
  const sacrificeEnhance = useCallback((key: string, grade: Grade) => {
    update((p) => {
      const k = collKey(key, grade)
      const level = p.enhance[k] ?? 0
      if (level >= ENHANCE_MAX || (p.collection[k] ?? 0) <= 0 || p.coins < SACRIFICE_COINS) return null
      const element = lookupDef(p, key).element as Element
      const same = materialFor(element)
      const sameCount = p.collection[matKey(same.key)] ?? 0
      const chaosCount = p.collection[matKey('ngoc-hon-mang')] ?? 0
      // Ưu tiên hiến tem cùng hệ; hết tem cùng hệ thì hiến Hỗn Mang.
      const useKey = sameCount > 0 ? same.key : chaosCount > 0 ? 'ngoc-hon-mang' : null
      if (!useKey) return null
      return bumpWeekly({
        ...p,
        ...toastOf(p, `Hiến Ngọc thành công! ${lookupDef(p, key).name} lên cấp ${level} → cấp ${level + 1}.`),
        coins: p.coins - SACRIFICE_COINS,
        collection: { ...p.collection, [matKey(useKey)]: p.collection[matKey(useKey)] - 1 },
        enhance: { ...p.enhance, [k]: level + 1 },
        enhanceXp: { ...p.enhanceXp, [k]: 0 },
      }, 'w-enhance')
    })
  }, [update])

  /** Tiến hóa: cần bậc 3 + cường hóa 5+, tốn xu + ngọc + đá hỗn mang + hiến 2 tem nguyên liệu
   *  cùng hệ và 1 tem Hỗn Mang. Đổi kỹ năng mới + hình mới, +30% chỉ số. */
  const evolve = useCallback((key: string, grade: Grade) => {
    update((p) => {
      const k = collKey(key, grade)
      if (grade !== 3 || (p.enhance[k] ?? 0) < EVOLVE_MIN_ENHANCE || p.evolved[k]) return null
      const cost = evolveCost()
      if (p.coins < cost.coins || p.gems < cost.gems || p.materials.chaos < cost.chaos) return null
      const element = lookupDef(p, key).element as Element
      const sameKey = matKey(materialFor(element).key)
      const chaosKey = matKey('ngoc-hon-mang')
      if ((p.collection[sameKey] ?? 0) < EVOLVE_MAT_SAME || (p.collection[chaosKey] ?? 0) < EVOLVE_MAT_CHAOS) return null
      const def = lookupDef(p, key)
      return {
        ...p,
        ...toastOf(p, `Tiến hóa chiêu thành công! ${def.name} mở chiêu ${def.evolvedSkillName ?? def.skillName}, chỉ số +30%.`),
        coins: p.coins - cost.coins, gems: p.gems - cost.gems,
        materials: { ...p.materials, chaos: p.materials.chaos - cost.chaos },
        collection: { ...p.collection, [sameKey]: p.collection[sameKey] - EVOLVE_MAT_SAME, [chaosKey]: p.collection[chaosKey] - EVOLVE_MAT_CHAOS },
        evolved: { ...p.evolved, [k]: true },
      }
    })
  }, [update])

  /**
   * Cường hóa ăn tem (v97, cơ chế game gốc): ép các tem nguyên liệu đã chọn
   * (`picks`: khóa collection `key|bậc` hoặc `mat|key` + số lượng) vào tem
   * chính để nhận điểm kinh nghiệm; cùng hệ +50%, bậc/lớp nguyên liệu càng
   * cao điểm càng nhiều. Không ép được số bản đang giữ chỗ trong đội/thủ
   * lĩnh/đội thủ, và luôn giữ lại ít nhất 1 bản của chính nhóm tem chính.
   * Phí FEED_COINS_PER_STAMP xu mỗi tem chiến đấu (tem Ngọc miễn phí).
   * Điểm thừa tràn sang cấp tiếp theo; chạm +10 thì điểm thừa bỏ.
   */
  const feedEnhance = useCallback((key: string, grade: Grade, picks: { collKey: string; count: number }[]) => {
    update((p) => {
      const k = collKey(key, grade)
      const level0 = p.enhance[k] ?? 0
      if (level0 >= ENHANCE_MAX || (p.collection[k] ?? 0) <= 0 || picks.length === 0) return null
      const main = lookupDef(p, key)
      const defs = stampMapWith(p.customStamps)
      const reserve = reservedStampCounts(p)
      const collection = { ...p.collection }
      let points = 0
      let stampCount = 0
      let bottlesUsed = 0
      for (const pick of picks) {
        const n = Math.floor(pick.count)
        if (n <= 0) return null
        if (pick.collKey === 'bottle') {
          // Bình cường hóa (v102, săn ở Rừng huyền bí): điểm mọi hệ, miễn phí xu.
          if ((p.enhanceBottles ?? 0) < n) return null
          points += ENHANCE_BOTTLE_POINTS * n
          bottlesUsed += n
        } else if (pick.collKey.startsWith('mat|')) {
          const mat = MATERIAL_STAMP_MAP[pick.collKey.slice(4)]
          if (!mat || (collection[pick.collKey] ?? 0) < n) return null
          points += feedMaterialPoints(main, mat) * n
          collection[pick.collKey] -= n
        } else {
          const [fKey, fGradeRaw] = pick.collKey.split('|')
          const fGrade = Number(fGradeRaw) as Grade
          const fodder = defs[fKey]
          if (!fodder || ![1, 2, 3].includes(fGrade)) return null
          // Số bản ép được: trừ số đang giữ chỗ; nhóm của chính tem chính
          // luôn giữ lại ít nhất 1 bản.
          const keep = Math.max(reserve[pick.collKey] ?? 0, pick.collKey === k ? 1 : 0)
          if ((collection[pick.collKey] ?? 0) - keep < n) return null
          points += feedPoints(main, effectiveDef(fodder, p.rarityUp[fKey]), fGrade) * n
          collection[pick.collKey] -= n
          stampCount += n
        }
      }
      const coinsCost = stampCount * FEED_COINS_PER_STAMP
      if (points <= 0 || p.coins < coinsCost) return null
      let level = level0
      let xp = (p.enhanceXp[k] ?? 0) + points
      while (level < ENHANCE_MAX && xp >= enhanceXpNeeded(level)) {
        xp -= enhanceXpNeeded(level)
        level += 1
      }
      if (level >= ENHANCE_MAX) xp = 0
      const gained = level - level0
      return bumpWeekly({
        ...p,
        coins: p.coins - coinsCost,
        enhanceBottles: (p.enhanceBottles ?? 0) - bottlesUsed,
        collection,
        enhance: { ...p.enhance, [k]: level },
        enhanceXp: { ...p.enhanceXp, [k]: xp },
        toast: gained > 0
          ? `Ép tem thành công! Nhận +${points} điểm, ${main.name} lên cấp ${level0} → cấp ${level}.`
          : `Ép tem thành công! Nhận +${points} điểm, ${main.name} đang ${xp}/${enhanceXpNeeded(level)} điểm — còn ${enhanceXpNeeded(level) - xp} điểm nữa lên cấp ${level + 1}.`,
      }, 'w-enhance', Math.max(1, gained))
    })
  }, [update])

  /**
   * Tiến hóa lên bậc độ hiếm (v97): tem cường hóa tối đa +10 + đủ Ngọc
   * nguyên liệu theo hệ/Hỗn Mang + xu (+ ngọc ở bậc cao) thì lên bậc thật
   * N→R→SR→SSR→UR, không xác suất thất bại. Giữ sao ghép, cấp cường hóa,
   * trang bị và trạng thái tiến hóa chiêu; bậc mới áp cho mọi bản của tem.
   */
  const evolveRarity = useCallback((key: string, grade: Grade) => {
    update((p) => {
      const k = collKey(key, grade)
      if ((p.collection[k] ?? 0) <= 0 || (p.enhance[k] ?? 0) < ENHANCE_MAX) return null
      const base = lookupDef(p, key)
      const current = effectiveDef(base, p.rarityUp[key]).rarity
      const next = NEXT_RARITY[current]
      if (!next) return null
      const cost = RARITY_EVOLVE_COST[next]
      if (!cost) return null
      const sameKey = matKey(materialFor(base.element).key)
      const chaosKey = matKey('ngoc-hon-mang')
      if (p.coins < cost.coins || p.gems < cost.gems) return null
      if ((p.collection[sameKey] ?? 0) < cost.matSame || (p.collection[chaosKey] ?? 0) < cost.matChaos) return null
      return {
        ...p,
        coins: p.coins - cost.coins,
        gems: p.gems - cost.gems,
        collection: {
          ...p.collection,
          [sameKey]: p.collection[sameKey] - cost.matSame,
          [chaosKey]: p.collection[chaosKey] - cost.matChaos,
        },
        rarityUp: { ...p.rarityUp, [key]: next },
        toast: `Tiến hóa bậc thành công! ${base.name} đã lên ${RANK_LABEL[next]}${next === 'purple' || next === 'orange' ? ', mở hệ phụ + chiêu 2' : ''}.`,
      }
    })
  }, [update])

  /** Tách 1 tem thừa (còn ít nhất 1 tem sau khi tách) thành 1 đá cùng hệ + 20 xu. */
  const dismantle = useCallback((key: string, grade: Grade) => {
    update((p) => {
      const k = collKey(key, grade)
      if ((p.collection[k] ?? 0) < 2) return null
      const element = lookupDef(p, key).element as Element
      return {
        ...p,
        ...toastOf(p, `Đã tách 1 ${lookupDef(p, key).name} thừa: +1 đá nguyên liệu, +20 xu.`),
        coins: p.coins + 20,
        collection: { ...p.collection, [k]: p.collection[k] - 1 },
        materials: { ...p.materials, [element]: p.materials[element] + 1 },
      }
    })
  }, [update])

  const applyBattleResult = useCallback((won: boolean, stageId: number) => {
    const stage = STAGES.find((s) => s.id === stageId)
    if (!stage) return
    update((p) => {
      if (!won) return { ...p, losses: p.losses + 1, toast: 'Thua trận. Cường hóa tem rồi thử lại!' }
      // Sự kiện Chinh Phạt Siêu Siêu Hiếm: thưởng 1 lần/ngày, không tính vào tiến trình mở màn.
      if (stage.event === 'siege') {
        if (p.eventClearedDate === todayKey()) return p
        const materials = {
          water: p.materials.water + (stage.materialReward?.water ?? 0),
          fire: p.materials.fire + (stage.materialReward?.fire ?? 0),
          lightning: p.materials.lightning + (stage.materialReward?.lightning ?? 0),
          chaos: p.materials.chaos + (stage.materialReward?.chaos ?? 0),
        }
        const collection = { ...p.collection }
        collection[collKey('than-ho-loi', 1)] = (collection[collKey('than-ho-loi', 1)] ?? 0) + 1
        for (const mk of ['ngoc-nuoc', 'ngoc-lua', 'ngoc-set', 'ngoc-hon-mang']) {
          collection[matKey(mk)] = (collection[matKey(mk)] ?? 0) + 1
        }
        return bumpWeekly({
          ...p, coins: p.coins + stage.rewardCoins, gems: p.gems + stage.rewardGems, materials,
          wins: p.wins + 1, collection, eventClearedDate: todayKey(),
          toast: `Thắng Chinh Phạt Siêu Siêu Hiếm! +${stage.rewardCoins} xu, +${stage.rewardGems} ngọc, 1 tem Triết Trùm Server + 4 tem Nguyên liệu.`,
        }, 'w-win-battles')
      }
      // v38: cày lại màn đã qua chỉ nhận 30% xu, không ngọc/đá (thưởng đầy đủ
      // không giới hạn là đường tắt phá tiến trình — audit §6.3).
      const replay = stageId <= p.clearedStage
      const coinsGain = replay ? Math.floor(stage.rewardCoins * 0.3) : stage.rewardCoins
      const gemsGain = replay ? 0 : stage.rewardGems
      const materials = replay ? p.materials : {
        water: p.materials.water + (stage.materialReward?.water ?? 0),
        fire: p.materials.fire + (stage.materialReward?.fire ?? 0),
        lightning: p.materials.lightning + (stage.materialReward?.lightning ?? 0),
        chaos: p.materials.chaos + (stage.materialReward?.chaos ?? 0),
      }
      // Màn 9 là sự kiện: thắng màn 8 mở thẳng màn 10 (lỗi cũ kẹt tiến trình).
      const nextStage = stageId + 1 === 9 ? 10 : stageId + 1
      const base = bumpWeekly({
        ...p,
        coins: p.coins + coinsGain,
        gems: p.gems + gemsGain,
        materials,
        wins: p.wins + 1,
        clearedStage: Math.max(p.clearedStage, stageId),
        unlockedStage: Math.min(MAX_STAGE_ID, Math.max(p.unlockedStage, nextStage)),
        toast: replay
          ? `Thắng lại màn ${stageId}! +${coinsGain} xu (cày lại nhận 30% xu).`
          : `Thắng màn ${stageId}! +${coinsGain} xu, +${gemsGain} ngọc.`,
      }, 'w-win-battles')
      // v41: qua boss lần đầu chắc chắn rơi 1 món trang bị (hiếm → sử thi
      // theo đoạn màn). Cày lại boss không rơi nữa để không farm trang bị.
      if (stage.boss && !replay) {
        const { next, label } = grantEquip(base, rollEquip(bossEquipWeights(stageId)))
        return { ...next, toast: `${base.toast} Nhận trang bị: ${label}!` }
      }
      return base
    })
  }, [update])

  /**
   * Kết quả trận Rừng huyền bí (v102): thắng nhận Ngọc nguyên liệu + bình
   * cường hóa + xu của tầng, ghi tầng cao nhất đã qua; thua không mất gì
   * ngoài lượt vào rừng (lượt trừ lúc bắt đầu trận ở App). Đếm nhiệm vụ
   * tuần thắng trận như màn thường.
   */
  const applyForestResult = useCallback((won: boolean, floorId: number) => {
    const floor = FOREST_FLOORS.find((f) => f.id === floorId)
    if (!floor) return
    update((p) => {
      if (!won) return { ...p, losses: p.losses + 1, toast: `Thua ở ${floor.name}. Cường hóa tem rồi vào rừng lại!` }
      const collection = { ...p.collection }
      const rewardText: string[] = []
      for (const [mat, n] of Object.entries(floor.rewardMaterials)) {
        collection[matKey(mat)] = (collection[matKey(mat)] ?? 0) + n
        rewardText.push(`${n} ${MATERIAL_STAMP_MAP[mat]?.name ?? mat}`)
      }
      return bumpWeekly({
        ...p,
        coins: p.coins + floor.rewardCoins,
        collection,
        enhanceBottles: (p.enhanceBottles ?? 0) + floor.rewardBottles,
        forestCleared: Math.max(p.forestCleared ?? 0, floorId),
        wins: p.wins + 1,
        toast: `Thắng ${floor.name}! +${floor.rewardCoins} xu, ${rewardText.join(', ')}, ${floor.rewardBottles} bình cường hóa.`,
      }, 'w-win-battles')
    })
  }, [update])

  /** Trừ 1 lượt vào rừng hôm nay (v102); hết lượt trả false để App chặn trận. */
  const consumeForestRun = useCallback((): boolean => {
    const prev = stateRef.current
    const today = todayKey()
    const used = prev.forestDate === today ? (prev.forestUsed ?? 0) : 0
    if (used >= FOREST_DAILY_LIMIT) return false
    setState({ ...prev, forestDate: today, forestUsed: used + 1 })
    return true
  }, [])

  /* ---------- Quân trại ---------- */
  const buildBuilding = useCallback((key: BuildingKey) => {
    update((p) => {
      const b = p.camp[key]
      const def = BUILDING_MAP[key]
      if (b.level > 0 || p.coins < def.buildCoins || p.gems < def.buildGems) return null
      return {
        ...p, coins: p.coins - def.buildCoins, gems: p.gems - def.buildGems,
        camp: { ...p.camp, [key]: { level: 1, lastCollected: Date.now() } },
        ...toastOf(p, `Đã xây ${def.name} cấp 1! Công trình bắt đầu tích tài nguyên.`),
      }
    })
  }, [update])

  const upgradeBuilding = useCallback((key: BuildingKey) => {
    update((p) => {
      const b = p.camp[key]
      if (b.level <= 0 || b.level >= 5) return null
      const cost = buildingUpgradeCost(b.level + 1)
      if (p.coins < cost.coins || p.gems < cost.gems) return null
      return {
        ...p, coins: p.coins - cost.coins, gems: p.gems - cost.gems,
        camp: { ...p.camp, [key]: { ...b, level: b.level + 1 } },
        ...toastOf(p, `Nâng cấp thành công! ${BUILDING_MAP[key].name} cấp ${b.level} → ${b.level + 1}.`),
      }
    })
  }, [update])

  /** Thu hoạch 1 công trình: làm tròn xuống, phần lẻ giữ lại qua mốc thu hoạch. */
  const collectBuilding = useCallback((key: BuildingKey) => {
    const now = Date.now()
    update((p) => {
      const b = p.camp[key]
      if (b.level <= 0) return null
      const pending = buildingPending(key, b.level, b.lastCollected, now)
      const amount = Math.floor(pending)
      if (amount <= 0) return null
      const def = BUILDING_MAP[key]
      const rate = buildingRate(key, b.level)
      const leftoverHours = rate > 0 ? (pending - amount) / rate : 0
      const next = { ...p, camp: { ...p.camp, [key]: { ...b, lastCollected: now - leftoverHours * 3600000 } } }
      if (def.produces === 'coins') return { ...next, coins: p.coins + amount, ...toastOf(p, `Thu hoạch ${def.name}: +${amount} xu.`) }
      if (def.produces === 'gems') return { ...next, gems: p.gems + amount, ...toastOf(p, `Thu hoạch ${def.name}: +${amount} ngọc.`) }
      const collection = { ...p.collection }
      for (let i = 0; i < amount; i++) {
        const m = Math.random() < 0.1 ? MATERIAL_STAMPS[3] : MATERIAL_STAMPS[Math.floor(Math.random() * 3)]
        collection[matKey(m.key)] = (collection[matKey(m.key)] ?? 0) + 1
      }
      return { ...next, collection, ...toastOf(p, `Thu hoạch ${def.name}: +${amount} tem Nguyên liệu.`) }
    })
  }, [update])

  /* ---------- Đấu trường giả lập ---------- */
  const setDefenseSlot = useCallback((index: number, slot: TeamSlot | null) => {
    update((p) => {
      const defenseTeam = [...p.defenseTeam] as (TeamSlot | null)[]
      while (defenseTeam.length < 5) defenseTeam.push(null)
      defenseTeam[index] = slot
      return { ...p, defenseTeam: defenseTeam.slice(0, 5) }
    })
  }, [update])

  /** Trả thưởng 1 lần khi vượt mốc danh vọng (dùng chung 2 loại đấu trường). */
  const grantMilestones = (p: GameState, honour: number) => {
    let { coins, gems } = p
    let chaos = p.materials.chaos
    const rewards = [...p.honourRewards]
    for (const m of HONOUR_MILESTONES) {
      if (honour >= m.at && !rewards.includes(m.at)) {
        rewards.push(m.at)
        coins += m.coins; gems += m.gems; chaos += m.chaos
      }
    }
    return { coins, gems, chaos, rewards }
  }

  /** Kết quả đấu trường giả lập (v38): thắng +danh vọng, xu chỉ nhận 1 lần/ngày
   *  cho mỗi đối thủ; thua +0 danh vọng (trước +2 an ủi — thua 50 trận đủ 100
   *  danh vọng mở màn 8 mà không cần thắng, audit §6.3). */
  const applyArenaResult = useCallback((won: boolean, honourGain: number, coinsGain: number, rivalName: string) => {
    update((p) => {
      const honour = p.honour + (won ? honourGain : 0)
      const g = grantMilestones(p, honour)
      const today = todayKey()
      const claimedToday = p.arenaCoinsDate === today ? p.arenaCoinsClaimed : []
      const coinsToday = won && !claimedToday.includes(rivalName) ? coinsGain : 0
      g.coins += coinsToday
      const out = {
        ...p, honour, honourRewards: g.rewards, coins: g.coins, gems: g.gems,
        materials: { ...p.materials, chaos: g.chaos },
        arenaCoinsDate: today,
        arenaCoinsClaimed: coinsToday > 0 ? [...claimedToday, rivalName] : claimedToday,
        wins: won ? p.wins + 1 : p.wins, losses: won ? p.losses : p.losses + 1,
        toast: won
          ? `Thắng ${rivalName}! +${honourGain} danh vọng${coinsToday > 0 ? `, +${coinsToday} xu` : ' (xu đối thủ này đã nhận hôm nay)'}.`
          : `Thua ${rivalName}.`,
      }
      return won ? bumpWeekly(bumpWeekly(out, 'w-win-battles'), 'w-arena-wins') : out
    })
  }, [update])

  /**
   * Kết quả PvP online: danh vọng do máy chủ trả về (đã cộng cho cả 2 bên),
   * client chỉ trả thưởng mốc + xu thắng và đếm thắng/thua. Khi ghi kết quả
   * lên máy chủ thất bại (newHonour = null) thì danh vọng giữ nguyên.
   */
  const applyOnlineArenaResult = useCallback((won: boolean, newHonour: number | null, coinsGain: number, defenderName: string, serverError?: string) => {
    update((p) => {
      const honour = newHonour ?? p.honour
      const g = grantMilestones(p, honour)
      if (won && newHonour !== null) g.coins += coinsGain
      const out = {
        ...p, honour, honourRewards: g.rewards, coins: g.coins, gems: g.gems,
        materials: { ...p.materials, chaos: g.chaos },
        wins: won ? p.wins + 1 : p.wins, losses: won ? p.losses : p.losses + 1,
      }
      return won ? bumpWeekly(bumpWeekly(out, 'w-win-battles'), 'w-arena-wins') : out
    }, serverError
      ? `Không ghi được kết quả lên máy chủ (${serverError}). Thắng/thua đã đếm, danh vọng giữ nguyên.`
      : won ? `Thắng ${defenderName} (online)! +${ONLINE_WIN_HONOUR} danh vọng, +${coinsGain} xu.` : `Thua ${defenderName} (online). Danh vọng do máy chủ cộng.`)
  }, [update])

  /* ---------- Nhiệm vụ tuần + Thành tích ---------- */
  const claimWeeklyMission = useCallback((id: string) => {
    const def = WEEKLY_MISSIONS.find((m) => m.id === id)
    if (!def) return
    update((p) => {
      const base = p.weeklyId === weekKey() ? p : { ...p, weeklyId: weekKey(), weeklyProgress: {}, weeklyClaimed: [] }
      if (base.weeklyClaimed.includes(id)) return null
      if ((base.weeklyProgress[id] ?? 0) < def.target) return null
      return { ...base, coins: base.coins + def.rewardCoins, gems: base.gems + def.rewardGems, weeklyClaimed: [...base.weeklyClaimed, id] }
    }, `Nhận thưởng nhiệm vụ tuần: +${def.rewardCoins} xu${def.rewardGems ? `, +${def.rewardGems} ngọc` : ''}.`)
  }, [update])

  const claimAchievement = useCallback((id: string) => {
    const def = ACHIEVEMENTS.find((a) => a.id === id)
    if (!def) return
    update((p) => {
      if (p.achievementClaimed.includes(id)) return null
      if (!achievementDone(p, id)) return null
      return { ...p, coins: p.coins + def.rewardCoins, gems: p.gems + def.rewardGems, achievementClaimed: [...p.achievementClaimed, id] }
    }, `Nhận thưởng thành tích "${def.label}": +${def.rewardCoins} xu${def.rewardGems ? `, +${def.rewardGems} ngọc` : ''}.`)
  }, [update])

  /* ---------- Rương hằng ngày ---------- */
  const claimDailyChest = useCallback(() => {
    update((p) => {
      if (p.dailyChestDate === todayKey()) return null
      const coins = 100 + Math.floor(Math.random() * 201)
      const gems = 1 + Math.floor(Math.random() * 3)
      const collection = { ...p.collection }
      const m = MATERIAL_STAMPS[Math.floor(Math.random() * MATERIAL_STAMPS.length)]
      collection[matKey(m.key)] = (collection[matKey(m.key)] ?? 0) + 1
      if (Math.random() < 0.25) {
        const pool = Object.keys(STAMP_MAP).filter((k) => ['white', 'green'].includes(STAMP_MAP[k].rarity))
        const k = pool[Math.floor(Math.random() * pool.length)]
        collection[collKey(k, 1)] = (collection[collKey(k, 1)] ?? 0) + 1
      }
      const base = { ...p, coins: p.coins + coins, gems: p.gems + gems, collection, dailyChestDate: todayKey(), toast: `Mở rương ngày thành công: +${coins} xu, +${gems} ngọc, 1 ${m.name}!` }
      // v41: rương ngày 25% rơi thêm trang bị thường/hiếm.
      if (Math.random() < 0.25) {
        const { next, label } = grantEquip(base, rollEquip({ common: 0.7, rare: 0.3 }))
        return { ...next, toast: `Mở rương ngày: +${coins} xu, +${gems} ngọc, 1 ${m.name} và trang bị ${label}!` }
      }
      return base
    })
  }, [update])

  /* ---------- Tách tất cả tem thừa ---------- */
  const dismantleAll = useCallback(() => {
    update((p) => {
      const reserve: Record<string, number> = {}
      const countSlot = (s: TeamSlot | null) => { if (s) reserve[collKey(s.key, s.grade)] = (reserve[collKey(s.key, s.grade)] ?? 0) + 1 }
      // v41: giữ tem cho cả 3 đội lưu sẵn + đội thủ + thủ lĩnh.
      p.teams.forEach((t) => t.forEach(countSlot))
      p.defenseTeam.forEach(countSlot)
      if (p.leader) countSlot(p.leader)
      const collection = { ...p.collection }
      const materials = { ...p.materials }
      let excess = 0
      let gainedCoins = 0
      const defs = stampMapWith(p.customStamps)
      Object.entries(collection).forEach(([k, count]) => {
        if (k.startsWith('mat|') || count <= 0) return
        const [key, gr] = k.split('|')
        const keep = Math.max(1, reserve[k] ?? 0)
        if (count > keep) {
          const n = count - keep
          const def = defs[key]
          if (!def) return
          excess += n
          gainedCoins += n * 20
          materials[def.element as Element] = (materials[def.element as Element] ?? 0) + n
          collection[k] = keep
        }
        void gr
      })
      if (excess === 0) return null
      return { ...p, collection, materials, coins: p.coins + gainedCoins, ...toastOf(p, `Đã tách ${excess} tem thừa: +${excess} đá nguyên liệu, +${gainedCoins} xu.`) }
    })
  }, [update])

  /* ---------- Tự tạo tem: ngân sách điểm v38 (audit §7) ---------- */
  const createCustomStamp = useCallback((input: {
    name: string; element: Element; role: Role; rarity: Rarity; emoji: string; gradient: string
    art?: string; hp: number; atk: number; def: number; spd: number
    skillEffect: SkillEffect; skillName: string; skillMult: number; energyCost: number
  }): string | null => {
    const name = input.name.trim().slice(0, 20)
    if (!name) return null
    const budget = CUSTOM_BUDGET[input.rarity]
    // Kiểm tra lại ngân sách/trần ở tầng game (UI đã chặn, đây là chốt cuối).
    const cap = customSkillCap(input.skillEffect, input.rarity, input.energyCost)
    const validCost = input.energyCost === budget.energyCost || input.energyCost === budget.altEnergyCost
    const valid =
      validCost &&
      input.hp >= budget.hp[0] && input.hp <= budget.hp[1] &&
      input.atk >= budget.atk[0] && input.atk <= budget.atk[1] &&
      input.def >= budget.def[0] && input.def <= budget.def[1] &&
      input.spd >= CUSTOM_SPD_MIN && input.spd <= budget.spdCap &&
      customPoints(input.hp, input.atk, input.def) <= budget.points + 0.01 &&
      input.skillMult > 0 && input.skillMult <= cap + 0.001 &&
      (!input.art || ((input.art.startsWith('data:image/') && input.art.length <= 90000) || /^icons\/[a-z0-9-]+\.png$/.test(input.art)))
    if (!valid) return null
    let created: string | null = null
    setState((prev) => {
      if (prev.coins < budget.price || prev.customStamps.length >= CUSTOM_MAX) return prev
      const key = `custom-${Date.now().toString(36)}`
      const skillName = input.skillName.trim().slice(0, 24) || 'Kỹ Năng Mới'
      const evolvedMult = Math.round((cap + 0.6) * 100) / 100
      const def: StampDef = {
        key, name, element: input.element, role: input.role, rarity: input.rarity,
        emoji: input.emoji, gradient: input.gradient, art: input.art,
        // Chỉ số lưu = chỉ số sau nội tại lớp (ngân sách điểm tính trên số này).
        hp: Math.round(input.hp), atk: Math.round(input.atk), def: Math.round(input.def), spd: Math.round(input.spd),
        skillName, quote: DEFAULT_ELEMENT_QUOTES[input.element], skillDesc: customSkillDesc(input.skillEffect, input.skillMult),
        skillEffect: input.skillEffect, skillMult: input.skillMult, energyCost: input.energyCost,
        // v100: chỉ số 5v5 mặc định theo lớp/hiệu ứng, lưu sẵn vào tem.
        atkSpeed: defaultAtkSpeed(input.role, input.spd),
        skillMeta: defaultSkillMeta(input.role, input.skillEffect, input.rarity),
        evolvedSkillName: `${skillName} ✦`, evolvedSkillDesc: customSkillDesc(input.skillEffect, evolvedMult, true),
        evolvedSkillEffect: input.skillEffect, evolvedSkillMult: evolvedMult,
        isCustom: true,
      }
      created = key
      return {
        ...prev, coins: prev.coins - budget.price,
        customStamps: [...prev.customStamps, def],
        collection: { ...prev.collection, [collKey(key, 1)]: 1 },
        toast: `Đã tạo tem ${name}!`,
      }
    })
    return created
  }, [])

  /** Mua thêm 1 bản sao của tem tự tạo để ghép bậc: trả giá tạo mỗi bản (audit §7).
   *  Tem cũ vượt ngân sách mới (grandfather) không mua thêm bản sao được. */
  const buyCustomCopy = useCallback((key: string) => {
    update((p) => {
      const def = p.customStamps.find((c) => c.key === key)
      if (!def) return null
      const budget = CUSTOM_BUDGET[def.rarity]
      if (p.coins < budget.price) return null
      if (customPoints(def.hp, def.atk, def.def) > budget.points + 0.01) return null
      return {
        ...p, coins: p.coins - budget.price,
        collection: { ...p.collection, [collKey(key, 1)]: (p.collection[collKey(key, 1)] ?? 0) + 1 },
      }
    }, 'Đã mua thêm 1 bản sao tem tự tạo!')
  }, [update])

  const deleteCustomStamp = useCallback((key: string) => {
    update((p) => {
      const inUse = [...p.teams.flat(), ...p.defenseTeam].some((s) => s?.key === key) || p.leader?.key === key
      if (inUse) return null
      const collection = { ...p.collection }
      const enhance = { ...p.enhance }
      const evolved = { ...p.evolved }
      const equipped = { ...p.equipped }
      delete equipped[key]
      const rarityUp = { ...p.rarityUp }
      delete rarityUp[key]
      const enhanceXp = { ...p.enhanceXp }
      for (const grade of [1, 2, 3] as Grade[]) {
        delete collection[collKey(key, grade)]
        delete enhance[collKey(key, grade)]
        delete evolved[collKey(key, grade)]
        delete enhanceXp[collKey(key, grade)]
      }
      return { ...p, customStamps: p.customStamps.filter((c) => c.key !== key), collection, enhance, evolved, equipped, rarityUp, enhanceXp }
    }, 'Đã xóa tem tự tạo.')
  }, [update])

  const toggleMute = useCallback(() => {
    update((p) => ({ ...p, muted: !p.muted }))
  }, [update])

  /** Nhận quà tân thủ (v39): chỉ gọi khi đã đăng nhập và chưa nhận. Roll ngoài
   *  updater để updater thuần (React gọi 2 lần vẫn ra cùng kết quả); cờ trong
   *  save chặn nhận lần 2. Trả về tem nhận được để modal hiện thẻ. */
  const claimNewbieGift = useCallback((): StampDef | null => {
    if (stateRef.current.newbieGiftClaimed) return null
    const def = rollNewbieGift()
    setState((prev) => {
      if (prev.newbieGiftClaimed) return prev
      const k = collKey(def.key, 1)
      return {
        ...prev, newbieGiftClaimed: true,
        collection: { ...prev.collection, [k]: (prev.collection[k] ?? 0) + 1 },
        toast: `Đã nhận quà tân thủ: ${def.name} (${RANK_LABEL[def.rarity]})!`,
      }
    })
    return def
  }, [])

  /** Giftcode (v57 + v71): nhập mã trong modal tài khoản, không phân biệt
   *  hoa thường, bỏ khoảng trắng thừa. Mỗi mã mỗi save nhận 1 lần (cờ riêng
   *  trong save, đồng bộ đám mây theo save):
   *  - HauFullTem2026: đủ 20 tem chiến đấu ×3 bản bậc 1 + 4 tem Nguyên liệu ×5.
   *  - TemMayMan2026 (v71): ngẫu nhiên đều trong bậc 1 tem N + 1 R + 1 SR
   *    + 1 SSR, mỗi tem 1 bản bậc 1.
   *  - BangNuHoang2026 (v109): 3 Nữ Hoàng Băng Giá bậc 3 + đủ nguyên liệu
   *    cường hóa +10 (1.300 xu + 10 Đá Nước + 5 Đá Hỗn Mang, hoặc 20 bình
   *    cường hóa = 1.200 điểm), tiến hóa chiêu (500 xu + 5 ngọc + 3 Đá Hỗn
   *    Mang + 2 Ngọc Nước + 1 Ngọc Hỗn Mang) và tiến hóa SSR→UR (5.000 xu
   *    + 15 ngọc + 12 Ngọc Nước + 5 Ngọc Hỗn Mang); kèm 12 Ngọc Sét.
   *  Trả { status, message } để UI hiện đúng phần thưởng đã nhận. */
  const redeemGiftcode = useCallback((code: string): { status: 'ok' | 'wrong' | 'claimed'; message: string } => {
    const normalized = code.trim().toLowerCase()
    if (normalized === 'haufulltem2026') {
      if (stateRef.current.giftcodeFullClaimed) return { status: 'claimed', message: 'Mã này đã nhận rồi — mỗi save chỉ nhận 1 lần thôi.' }
      setState((prev) => {
        if (prev.giftcodeFullClaimed) return prev
        const collection = { ...prev.collection }
        for (const def of STAMPS) {
          const k = collKey(def.key, 1)
          collection[k] = (collection[k] ?? 0) + 3
        }
        for (const mat of MATERIAL_STAMPS) {
          const k = matKey(mat.key)
          collection[k] = (collection[k] ?? 0) + 5
        }
        return {
          ...prev, giftcodeFullClaimed: true, collection,
          toast: `Đã nhận giftcode: đủ ${STAMPS.length} tem chiến đấu ×3 bản + ${MATERIAL_STAMPS.length} tem Nguyên liệu ×5!`,
        }
      })
      return { status: 'ok', message: `🎉 Đã nhận đủ bộ tem: ${STAMPS.length} tem chiến đấu ×3 bản bậc 1 + ${MATERIAL_STAMPS.length} tem Nguyên liệu ×5. Vào Bộ tem xem nhé!` }
    }
    if (normalized === 'bangnuhoang2026') {
      if (stateRef.current.giftcodeIceQueenClaimed) return { status: 'claimed', message: 'Mã này đã nhận rồi — mỗi save chỉ nhận 1 lần thôi.' }
      const list = '3 Nữ Hoàng Băng Giá bậc 3 ★★★, 6.800 xu, 20 ngọc, 10 Đá Nước, 8 Đá Hỗn Mang, 14 Ngọc Nước, 12 Ngọc Sét, 6 Ngọc Hỗn Mang, 20 bình cường hóa'
      setState((prev) => {
        if (prev.giftcodeIceQueenClaimed) return prev
        const collection = { ...prev.collection }
        const add = (k: string, n: number) => { collection[k] = (collection[k] ?? 0) + n }
        add(collKey('nu-hoang-bang', 3), 3)
        add(matKey('ngoc-nuoc'), 14)
        add(matKey('ngoc-set'), 12)
        add(matKey('ngoc-hon-mang'), 6)
        return {
          ...prev, giftcodeIceQueenClaimed: true, collection,
          coins: prev.coins + 6800,
          gems: prev.gems + 20,
          materials: { ...prev.materials, water: prev.materials.water + 10, chaos: prev.materials.chaos + 8 },
          enhanceBottles: (prev.enhanceBottles ?? 0) + 20,
          toast: `Đã nhận giftcode Nữ Hoàng Băng Giá: ${list}!`,
          toastSeq: (prev.toastSeq ?? 0) + 1,
        }
      })
      return { status: 'ok', message: `🎉 Đã nhận: ${list}. Đủ nâng tem lên cấp 10, tiến hóa chiêu và tiến hóa lên UR dạng VIP!` }
    }
    if (normalized === 'temmayman2026') {
      if (stateRef.current.giftcodeLuckyClaimed) return { status: 'claimed', message: 'Mã này đã nhận rồi — mỗi save chỉ nhận 1 lần thôi.' }
      // Bốc ngẫu nhiên đều trong từng bậc: N (white), R (green), SR (blue), SSR (purple).
      const rewards = (['white', 'green', 'blue', 'purple'] as Rarity[]).map((rarity) => {
        const pool = STAMPS.filter((s) => s.rarity === rarity)
        return pool[Math.floor(Math.random() * pool.length)]
      })
      const list = rewards.map((def) => `${def.name} (${RANK_LABEL[def.rarity]})`).join(', ')
      setState((prev) => {
        if (prev.giftcodeLuckyClaimed) return prev
        const collection = { ...prev.collection }
        for (const def of rewards) {
          const k = collKey(def.key, 1)
          collection[k] = (collection[k] ?? 0) + 1
        }
        return {
          ...prev, giftcodeLuckyClaimed: true, collection,
          toast: `Đã nhận giftcode may mắn: ${list}!`,
        }
      })
      return { status: 'ok', message: `🎉 Đã nhận 4 thẻ may mắn: ${list}. Vào Bộ tem xem nhé!` }
    }
    return { status: 'wrong', message: 'Mã không đúng, kiểm tra lại nhé.' }
  }, [])

  /* ---------- Kinh tế v40: cửa hàng ngọc / điểm danh / quét nhanh / tốc độ ---------- */

  /** Mua 1 món ở cửa hàng ngọc (v40). Kiểm tra đủ ngọc + giới hạn mua/ngày
   *  ở tầng game (UI đã chặn, đây là chốt cuối). Mua gói thẻ trả về key các
   *  món mở được để hiện modal kết quả; món khác trả về null. Không mua
   *  được (thiếu ngọc / hết lượt hôm nay) cũng trả về null và không đổi state. */
  const buyShopItem = useCallback((itemId: string): string[] | null => {
    const item = SHOP_ITEM_MAP[itemId]
    if (!item) return null
    const prev = stateRef.current
    const today = todayKey()
    if (prev.gems < item.priceGems) return null
    if (shopBoughtToday(prev.shopDate, prev.shopBought, itemId, today) >= item.dailyLimit) return null
    const shopBought = prev.shopDate === today ? { ...prev.shopBought } : {}
    shopBought[itemId] = (shopBought[itemId] ?? 0) + 1
    let next: GameState = { ...prev, gems: prev.gems - item.priceGems, shopDate: today, shopBought }
    let keys: string[] | null = null
    if (itemId === 'pack') {
      const rolled = rollPacksInto(next, 1)
      next = rolled.next
      keys = rolled.keys
      next = { ...next, toast: rolled.gotRare ? 'Đã mở gói thẻ từ cửa hàng! (Có tem hiếm!)' : 'Đã mở gói thẻ từ cửa hàng!' }
    } else if (itemId === 'coins') {
      next = { ...next, coins: next.coins + 200, toast: `Đã đổi ${item.priceGems} ngọc lấy 200 xu.` }
    } else if (itemId.startsWith('stone-')) {
      const el = itemId.slice('stone-'.length) as keyof GameState['materials']
      const amount = el === 'chaos' ? 3 : 5
      next = { ...next, materials: { ...next.materials, [el]: next.materials[el] + amount }, toast: `Đã mua ${item.name} bằng ${item.priceGems} ngọc.` }
    } else if (itemId === 'equip-box') {
      // v41: hộp trang bị 70% hiếm / 30% sử thi.
      const granted = grantEquip(next, rollEquip({ rare: 0.7, epic: 0.3 }))
      next = { ...granted.next, toast: `Mở hộp trang bị: nhận ${granted.label}!` }
    } else if (itemId.startsWith('mat-')) {
      const el = itemId.slice('mat-'.length)
      const matDef = MATERIAL_STAMPS.find((m) => m.materialElement === el)
      if (!matDef) return null
      const k = matKey(matDef.key)
      next = { ...next, collection: { ...next.collection, [k]: (next.collection[k] ?? 0) + 1 }, toast: `Đã mua ${item.name} bằng ${item.priceGems} ngọc.` }
    } else {
      return null
    }
    setState({ ...next, toastSeq: (next.toastSeq ?? 0) + 1 })
    return keys
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Nhận thưởng điểm danh hôm nay (v40, UI chỉ gọi khi đã đăng nhập).
   *  Chu kỳ 7 ngày: bỏ ngày thì đứng yên chờ, nhận đủ 7 thì hôm sau sang
   *  chu kỳ mới. Trả về ngày đã nhận + key gói mở được + tem hiếm (ngày 7)
   *  để modal hiện kết quả; hôm nay đã nhận rồi thì trả về null. */
  const claimLoginReward = useCallback((): { dayIndex: number; packKeys: string[]; stamp: StampDef | null } | null => {
    const prev = stateRef.current
    const today = todayKey()
    const { dayIndex, claimedToday, claimedCount } = loginRewardState(prev.loginClaimedInCycle, prev.loginLastClaimDate, today)
    if (claimedToday) return null
    const reward = LOGIN_REWARDS[dayIndex]
    let next: GameState = {
      ...prev,
      coins: prev.coins + (reward.coins ?? 0),
      gems: prev.gems + (reward.gems ?? 0),
      loginClaimedInCycle: claimedCount + 1,
      loginLastClaimDate: today,
    }
    if (reward.materialStamps) {
      const collection = { ...next.collection }
      for (let i = 0; i < reward.materialStamps; i++) {
        const m = MATERIAL_STAMPS[Math.floor(Math.random() * MATERIAL_STAMPS.length)]
        collection[matKey(m.key)] = (collection[matKey(m.key)] ?? 0) + 1
      }
      next = { ...next, collection }
    }
    let packKeys: string[] = []
    if (reward.packs) {
      const rolled = rollPacksInto(next, reward.packs)
      next = rolled.next
      packKeys = rolled.keys
    }
    let stamp: StampDef | null = null
    if (reward.rareStamp) {
      stamp = rollNewbieGift()
      const k = collKey(stamp.key, 1)
      next = { ...next, collection: { ...next.collection, [k]: (next.collection[k] ?? 0) + 1 } }
    }
    next = { ...next, toast: `Điểm danh ngày ${dayIndex + 1}: nhận ${reward.label}!` }
    setState({ ...next, toastSeq: (next.toastSeq ?? 0) + 1 })
    return { dayIndex, packKeys, stamp }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Quét nhanh màn đã qua (v40): nhận ngay 30% xu cày lại, không ngọc/đá,
   *  không tính thắng/nhiệm vụ tuần. `times` bị kẹp theo lượt quét còn lại
   *  hôm nay. Trả về số xu nhận được (0 = không quét được). */
  const sweepStage = useCallback((stageId: number, times: number): number => {
    const stage = STAGES.find((s) => s.id === stageId)
    if (!stage || stage.event) return 0
    const prev = stateRef.current
    if (stageId > prev.clearedStage) return 0
    const today = todayKey()
    const left = sweepsLeftToday(prev.sweepDate, prev.sweepUsed, today)
    const n = Math.min(Math.max(0, Math.floor(times)), left)
    if (n <= 0) return 0
    const coins = sweepCoins(stage) * n
    setState({
      ...prev,
      coins: prev.coins + coins,
      sweepDate: today,
      sweepUsed: (prev.sweepDate === today ? prev.sweepUsed : 0) + n,
      toast: `Quét nhanh màn ${stageId} x${n}: +${coins} xu.`,
      toastSeq: (prev.toastSeq ?? 0) + 1,
    })
    return coins
  }, [])

  /** Đổi tốc độ trận 1x/2x (v40), nhớ trong save. */
  const setBattleSpeed = useCallback((speed: 1 | 2) => {
    update((p) => (p.battleSpeed === speed ? null : { ...p, battleSpeed: speed }))
  }, [update])

  /** Kết quả đấu 5v5 (v105): cộng xu thưởng + đếm thắng/thua, toast rõ. */
  const applyBattle5v5Result = useCallback((win: boolean, coins: number) => {
    update((p) => ({
      ...p,
      coins: p.coins + coins,
      wins: p.wins + (win ? 1 : 0),
      losses: p.losses + (win ? 0 : 1),
      ...toastOf(p, win ? `Thắng 5v5! +${coins} xu.` : `Thua 5v5, nhận ${coins} xu an ủi.`),
    }))
  }, [update])

  const resetGame = useCallback(() => {
    const fresh = createGame()
    setState(fresh)
    saveGame(fresh)
  }, [])

  return { state, replaceState, notify, merge, setTeamSlot, switchTeam, renameTeam, equipItem, unequipItem, enhanceEquip, sellEquip, openPack, applyBattleResult, applyForestResult, consumeForestRun, resetGame, setLeader, enhance, evolve, feedEnhance, evolveRarity, dismantle, sacrificeEnhance, buildBuilding, upgradeBuilding, collectBuilding, setDefenseSlot, applyArenaResult, applyOnlineArenaResult, claimDailyChest, claimWeeklyMission, claimAchievement, dismantleAll, createCustomStamp, buyCustomCopy, deleteCustomStamp, toggleMute, claimNewbieGift, redeemGiftcode, buyShopItem, claimLoginReward, sweepStage, setBattleSpeed, applyBattle5v5Result }
}
export type GameApi = ReturnType<typeof useGame>
