import { useCallback, useEffect, useRef, useState } from 'react'
import { ONLINE_WIN_HONOUR } from '../lib/online'
import { ACHIEVEMENTS, BUILDING_MAP, CUSTOM_BUDGET, CUSTOM_MAX, CUSTOM_SPD_MIN, ENHANCE_MAX, EVOLVE_MAT_CHAOS, EVOLVE_MAT_SAME, EVOLVE_MIN_ENHANCE, HONOUR_MILESTONES, MATERIAL_STAMPS, MAX_STAGE_ID, PACK_COST, PITY_THRESHOLD, RANK_LABEL, SACRIFICE_COINS, STAMP_MAP, STAGES, WEEKLY_MISSIONS, buildingPending, buildingRate, buildingUpgradeCost, customPoints, customSkillCap, customSkillDesc, enhanceCost, evolveCost, materialFor, matKey, rollNewbieGift, rollPackItem, rollRareStamp, stampMapWith } from '../data/stamps'
import { achievementDone, createGame, loadGame, normalizeSave, saveGame, todayKey, weekKey } from './engine'
import type { BuildingKey, Element, GameState, Grade, Rarity, Role, SkillEffect, StampDef, TeamSlot } from './types'
import { collKey } from './types'

export function useGame() {
  const [state, setState] = useState<GameState>(() => loadGame() ?? createGame())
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
      return toast ? { ...next, toast } : next
    })
  }, [])

  /** Chỉ hiện thông báo, không đổi state — dùng khi kết quả bị máy chủ từ chối. */
  const notify = useCallback((msg: string) => update((p) => p, msg), [update])

  /** Thay toàn bộ state bằng save tải từ đám mây (đã chuẩn hóa về v7). */
  const replaceState = useCallback((next: GameState) => {
    const norm = normalizeSave(next)
    if (!norm) return
    setState({ ...norm, toast: 'Đã tải dữ liệu từ đám mây!' })
  }, [])

  const merge = useCallback((key: string, grade: Grade) => {
    if (grade >= 3) return
    update((p) => {
      const k = collKey(key, grade)
      if ((p.collection[k] ?? 0) < 3) return null
      const nextGrade = (grade + 1) as Grade
      return bumpWeekly({
        ...p,
        collection: {
          ...p.collection,
          [k]: p.collection[k] - 3,
          [collKey(key, nextGrade)]: (p.collection[collKey(key, nextGrade)] ?? 0) + 1,
        },
      }, 'w-merge')
    }, 'Ghép thành công! 3 tem bậc ' + grade + ' đã thành 1 tem bậc ' + (grade + 1) + '.')
  }, [update])

  const setTeamSlot = useCallback((index: number, slot: TeamSlot | null) => {
    update((p) => {
      const team = [...p.team] as (TeamSlot | null)[]
      while (team.length < 5) team.push(null)
      team[index] = slot
      return { ...p, team: team.slice(0, 5) }
    })
  }, [update])

  /** Mở gói 3 món: mỗi món 12% ra tem Nguyên liệu, còn lại ra tem chiến đấu bậc 1.
   *  Bảo hiểm: sau 9 gói không ra Tím/Cam, gói này chắc chắn có 1 tem Tím/Cam. */
  const openPack = useCallback((): string[] => {
    let got: string[] = []
    setState((prev) => {
      if (prev.coins < PACK_COST) return prev
      const items = [rollPackItem(), rollPackItem(), rollPackItem()]
      let gotRare = items.some((it) => it.kind === 'stamp' && (it.def.rarity === 'purple' || it.def.rarity === 'orange'))
      if (!gotRare && (prev.pity ?? 0) >= PITY_THRESHOLD) {
        items[0] = { kind: 'stamp', def: rollRareStamp() }
        gotRare = true
      }
      got = items.map((it) => it.kind === 'material' ? matKey(it.def.key) : it.def.key)
      const collection = { ...prev.collection }
      items.forEach((it) => {
        const k = it.kind === 'material' ? matKey(it.def.key) : collKey(it.def.key, 1)
        collection[k] = (collection[k] ?? 0) + 1
      })
      return bumpWeekly({
        ...prev, coins: prev.coins - PACK_COST, collection,
        pity: gotRare ? 0 : (prev.pity ?? 0) + 1, packsOpened: (prev.packsOpened ?? 0) + 1,
        toast: gotRare ? 'Đã mở 3 tem mới! (Có tem hiếm!)' : 'Đã mở 3 tem mới!',
      }, 'w-open-packs')
    })
    return got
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
        coins: p.coins - cost.coins,
        materials: { ...p.materials, [element]: p.materials[element] - 1, chaos: p.materials.chaos - cost.chaos },
        enhance: { ...p.enhance, [k]: level + 1 },
      }, 'w-enhance')
    }, 'Cường hóa thành công! +7% chỉ số.')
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
        coins: p.coins - SACRIFICE_COINS,
        collection: { ...p.collection, [matKey(useKey)]: p.collection[matKey(useKey)] - 1 },
        enhance: { ...p.enhance, [k]: level + 1 },
      }, 'w-enhance')
    }, 'Đã hiến tem Nguyên liệu! +1 cấp cường hóa.')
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
      return {
        ...p,
        coins: p.coins - cost.coins, gems: p.gems - cost.gems,
        materials: { ...p.materials, chaos: p.materials.chaos - cost.chaos },
        collection: { ...p.collection, [sameKey]: p.collection[sameKey] - EVOLVE_MAT_SAME, [chaosKey]: p.collection[chaosKey] - EVOLVE_MAT_CHAOS },
        evolved: { ...p.evolved, [k]: true },
      }
    }, 'Tiến hóa thành công! Kỹ năng mới + hình mới đã mở.')
  }, [update])

  /** Tách 1 tem thừa (còn ít nhất 1 tem sau khi tách) thành 1 đá cùng hệ + 20 xu. */
  const dismantle = useCallback((key: string, grade: Grade) => {
    update((p) => {
      const k = collKey(key, grade)
      if ((p.collection[k] ?? 0) < 2) return null
      const element = lookupDef(p, key).element as Element
      return {
        ...p,
        coins: p.coins + 20,
        collection: { ...p.collection, [k]: p.collection[k] - 1 },
        materials: { ...p.materials, [element]: p.materials[element] + 1 },
      }
    }, 'Đã tách tem thừa thành 1 đá nguyên liệu!')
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
        collection[collKey('de-vuong-sam', 1)] = (collection[collKey('de-vuong-sam', 1)] ?? 0) + 1
        for (const mk of ['ngoc-nuoc', 'ngoc-lua', 'ngoc-set', 'ngoc-hon-mang']) {
          collection[matKey(mk)] = (collection[matKey(mk)] ?? 0) + 1
        }
        return bumpWeekly({
          ...p, coins: p.coins + stage.rewardCoins, gems: p.gems + stage.rewardGems, materials,
          wins: p.wins + 1, collection, eventClearedDate: todayKey(),
          toast: `Thắng Chinh Phạt Siêu Siêu Hiếm! +${stage.rewardCoins} xu, +${stage.rewardGems} ngọc, 1 tem Đế Vương Sấm Sét + 4 tem Nguyên liệu.`,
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
      return bumpWeekly({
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
    })
  }, [update])

  /* ---------- Quân trại ---------- */
  const buildBuilding = useCallback((key: BuildingKey) => {
    update((p) => {
      const b = p.camp[key]
      const def = BUILDING_MAP[key]
      if (b.level > 0 || p.coins < def.buildCoins || p.gems < def.buildGems) return null
      return {
        ...p, coins: p.coins - def.buildCoins, gems: p.gems - def.buildGems,
        camp: { ...p.camp, [key]: { level: 1, lastCollected: Date.now() } },
      }
    }, 'Đã xây xong! Công trình bắt đầu tích tài nguyên.')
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
      }
    }, 'Đã nâng cấp công trình!')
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
      if (def.produces === 'coins') return { ...next, coins: p.coins + amount }
      if (def.produces === 'gems') return { ...next, gems: p.gems + amount }
      const collection = { ...p.collection }
      for (let i = 0; i < amount; i++) {
        const m = Math.random() < 0.1 ? MATERIAL_STAMPS[3] : MATERIAL_STAMPS[Math.floor(Math.random() * 3)]
        collection[matKey(m.key)] = (collection[matKey(m.key)] ?? 0) + 1
      }
      return { ...next, collection }
    }, 'Đã thu hoạch tài nguyên từ quân trại!')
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
      return { ...p, coins: p.coins + coins, gems: p.gems + gems, collection, dailyChestDate: todayKey(), toast: '' }
    }, 'Đã mở rương ngày!')
  }, [update])

  /* ---------- Tách tất cả tem thừa ---------- */
  const dismantleAll = useCallback(() => {
    update((p) => {
      const reserve: Record<string, number> = {}
      const countSlot = (s: TeamSlot | null) => { if (s) reserve[collKey(s.key, s.grade)] = (reserve[collKey(s.key, s.grade)] ?? 0) + 1 }
      p.team.forEach(countSlot)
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
      return { ...p, collection, materials, coins: p.coins + gainedCoins }
    }, 'Đã tách tem thừa thành đá và xu!')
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
      (!input.art || (input.art.startsWith('data:image/') && input.art.length <= 90000))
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
        skillName, skillDesc: customSkillDesc(input.skillEffect, input.skillMult),
        skillEffect: input.skillEffect, skillMult: input.skillMult, energyCost: input.energyCost,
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
      const inUse = [...p.team, ...p.defenseTeam].some((s) => s?.key === key) || p.leader?.key === key
      if (inUse) return null
      const collection = { ...p.collection }
      const enhance = { ...p.enhance }
      const evolved = { ...p.evolved }
      for (const grade of [1, 2, 3] as Grade[]) {
        delete collection[collKey(key, grade)]
        delete enhance[collKey(key, grade)]
        delete evolved[collKey(key, grade)]
      }
      return { ...p, customStamps: p.customStamps.filter((c) => c.key !== key), collection, enhance, evolved }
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

  const resetGame = useCallback(() => {
    const fresh = createGame()
    setState(fresh)
    saveGame(fresh)
  }, [])

  return { state, replaceState, notify, merge, setTeamSlot, openPack, applyBattleResult, resetGame, setLeader, enhance, evolve, dismantle, sacrificeEnhance, buildBuilding, upgradeBuilding, collectBuilding, setDefenseSlot, applyArenaResult, applyOnlineArenaResult, claimDailyChest, claimWeeklyMission, claimAchievement, dismantleAll, createCustomStamp, buyCustomCopy, deleteCustomStamp, toggleMute, claimNewbieGift }
}
export type GameApi = ReturnType<typeof useGame>
