import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeftRight, Coins, Gem, Hammer, Sparkles, X, Trophy, Play, Heart, Zap, Swords, Map as MapIcon } from 'lucide-react'
import {
  BUILDINGS, BUILDING_MAX_LEVEL, CUSTOM_CREATE_COINS, CUSTOM_EMOJIS, CUSTOM_GRADIENTS, CUSTOM_MAX,
  ELEMENT_COLOR, ELEMENT_ICON, ELEMENT_LABEL, ENHANCE_MAX, EVOLVE_MAT_CHAOS, EVOLVE_MAT_SAME, EVOLVE_MIN_ENHANCE, HONOUR_MILESTONES, HONOUR_TO_UNLOCK_STAGE8, MAX_STAGE_ID, MATERIAL_LABEL,
  ACHIEVEMENTS, CHAPTERS, CLASS_DESC, MATERIAL_STAMPS, MATERIAL_STAMP_MAP, RANK_LABEL, RANK_NAME, RARITY_BORDER, RARITY_LABEL, RARITY_ORDER, ROLE_LABEL,
  SACRIFICE_COINS, STAMP_MAP, STAGES, PACK_COST, WEEKLY_MISSIONS, allStampsWith, buildingPending, buildingRate, buildingUpgradeCost, chapterOf, enhanceCost, enhanceMult, evolveCost, gradeMult, gradeStars, matKey, materialFor, rivalsForDay, stampMapWith,
} from './data/stamps'
import { achievementDone, aiChoose, applyAction, applySwapUnits, battleWinner, makeUnit, startTurn, todayKey, weekKey, SAVE_KEY } from './game/engine'
import { playAttack, playClick, playCoin, playHit, playLose, playSkill, playWin, setSoundMuted } from './game/sound'
import { useGame, type GameApi } from './game/useGame'
import type { BattleUnit, Element, GameState, Grade, Rarity, Role, SkillEffect, StampDef } from './game/types'
import { activeUnit, collKey } from './game/types'
import { StampCard } from './components/StampCard'
import { AuthPanel } from './components/AuthPanel'
import { ONLINE_ENABLED, supabase } from './lib/supabase'
import { ONLINE_WIN_COINS, ONLINE_WIN_HONOUR, downloadSave, ensureProfile, fetchLeaderboard, fetchMyDisplayName, fetchOpponents, fetchRecentBattles, fetchSessionUser, onAuthChange, recordOnlineBattle, signOut, uploadSave, type BattleRow, type LeaderboardRow, type OnlineUser, type OpponentProfile } from './lib/online'
import { ParticleBurst } from './components/ParticleBurst'
import FallingParticles from './components/FallingParticles'
import snowflake1 from './assets/effects/snowflake-1.svg'
import snowflake2 from './assets/effects/snowflake-2.svg'
import snowflake3 from './assets/effects/snowflake-3.svg'
import { DISCONNECT_GRACE_SECONDS, LIVE_LOSE_HONOUR, LIVE_WIN_HONOUR, TURN_SECONDS, buildLiveUnits, buildTeamSnapshot, findLiveMatch, leaveLiveQueue, openLiveChannel, recordLiveResult, sendLiveAction, type LiveActionMsg, type LiveMatchRow, type LiveTag } from './lib/live'
import { acceptDirectMatch, cancelDirectMatch, cancelFriendRequest, createDirectMatch, fetchFriendships, fetchProfilesByIds, getDirectMatch, openFriendsPresence, openInviteChannel, removeFriend, respondFriendRequest, searchPlayers, sendFriendRequest, sendInvite, type FriendProfile, type FriendshipRow, type InviteMsg } from './lib/friends'
import { verifyBattle } from './lib/verify'
import type { VerifiedAction } from './lib/verify'
import bgIslandImg from './assets/bg-island.webp'
/* Nền cảnh riêng từng trang (v19): ảnh vẽ theo hướng C, mỗi trang một cảnh trong thế giới phép thuật. */
import bgGateImg from './assets/scenes/bg-gate.webp'
import bgLobbyImg from './assets/scenes/bg-lobby.webp'
import bgCollectionImg from './assets/scenes/bg-collection.webp'
import bgTeamImg from './assets/scenes/bg-team.webp'
import bgUpgradeImg from './assets/scenes/bg-upgrade.webp'
import bgCampImg from './assets/scenes/bg-camp.webp'
import bgArenaImg from './assets/scenes/bg-arena.webp'
import bgMakerImg from './assets/scenes/bg-maker.webp'

type Page = 'lobby' | 'collection' | 'team' | 'upgrade' | 'camp' | 'arena' | 'maker' | 'map' | 'friends'
/** Đã qua cổng đăng nhập (tài khoản hoặc chơi khách) thì nhớ, lần sau mở game vào thẳng sảnh. */
const GUEST_KEY = 'temPhepThuatSolo_guest_v1'
/** Nền cảnh theo trang (v19): bản đồ giữ cảnh đảo của riêng nó, trận đấu giữ sân đảo bay. */
const PAGE_BG: Record<Page, string | null> = {
  lobby: bgLobbyImg, collection: bgCollectionImg, team: bgTeamImg, upgrade: bgUpgradeImg,
  camp: bgCampImg, arena: bgArenaImg, maker: bgMakerImg, map: null, friends: bgLobbyImg,
}
/** Ảnh bông tuyết cho hiệu ứng rơi phủ toàn game (FallingParticles bọc ở App và LoginGate). */
const SNOW_IMAGES = [snowflake1, snowflake2, snowflake3]
const fmt = (n: number) => n.toLocaleString('vi-VN')

interface BattleState {
  stageId: number
  units: BattleUnit[]
  round: number
  log: string[]
  winner: 'player' | 'enemy' | null
  /** Trận đấu trường: không tính vào tiến trình màn, thưởng danh vọng. */
  arena?: { rivalIdx: number; rivalName: string; honour: number; coins: number; online?: { defenderId: string; defenderName: string } }
}

export default function App() {
  const g = useGame()
  const { state } = g
  const [page, setPage] = useState<Page>('lobby')
  const [upgradeSub, setUpgradeSub] = useState<'merge' | 'enhance'>('enhance')
  /** Modal chi tiết tem (v20): bấm vào thẻ bất kỳ để mở, bấm nền/x để đóng. */
  const [detailStamp, setDetailStamp] = useState<{ def: StampDef; grade: Grade } | null>(null)
  /** Modal hồ sơ pháp sư (v20): mở từ nút 📜 Hồ sơ ở sảnh. */
  const [showProfile, setShowProfile] = useState(false)
  const [entered, setEntered] = useState<boolean>(() => {
    try { return localStorage.getItem(GUEST_KEY) === '1' } catch { return false }
  })
  const [authChecked, setAuthChecked] = useState(false)
  const [mapChapter, setMapChapter] = useState(chapterOf(state.unlockedStage))
  // Mở được chương mới thì tự chuyển sang chương đó.
  useEffect(() => {
    const c = chapterOf(state.unlockedStage)
    if (c > mapChapter) setMapChapter(c)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.unlockedStage])
  const [elementFilter, setElementFilter] = useState<string>('all')
  const [packResult, setPackResult] = useState<string[] | null>(null)
  const [battle, setBattle] = useState<BattleState | null>(null)
  const [fx, setFx] = useState<{ uid: string; text: string; id: number } | null>(null)
  const [skillFx, setSkillFx] = useState<{ actorUid: string; targetUid: string | null; skillName: string; element: Element; effect: SkillEffect; id: number } | null>(null)
  const [turnStarted, setTurnStarted] = useState<string>('')
  const resultApplied = useRef(false)
  const fxTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Ref trạng thái trận mới nhất: doAction tính toán ngoài updater của setState,
  // tránh gọi setState lồng nhau trong updater (React có thể gọi updater 2 lần,
  // làm hiệu ứng skill bị nhân đôi / chớp tắt).
  const battleRef = useRef<BattleState | null>(null)
  useEffect(() => { battleRef.current = battle }, [battle])
  /** Log nước đi của đội mình — gửi lên máy chủ để chạy lại trận đấu, chống gian lận. */
  const actionLogRef = useRef<VerifiedAction[]>([])
  const mainRef = useRef<HTMLElement | null>(null)

  /* ---------- Chế độ online (Supabase): tài khoản + lưu đám mây + PvP ---------- */
  const [onlineUser, setOnlineUser] = useState<OnlineUser | null>(null)
  const [onlineName, setOnlineName] = useState('')
  const [syncNote, setSyncNote] = useState('')
  const [syncBusy, setSyncBusy] = useState(false)
  const [opponents, setOpponents] = useState<OpponentProfile[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([])
  const [recentBattles, setRecentBattles] = useState<BattleRow[]>([])
  const lastUploadedRef = useRef('')
  const lastOnlineOppRef = useRef<OpponentProfile | null>(null)
  const stateRef = useRef(state)
  useEffect(() => { stateRef.current = state }, [state])
  const handledOnlineUserRef = useRef<string | null>(null)

  const refreshOnlineLists = useCallback(async (userId: string, honour: number) => {
    const [opps, board, battles] = await Promise.all([
      fetchOpponents(userId, honour),
      fetchLeaderboard(),
      fetchRecentBattles(userId),
    ])
    setOpponents(opps)
    setLeaderboard(board)
    setRecentBattles(battles)
  }, [])

  /** Đăng nhập xong: tải save đám mây về (nếu có), chưa có thì tải save máy này lên. */
  const handleOnlineLogin = useCallback(async (user: OnlineUser, nameFromForm: string) => {
    if (handledOnlineUserRef.current === user.id) return
    handledOnlineUserRef.current = user.id
    setOnlineUser(user)
    setEntered(true)
    const cloud = await downloadSave(user.id)
    if (cloud) {
      try {
        const raw = localStorage.getItem(SAVE_KEY)
        if (raw) localStorage.setItem(SAVE_KEY + '_backup', raw)
      } catch { /* bỏ qua */ }
      lastUploadedRef.current = JSON.stringify(cloud.save)
      g.replaceState(cloud.save)
      setOnlineName(cloud.displayName || nameFromForm || user.email)
      setSyncNote('Đã tải dữ liệu từ đám mây (bản lưu trên máy này đã sao lưu).')
      refreshOnlineLists(user.id, cloud.save.honour)
    } else {
      const name = nameFromForm || user.email.split('@')[0]
      await ensureProfile(user.id, name)
      const err = await uploadSave(user.id, name, stateRef.current)
      lastUploadedRef.current = JSON.stringify(stateRef.current)
      setOnlineName(name)
      setSyncNote(err ? 'Chưa tải lên được: ' + err : 'Đã tải dữ liệu trên máy này lên đám mây.')
      refreshOnlineLists(user.id, stateRef.current.honour)
    }
  }, [g, refreshOnlineLists])

  // Khôi phục phiên đăng nhập khi mở game (Supabase lưu session trong trình duyệt).
  useEffect(() => {
    if (!ONLINE_ENABLED) { setAuthChecked(true); return }
    let cancelled = false
    fetchSessionUser().then(async (u) => {
      if (cancelled) return
      if (!u) { setAuthChecked(true); return }
      const name = await fetchMyDisplayName(u.id)
      await handleOnlineLogin(u, name)
      if (!cancelled) setAuthChecked(true)
    })
    const off = onAuthChange((u) => {
      if (!u) {
        handledOnlineUserRef.current = null
        setOnlineUser(null)
        setOnlineName('')
        setOpponents([])
        setLeaderboard([])
        setRecentBattles([])
        setSyncNote('')
      }
    })
    return () => { cancelled = true; off() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Đang đăng nhập thì tự đồng bộ save lên đám mây sau mỗi thay đổi (chờ 2.5 giây).
  useEffect(() => {
    if (!onlineUser) return
    const t = setTimeout(async () => {
      const json = JSON.stringify(state)
      if (json === lastUploadedRef.current) return
      lastUploadedRef.current = json
      const err = await uploadSave(onlineUser.id, onlineName || onlineUser.email, state)
      setSyncNote(err ? 'Đồng bộ thất bại: ' + err : 'Đã đồng bộ lên đám mây.')
    }, 2500)
    return () => clearTimeout(t)
  }, [state, onlineUser, onlineName])

  const handleOnlineLogout = useCallback(() => {
    handledOnlineUserRef.current = null
    setOnlineUser(null)
    setOnlineName('')
    setOpponents([])
    setLeaderboard([])
    setRecentBattles([])
    setSyncNote('')
    try { localStorage.removeItem(GUEST_KEY) } catch { /* bỏ qua */ }
    setEntered(false)
    setPage('lobby')
  }, [])

  /** Vào chơi thử không cần tài khoản (dùng khi chưa có Supabase hoặc chưa muốn đăng ký). */
  const enterGuest = useCallback(() => {
    try { localStorage.setItem(GUEST_KEY, '1') } catch { /* bỏ qua */ }
    setEntered(true)
  }, [])

  /** Thoát về màn đăng nhập (đăng xuất nếu đang đăng nhập). */
  const exitToGate = useCallback(async () => {
    if (onlineUser) { try { await signOut() } catch { /* bỏ qua */ } }
    handleOnlineLogout()
  }, [onlineUser, handleOnlineLogout])

  const handleCloudUpload = useCallback(async () => {
    if (!onlineUser) return
    setSyncBusy(true)
    const err = await uploadSave(onlineUser.id, onlineName || onlineUser.email, stateRef.current)
    lastUploadedRef.current = JSON.stringify(stateRef.current)
    setSyncNote(err ? 'Tải lên thất bại: ' + err : 'Đã lưu dữ liệu lên đám mây.')
    setSyncBusy(false)
  }, [onlineUser, onlineName])

  const handleCloudDownload = useCallback(async () => {
    if (!onlineUser) return
    setSyncBusy(true)
    const cloud = await downloadSave(onlineUser.id)
    if (cloud) {
      try {
        const raw = localStorage.getItem(SAVE_KEY)
        if (raw) localStorage.setItem(SAVE_KEY + '_backup', raw)
      } catch { /* bỏ qua */ }
      lastUploadedRef.current = JSON.stringify(cloud.save)
      g.replaceState(cloud.save)
      setSyncNote('Đã tải dữ liệu từ đám mây (bản lưu trên máy này đã sao lưu).')
    } else {
      setSyncNote('Đám mây chưa có dữ liệu nào để tải.')
    }
    setSyncBusy(false)
  }, [onlineUser, g])
  // Vào trận thì cuộn lên đầu để thấy ngay 2 dãy 5 thành viên ở trên trận.
  useEffect(() => { if (battle) mainRef.current?.scrollTo({ top: 0 }) }, [battle])

  // --- Đấu trực tiếp: phòng chờ + ghép trận ---
  const [liveQueueing, setLiveQueueing] = useState(false)
  const [liveSession, setLiveSession] = useState<{ match: LiveMatchRow; myTag: LiveTag } | null>(null)
  useEffect(() => { if (liveSession) mainRef.current?.scrollTo({ top: 0 }) }, [liveSession])
  useEffect(() => {
    if (!liveQueueing || !onlineUser) return
    let cancelled = false
    const snap = buildTeamSnapshot(stateRef.current, onlineName || onlineUser.email)
    const poll = async () => {
      try {
        const m = await findLiveMatch(snap)
        if (cancelled) return
        if (m) {
          setLiveSession({ match: m, myTag: m.player1_id === onlineUser.id ? 'p1' : 'p2' })
          setLiveQueueing(false)
        }
      } catch { /* lỗi mạng: lần poll sau thử lại */ }
    }
    void poll()
    const t = setInterval(() => { void poll() }, 2000)
    return () => { cancelled = true; clearInterval(t) }
  }, [liveQueueing, onlineUser, onlineName])
  const cancelLiveQueue = () => {
    setLiveQueueing(false)
    void leaveLiveQueue().catch(() => {})
  }

  /* ---------- Bạn bè: kênh nhận lời mời đấu trực tiếp ---------- */
  const [incomingInvite, setIncomingInvite] = useState<InviteMsg | null>(null)
  const [inviteWaiting, setInviteWaiting] = useState<{ matchId: string; friendName: string } | null>(null)
  const liveSessionRef = useRef(liveSession)
  useEffect(() => { liveSessionRef.current = liveSession }, [liveSession])
  useEffect(() => {
    if (!onlineUser) return
    const close = openInviteChannel(onlineUser.id, {
      onInvite: (msg) => {
        // Chỉ nhận lời mời khi đang rảnh (không đấu, không chờ trận).
        if (battleRef.current || liveSessionRef.current) return
        setIncomingInvite(msg)
      },
      onAccepted: async (msg) => {
        // Mình là người mời: lấy trận đầy đủ rồi vào trận (mình là p1).
        const { match } = await getDirectMatch(msg.match_id)
        if (match && match.player2_snapshot) {
          setInviteWaiting(null)
          setLiveSession({ match, myTag: 'p1' })
          setPage('arena')
        }
      },
      onDeclined: (msg) => {
        setInviteWaiting(null)
        g.notify(`${msg.from_name} đã từ chối lời mời đấu.`)
      },
    })
    return close
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlineUser])
  // Lời mời gửi đi quá 60 giây không ai trả lời thì tự hủy trận chờ.
  useEffect(() => {
    if (!inviteWaiting) return
    const t = setTimeout(() => {
      void cancelDirectMatch(inviteWaiting.matchId)
      setInviteWaiting(null)
      g.notify('Hết 60 giây chờ, lời mời đấu đã hủy.')
    }, 60000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inviteWaiting])

  const acceptIncomingInvite = async () => {
    if (!incomingInvite || !onlineUser) return
    const snap = buildTeamSnapshot(stateRef.current, onlineName || onlineUser.email)
    const { match, error } = await acceptDirectMatch(incomingInvite.match_id, snap)
    if (match && match.player2_snapshot) {
      setIncomingInvite(null)
      setLiveSession({ match, myTag: 'p2' })
      setPage('arena')
    } else {
      g.notify(`Không vào được trận: ${error ?? 'lời mời đã hết hạn.'}`)
      setIncomingInvite(null)
    }
  }
  const declineIncomingInvite = async () => {
    if (!incomingInvite || !onlineUser) return
    await sendInvite(incomingInvite.from_id, 'declined', { kind: 'declined', from_id: onlineUser.id, from_name: onlineName || onlineUser.email, match_id: incomingInvite.match_id })
    setIncomingInvite(null)
  }

  const ownedGroups = useMemo(() => {
    const groups: { key: string; grade: Grade; count: number }[] = []
    Object.entries(state.collection).forEach(([k, count]) => {
      if (count <= 0 || k.startsWith('mat|')) return
      const [key, gr] = k.split('|')
      groups.push({ key, grade: Number(gr) as Grade, count })
    })
    return groups
  }, [state.collection])

  /** Đã nhận thưởng sự kiện hôm nay chưa (1 lần/ngày). */
  const eventClearedToday = state.eventClearedDate === todayKey()
  /** Tem gốc + tem tự tạo: tra cứu và hiển thị chung một bảng. */
  const allStamps = useMemo(() => allStampsWith(state.customStamps), [state.customStamps])
  const defsMap = useMemo(() => stampMapWith(state.customStamps), [state.customStamps])
  /** Đồng hồ cho số tài nguyên chờ thu hoạch ở tab Quân trại (làm mới mỗi 10 giây). */
  const [nowTick, setNowTick] = useState(() => Date.now())
  useEffect(() => {
    if (page !== 'camp') return
    const t = setInterval(() => setNowTick(Date.now()), 10000)
    return () => clearInterval(t)
  }, [page])
  useEffect(() => { setSoundMuted(state.muted) }, [state.muted])

  /** Các ô đội hình đang có tem thật trong kho. Thứ tự ô = thứ tự ra trận. */
  const teamSlotsOwned = useMemo(() => {
    return (state.team ?? []).filter((s): s is NonNullable<typeof s> => !!s && (state.collection[collKey(s.key, s.grade)] ?? 0) > 0)
  }, [state])

  /** Chỉ 2 nhân vật đang ra trận được đánh: mỗi bên 1 tem còn sống đầu tiên. */
  const aliveSorted = useMemo(() => {
    if (!battle) return []
    const actives = [activeUnit(battle.units, 'player'), activeUnit(battle.units, 'enemy')].filter(Boolean) as BattleUnit[]
    return [...actives].sort((a, b) => b.spd - a.spd)
  }, [battle])
  const currentActor = useMemo(() => {
    if (!battle || battle.winner) return null
    return aliveSorted.find((u) => !u.acted) ?? null
  }, [battle, aliveSorted])

  useEffect(() => {
    if (!battle || !currentActor || turnStarted === currentActor.uid) return
    setTurnStarted(currentActor.uid)
    const res = startTurn(battle.units, currentActor.uid)
    if (res.events.length) {
      setBattle((b) => b ? { ...b, units: res.units, log: [...b.log, ...res.events.map((e) => e.text)] } : b)
    }
  }, [battle, currentActor, turnStarted])

  useEffect(() => {
    if (!battle || battle.winner || currentActor) return
    if (!battle.units.some((u) => u.hp > 0)) return
    const t = setTimeout(() => {
      setBattle((b) => {
        if (!b) return b
        const actives = new Set([activeUnit(b.units, 'player')?.uid, activeUnit(b.units, 'enemy')?.uid].filter(Boolean))
        const units = b.units.map((u) => actives.has(u.uid) ? { ...u, acted: false, energy: Math.min(3, u.energy + 1) } : { ...u, acted: true })
        return { ...b, units, round: b.round + 1, log: [...b.log, `— Vòng ${b.round + 1} —`] }
      })
      setTurnStarted('')
    }, 500)
    return () => clearTimeout(t)
  }, [battle, currentActor])

  useEffect(() => {
    if (!battle || resultApplied.current) return
    // Thắng/thua có thể đã được ghi sẵn trong battle.winner bởi doAction (đòn kết liễu),
    // nên không được bỏ qua khi winner đã có: vẫn phải ghi kết quả 1 lần duy nhất.
    const w = battle.winner ?? battleWinner(battle.units)
    if (w) {
      resultApplied.current = true
      if (!battle.winner) setBattle((b) => b ? { ...b, winner: w } : b)
      if (w === 'player') playWin(); else playLose()
      if (battle.arena?.online) {
        const defenderId = battle.arena.online.defenderId
        const defenderName = battle.arena.online.defenderName
        const won = w === 'player'
        void (async () => {
          // Chống gian lận: máy chủ chạy lại trận từ log nước đi rồi mới cộng điểm.
          const v = await verifyBattle({
            kind: 'async',
            defenderId,
            winnerId: won ? onlineUser?.id ?? '' : defenderId,
            attackTeam: stateRef.current.team,
            actions: actionLogRef.current,
          })
          if (v.ok) {
            g.applyOnlineArenaResult(won, v.honour, ONLINE_WIN_COINS, defenderName)
            if (onlineUser) refreshOnlineLists(onlineUser.id, v.honour)
          } else if (v.notDeployed) {
            // Function chưa deploy: ghi theo cách cũ + cảnh báo rõ (chưa chống gian lận).
            const r = await recordOnlineBattle(defenderId, won)
            g.applyOnlineArenaResult(won, r.honour ?? null, ONLINE_WIN_COINS, defenderName,
              r.error ?? 'Máy chủ xác minh chưa triển khai — kết quả ghi theo cách cũ, chưa chống gian lận.')
            if (onlineUser) refreshOnlineLists(onlineUser.id, r.honour ?? stateRef.current.honour)
          } else {
            // Máy chủ từ chối: không cộng điểm, không đếm thắng/thua.
            g.notify(`Kết quả chưa được xác minh: ${v.error} Danh vọng không thay đổi.`)
          }
        })()
      } else if (battle.arena) g.applyArenaResult(w === 'player', battle.arena.honour, battle.arena.coins, battle.arena.rivalName)
      else g.applyBattleResult(w === 'player', battle.stageId)
    }
  }, [battle, g])

  useEffect(() => {
    if (!battle || !currentActor || currentActor.side !== 'enemy' || battle.winner) return
    const t = setTimeout(() => {
      const choice = aiChoose(battle.units, currentActor.uid)
      doAction(currentActor.uid, choice.targetUid, choice.useSkill)
    }, 900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle, currentActor])

  function showFx(uid: string, text: string) {
    setFx({ uid, text, id: Date.now() })
    if (fxTimer.current) clearTimeout(fxTimer.current)
    fxTimer.current = setTimeout(() => setFx(null), 900)
  }

  const skillTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  function showSkillFx(actor: BattleUnit, targetUid: string | null) {
    setSkillFx({ actorUid: actor.uid, targetUid, skillName: actor.skillName, element: actor.element, effect: actor.skillEffect, id: Date.now() })
    if (skillTimer.current) clearTimeout(skillTimer.current)
    skillTimer.current = setTimeout(() => setSkillFx(null), 1200)
  }

  function doAction(actorUid: string, targetUid: string | null, useSkill: boolean) {
    const b = battleRef.current
    if (!b) return
    const actor = b.units.find((u) => u.uid === actorUid)
    if (useSkill) playSkill(); else playAttack()
    const res = applyAction(b.units, actorUid, targetUid, useSkill)
    if (useSkill && actor) showSkillFx(actor, actor.skillEffect === 'heal' || actor.skillEffect === 'shield' ? actorUid : targetUid)
    const dmgEvent = res.events.find((e) => e.kind === 'skill' || e.kind === 'attack' || e.kind === 'heal')
    if (dmgEvent) {
      const txt = dmgEvent.kind === 'heal' ? `+${dmgEvent.amount}` : `-${dmgEvent.amount}`
      showFx(dmgEvent.targetUid ?? actorUid, txt)
      if (dmgEvent.kind !== 'heal') playHit()
    }
    if (actor?.side === 'player') actionLogRef.current.push({ kind: 'act', actorUid, targetUid, useSkill })
    const winner = battleWinner(res.units)
    const enterLogs: string[] = (['player', 'enemy'] as const).flatMap((side) => {
      const before = activeUnit(b.units, side)
      const after = activeUnit(res.units, side)
      return before && after && before.uid !== after.uid ? [`${after.name} ra trận thay ${before.name}!`] : []
    })
    setBattle({ ...b, units: res.units, log: [...b.log, ...res.events.map((e) => e.text), ...enterLogs].slice(-30), winner: winner ?? b.winner })
    setTurnStarted('')
  }

  function startBattle(stageId: number) {
    if (teamSlotsOwned.length === 0) return
    const stage = STAGES.find((s) => s.id === stageId)!
    // Sự kiện chỉ đánh được 1 lần/ngày.
    if (stage.event === 'siege' && eventClearedToday) return
    // Tử Thần Trận (màn 8) cần 100 danh vọng đấu trường, trừ khi đã qua màn 8 trước đây.
    if (stage.id === 8 && state.honour < HONOUR_TO_UNLOCK_STAGE8 && state.clearedStage < 8) return
    const leaderElement = state.leader ? defsMap[state.leader.key].element : null
    const rawUnits = [
      ...teamSlotsOwned.map((s, i) => makeUnit('player', s, i, {
        enhanceLevel: state.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!state.evolved[collKey(s.key, s.grade)],
        leaderElement,
        isLeader: !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade,
      }, defsMap)),
      ...stage.team.map((s, i) => makeUnit('enemy', s, i, { boss: !!stage.boss })),
    ]
    // Chỉ tem đầu mỗi bên được đánh ở vòng 1, các tem còn lại chờ trên ghế dự bị.
    const firstUids = new Set([activeUnit(rawUnits, 'player')?.uid, activeUnit(rawUnits, 'enemy')?.uid].filter(Boolean))
    const units = rawUnits.map((u) => firstUids.has(u.uid) ? u : { ...u, acted: true })
    resultApplied.current = false
    actionLogRef.current = []
    setBattle({ stageId, units, round: 1, log: [`Trận 5 đấu 5 bắt đầu! ${stage.name}.`, 'Mỗi bên 5 tem, đánh tuần tự — hết máu thì tem tiếp theo ra trận.', 'Tem tốc độ cao đánh trước.'], winner: null })
    setTurnStarted('')
    setPage('map')
  }

  /** Trận đấu trường với đối thủ giả lập: đội bạn đánh đội thủ của đối thủ. */
  function startArenaBattle(rivalIdx: number) {
    if (teamSlotsOwned.length === 0) return
    const rival = rivalsForDay(todayKey())[rivalIdx]
    if (!rival) return
    const leaderElement = state.leader ? defsMap[state.leader.key].element : null
    const defenseFull = state.defenseTeam.filter(Boolean).length >= 5
    const rawUnits = [
      ...teamSlotsOwned.map((s, i) => makeUnit('player', s, i, {
        enhanceLevel: state.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!state.evolved[collKey(s.key, s.grade)],
        leaderElement,
        isLeader: !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade,
      }, defsMap)),
      ...rival.team.map((s, i) => makeUnit('enemy', s, i, {})),
    ]
    // Đội thủ đủ 5 tem: trại vững chắc, cả đội bạn +10% HP trong trận đấu trường.
    const units0 = defenseFull
      ? rawUnits.map((u) => u.side === 'player' ? { ...u, maxHp: Math.round(u.maxHp * 1.1), hp: Math.round(u.hp * 1.1) } : u)
      : rawUnits
    const firstUids = new Set([activeUnit(units0, 'player')?.uid, activeUnit(units0, 'enemy')?.uid].filter(Boolean))
    const units = units0.map((u) => firstUids.has(u.uid) ? u : { ...u, acted: true })
    resultApplied.current = false
    actionLogRef.current = []
    setBattle({ stageId: 0, units, round: 1, log: [`Đấu trường! Bạn thách đấu ${rival.name} (${rival.title}).`, 'Thắng để nhận danh vọng, đủ 100 danh vọng mở Tử Thần Trận.'], winner: null, arena: { rivalIdx, rivalName: rival.name, honour: rival.honour, coins: rival.coins } })
    setTurnStarted('')
    setPage('arena')
  }

  /** Trận PvP online: đội bạn đánh đội thủ thật của một người chơi khác. */
  function startOnlineArenaBattle(opp: OpponentProfile) {
    if (teamSlotsOwned.length === 0) return
    lastOnlineOppRef.current = opp
    const leaderElement = state.leader ? defsMap[state.leader.key].element : null
    const defenseFull = state.defenseTeam.filter(Boolean).length >= 5
    const enemyDefs = stampMapWith(opp.customStamps)
    const enemyLeaderElement = opp.leader && enemyDefs[opp.leader.key] ? enemyDefs[opp.leader.key].element : null
    const enemyTeam = opp.defenseTeam.filter((s): s is NonNullable<typeof s> => !!s)
    const rawUnits = [
      ...teamSlotsOwned.map((s, i) => makeUnit('player', s, i, {
        uid: `a-${i}`,
        enhanceLevel: state.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!state.evolved[collKey(s.key, s.grade)],
        leaderElement,
        isLeader: !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade,
      }, defsMap)),
      ...enemyTeam.map((s, i) => makeUnit('enemy', s, i, {
        uid: `d-${i}`,
        enhanceLevel: opp.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!opp.evolved[collKey(s.key, s.grade)],
        leaderElement: enemyLeaderElement,
        isLeader: !!opp.leader && opp.leader.key === s.key && opp.leader.grade === s.grade,
      }, enemyDefs)),
    ]
    const units0 = defenseFull
      ? rawUnits.map((u) => u.side === 'player' ? { ...u, maxHp: Math.round(u.maxHp * 1.1), hp: Math.round(u.hp * 1.1) } : u)
      : rawUnits
    const firstUids = new Set([activeUnit(units0, 'player')?.uid, activeUnit(units0, 'enemy')?.uid].filter(Boolean))
    const units = units0.map((u) => firstUids.has(u.uid) ? u : { ...u, acted: true })
    resultApplied.current = false
    actionLogRef.current = []
    setBattle({ stageId: 0, units, round: 1, log: [`Đấu trường online! Bạn thách đấu ${opp.displayName} (${opp.honour} danh vọng).`, 'Đội thủ là đội thật của người chơi đó, đã đồng bộ từ đám mây. Thắng +10 danh vọng (máy chủ cộng).'], winner: null, arena: { rivalIdx: -1, rivalName: opp.displayName, honour: ONLINE_WIN_HONOUR, coins: ONLINE_WIN_COINS, online: { defenderId: opp.id, defenderName: opp.displayName } } })
    setTurnStarted('')
    setPage('arena')
  }

  function playerAct(useSkill: boolean) {
    if (!battle || !currentActor || currentActor.side !== 'player') return
    if (useSkill && currentActor.energy < 3) return
    const enemy = activeUnit(battle.units, 'enemy')
    doAction(currentActor.uid, enemy?.uid ?? null, useSkill)
  }

  /** Đổi tem giữa trận: tem dự bị lên thay, tốn luôn lượt này. */
  function swapActive(targetUid: string) {
    if (!battle || !currentActor || currentActor.side !== 'player' || battle.winner) return
    actionLogRef.current.push({ kind: 'swap', targetUid })
    setBattle((b) => {
      if (!b) return b
      const units = applySwapUnits(b.units, 'player', targetUid)
      if (units === b.units) return b
      const chosen = units.find((u) => u.uid === targetUid)!
      const current = activeUnit(b.units, 'player')!
      return { ...b, units, log: [...b.log, `${chosen.name} vào thay ${current.name}! (đổi tem tốn 1 lượt)`].slice(-30) }
    })
    setTurnStarted('')
  }

  if (!authChecked) {
    return (
      <div className="app-bg flex h-[100dvh] items-center justify-center text-white">
        <p className="text-sm font-bold text-white/70">Đang mở cổng phép thuật…</p>
      </div>
    )
  }
  if (!entered) {
    return <LoginGate onLoginDone={handleOnlineLogin} onLogout={handleOnlineLogout} onUpload={handleCloudUpload} onDownload={handleCloudDownload} onGuest={enterGuest} syncNote={syncNote} syncBusy={syncBusy} />
  }

  return (
    <FallingParticles images={SNOW_IMAGES} count={120} direction="down-sway" speed={[0.5, 1.5]} size={[14, 28]} zIndex={[-10, 20]}>
      <div className="app-bg relative flex h-[100dvh] flex-col overflow-hidden text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#7c3aed55_0%,transparent_55%)]" />
      {!battle && !liveSession && PAGE_BG[page] ? <div className="scene-bg" style={{ backgroundImage: `url(${PAGE_BG[page]})` }} /> : null}

      <header className="relative z-20 flex flex-wrap items-center gap-2 px-3 pt-3">
        <button data-testid="go-lobby" onClick={() => { playClick(); setPage('lobby'); setBattle(null) }} title="Về sảnh chờ"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-lg ring-2 ring-amber-300/70">🏠</button>
        <div className="flex items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 ring-1 ring-amber-300/40 backdrop-blur">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-lg">🔮</span>
          <p className="wizard-title text-sm font-black text-amber-100">Tem Phép Thuật</p>
        </div>
        <span data-testid="currency-bar" title="Xu · Ngọc · Danh vọng (đủ 100 mở Tử Thần Trận)" className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold ring-1 ring-white/20">
          <span className="flex items-center gap-1"><Coins className="h-4 w-4 text-amber-400" />{fmt(state.coins)}</span>
          <span className="h-4 w-px bg-white/25" />
          <span className="flex items-center gap-1"><Gem className="h-4 w-4 text-sky-400" />{state.gems}</span>
          <span className="h-4 w-px bg-white/25" />
          <span className="flex items-center gap-1">🛡️ {state.honour}</span>
        </span>
        {ONLINE_ENABLED ? (
          onlineUser ? (
            <button onClick={() => setPage('arena')} title="Tài khoản online — bấm để mở đấu trường"
              className="flex items-center gap-1.5 rounded-full bg-emerald-500/30 px-3 py-1.5 text-sm font-bold ring-1 ring-emerald-300/50">🌐 {onlineName || onlineUser.email}</button>
          ) : (
            <button data-testid="header-login" onClick={() => setPage('arena')}
              className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold ring-1 ring-white/20">🌐 Đăng nhập</button>
          )
        ) : null}
        <button data-testid="mute-toggle" title={state.muted ? 'Bật tiếng' : 'Tắt tiếng'} onClick={() => g.toggleMute()}
          className="rounded-full bg-white/10 p-2 ring-1 ring-white/20">{state.muted ? '🔇' : '🔊'}</button>
        <div className="ml-auto flex gap-2">
          <button data-testid="open-pack" disabled={state.coins < PACK_COST}
            onClick={() => { const got = g.openPack(); setPackResult(got) }}
            className="flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-2 text-sm font-bold text-slate-900 disabled:opacity-50"><Sparkles className="h-4 w-4" />Mở tem · {PACK_COST} xu</button>
        </div>
      </header>

      {!battle && !liveSession ? <p className="relative z-20 mx-3 mt-2 rounded-full bg-slate-900/70 px-4 py-1.5 text-center text-sm text-white/90 ring-1 ring-amber-300/30">{state.toast}</p> : null}

      <main ref={mainRef} className={`scroll-thin relative z-10 flex flex-1 flex-col px-3 pt-3 ${battle || liveSession ? 'overflow-hidden pb-3' : 'overflow-y-auto pb-3'}`}>
        {liveSession && onlineUser ? (
          <LiveBattle match={liveSession.match} myTag={liveSession.myTag} myId={onlineUser.id} myName={onlineName || onlineUser.email}
            opponentId={liveSession.myTag === 'p1' ? liveSession.match.player2_id : liveSession.match.player1_id}
            opponentName={(liveSession.myTag === 'p1' ? liveSession.match.player2_snapshot : liveSession.match.player1_snapshot).displayName}
            g={g} onExit={() => { setLiveSession(null); setPage('arena') }}
            onRematch={() => { setLiveSession(null); setLiveQueueing(true) }}
            onDetail={(u) => setDetailStamp({ def: defsMap[u.key] ?? STAMP_MAP[u.key], grade: u.grade })} />
        ) : battle ? (
          <BattleView battle={battle} currentActor={currentActor} fx={fx} skillFx={skillFx} onAct={playerAct} onSwap={swapActive} onExit={() => setBattle(null)} onRematch={() => battle.arena?.online && lastOnlineOppRef.current ? startOnlineArenaBattle(lastOnlineOppRef.current) : battle.arena ? startArenaBattle(battle.arena.rivalIdx) : startBattle(battle.stageId)} onDetail={(u) => setDetailStamp({ def: defsMap[u.key] ?? STAMP_MAP[u.key], grade: u.grade })} />
        ) : page === 'lobby' ? (
          <LobbyPage state={state} onlineUser={onlineUser} onlineName={onlineName} onGo={(p) => setPage(p)} onExit={exitToGate} onReset={() => g.resetGame()} onProfile={() => setShowProfile(true)} />
        ) : page === 'collection' ? (
          <section className="panel-magic gold-frame rounded-3xl p-3">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-white/70">Hệ:</span>
              <Filter label="Tất cả hệ" active={elementFilter === 'all'} onClick={() => setElementFilter('all')} />
              {(['water', 'fire', 'lightning'] as const).map((e) => (
                <Filter key={e} label={`${ELEMENT_ICON[e]} ${ELEMENT_LABEL[e]}`} active={elementFilter === e} onClick={() => setElementFilter(e)} />
              ))}
            </div>
            {RARITY_ORDER.map((rarity) => {
              const defs = allStamps.filter((s) => s.rarity === rarity && (elementFilter === 'all' || s.element === elementFilter))
              if (defs.length === 0) return null
              const ownedCount = defs.reduce((sum, d) => sum + [1, 2, 3].reduce((s, gr) => s + (state.collection[collKey(d.key, gr as Grade)] ?? 0), 0), 0)
              return (
                <section key={rarity} className="mb-5" data-testid={`rank-section-${rarity}`}>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded bg-amber-300 px-2 py-0.5 text-sm font-black text-slate-900">{RANK_LABEL[rarity]}</span>
                    <h2 className="font-black">Cấp {RARITY_LABEL[rarity]} · {RANK_NAME[rarity]}</h2>
                    <span className="text-xs text-white/60">{ownedCount} tem đang có · {defs.length} loại tem</span>
                    <span className="h-px flex-1 bg-white/15" />
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {defs.map((def) => {
                      const owned = [1, 2, 3].map((gr) => ({ grade: gr as Grade, count: state.collection[collKey(def.key, gr as Grade)] ?? 0 })).filter((x) => x.count > 0)
                      if (owned.length === 0) {
                        return (
                          <div key={def.key} className="opacity-60">
                            <StampCard def={def} grade={1} count={0} onClick={() => setDetailStamp({ def, grade: 1 })} />
                            <p className="mt-1.5 text-center text-xs text-white/60">Chưa sở hữu · Mở tem để nhận</p>
                          </div>
                        )
                      }
                      return owned.map(({ grade, count }) => {
                        const isLeader = !!state.leader && state.leader.key === def.key && state.leader.grade === grade
                        return (
                          <div key={`${def.key}-${grade}`}>
                            <StampCard def={def} grade={grade} count={count} selected={false} testId={`card-${def.key}-${grade}`} onClick={() => setDetailStamp({ def, grade })}
                              enhanceLevel={state.enhance[collKey(def.key, grade)] ?? 0} evolved={!!state.evolved[collKey(def.key, grade)]} isLeader={isLeader} />
                          </div>
                        )
                      })
                    })}
                  </div>
                </section>
              )
            })}
            <section className="mb-5" data-testid="material-section">
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded bg-violet-400 px-2 py-0.5 text-sm font-black text-slate-900">NL</span>
                <h2 className="font-black">Tem Nguyên liệu · chỉ để hiến, không ra trận</h2>
                <span className="h-px flex-1 bg-white/15" />
              </div>
              <p className="mb-2 text-xs text-white/60">Hiến ở trang Nâng cấp để +1 cấp; tiến hóa cần 2 tem cùng hệ + 1 Hỗn Mang.</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {MATERIAL_STAMPS.map((m) => {
                  const count = state.collection[matKey(m.key)] ?? 0
                  return (
                    <div key={m.key} data-testid={`material-${m.key}`} className="rounded-2xl bg-slate-900/60 p-3 text-center ring-1 ring-white/10">
                      <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${m.gradient} text-4xl shadow`}>{m.emoji}</div>
                      <p className="mt-2 font-black">{m.name}</p>
                      <p className="text-xs text-white/60">{m.materialElement === 'chaos' ? 'Dùng cho mọi hệ' : `Hệ ${ELEMENT_LABEL[m.materialElement as Element]}`} · {RARITY_LABEL[m.rarity]}</p>
                      <p className="mt-1 text-sm font-bold text-amber-300">Đang có: x{count}</p>
                    </div>
                  )
                })}
              </div>
            </section>
            <p className="mt-3 text-sm text-white/60">Tem mẫu — thay bằng art của bạn trong <code>src/data/stamps.ts</code>.</p>
          </section>
        ) : page === 'team' ? (
          <TeamPage state={state} g={g} defsMap={defsMap} ownedGroups={ownedGroups} onDetail={(key, grade) => setDetailStamp({ def: defsMap[key], grade })} />
        ) : page === 'upgrade' && upgradeSub === 'merge' ? (
          <section className="panel-magic gold-frame rounded-3xl p-3">
            <div className="mb-3 flex gap-2">
              <button data-testid="upgrade-sub-merge" onClick={() => setUpgradeSub('merge')} className="rounded-full bg-violet-500 px-4 py-2 text-sm font-bold">🔀 Ghép tem</button>
              <button data-testid="upgrade-sub-enhance" onClick={() => setUpgradeSub('enhance')} className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20">⚒️ Cường hóa & tiến hóa</button>
            </div>
            <h2 className="wizard-title mb-1 text-lg font-black text-amber-200">Ghép tem lên bậc</h2>
            <p className="mb-3 text-sm text-white/70">3 tem giống nhau cùng bậc → 1 tem bậc cao hơn (tối đa bậc 3).</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {ownedGroups.filter((gr) => gr.grade < 3).map((gr) => {
                const def = defsMap[gr.key]
                const can = gr.count >= 3
                return (
                  <div key={collKey(gr.key, gr.grade)} className="rounded-2xl bg-slate-900/60 p-2 ring-1 ring-white/10">
                    <StampCard def={def} grade={gr.grade} count={gr.count} compact onClick={() => setDetailStamp({ def, grade: gr.grade })} />
                    <p className="my-2 text-center text-xs text-white/70">→ Bậc {gr.grade + 1} · {gradeStars((gr.grade + 1) as Grade)}</p>
                    <button data-testid={`merge-${gr.key}-${gr.grade}`} disabled={!can} onClick={() => g.merge(gr.key, gr.grade)}
                      className="w-full rounded-full bg-violet-500 py-2 text-sm font-bold disabled:opacity-40">
                      {can ? 'Ghép 3 → 1' : `Cần thêm ${3 - gr.count} tem nữa`}
                    </button>
                  </div>
                )
              })}
              {ownedGroups.filter((gr) => gr.grade < 3).length === 0 ? <p className="text-white/70">Chưa có tem nào để ghép.</p> : null}
            </div>
            <h3 className="mb-2 mt-6 font-black">Tem bậc 3 (tối đa)</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {ownedGroups.filter((gr) => gr.grade === 3).map((gr) => (
                <StampCard key={collKey(gr.key, gr.grade)} def={defsMap[gr.key]} grade={gr.grade} count={gr.count} onClick={() => setDetailStamp({ def: defsMap[gr.key], grade: gr.grade })} />
              ))}
              {ownedGroups.filter((gr) => gr.grade === 3).length === 0 ? <p className="text-sm text-white/60">Chưa có tem bậc 3 nào.</p> : null}
            </div>
          </section>
        ) : page === 'upgrade' && upgradeSub === 'enhance' ? (
          <section className="panel-magic gold-frame rounded-3xl p-3">
            <div className="mb-3 flex gap-2">
              <button data-testid="upgrade-sub-merge" onClick={() => setUpgradeSub('merge')} className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20">🔀 Ghép tem</button>
              <button data-testid="upgrade-sub-enhance" onClick={() => setUpgradeSub('enhance')} className="rounded-full bg-violet-500 px-4 py-2 text-sm font-bold">⚒️ Cường hóa & tiến hóa</button>
            </div>
            <h2 className="wizard-title mb-1 flex items-center gap-2 text-lg font-black text-amber-200"><Hammer className="h-5 w-5" />Cường hóa & tiến hóa</h2>
            <p className="mb-3 text-sm text-white/70">Mỗi cấp +7% chỉ số (tối đa +{ENHANCE_MAX}), bằng đá hoặc hiến tem Nguyên liệu. Tiến hóa cần bậc 3 + cường hóa +{EVOLVE_MIN_ENHANCE}: +30% chỉ số, kỹ năng + hình mới.</p>
            <div className="mb-3 flex flex-wrap gap-2 text-sm font-bold">
              {(Object.keys(MATERIAL_LABEL) as (keyof typeof MATERIAL_LABEL)[]).map((k) => (
                <span key={k} className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">{MATERIAL_LABEL[k]}: {state.materials[k]}</span>
              ))}
              {MATERIAL_STAMPS.map((m) => (
                <span key={m.key} className="rounded-full bg-violet-500/25 px-3 py-1.5 ring-1 ring-violet-300/40">{m.emoji} {m.name}: {state.collection[matKey(m.key)] ?? 0}</span>
              ))}
              <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">💰 {fmt(state.coins)} xu · 💎 {state.gems} ngọc</span>
            </div>
            <button data-testid="dismantle-all" onClick={() => g.dismantleAll()}
              className="mb-3 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20">
              Tách tất cả tem thừa → đá + xu
            </button>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {ownedGroups.map((gr) => {
                const def = defsMap[gr.key]
                const k = collKey(gr.key, gr.grade)
                const level = state.enhance[k] ?? 0
                const evolved = !!state.evolved[k]
                const cost = enhanceCost(level)
                const canEnhance = level < ENHANCE_MAX && state.coins >= cost.coins && state.materials[def.element] >= 1 && state.materials.chaos >= cost.chaos
                const matSame = materialFor(def.element)
                const matSameCount = state.collection[matKey(matSame.key)] ?? 0
                const matChaosCount = state.collection[matKey('ngoc-hon-mang')] ?? 0
                const canSacrifice = level < ENHANCE_MAX && state.coins >= SACRIFICE_COINS && (matSameCount > 0 || matChaosCount > 0)
                const sacrificeMat = matSameCount > 0 ? matSame : MATERIAL_STAMP_MAP['ngoc-hon-mang']
                const evCost = evolveCost()
                const canEvolve = gr.grade === 3 && level >= EVOLVE_MIN_ENHANCE && !evolved && state.coins >= evCost.coins && state.gems >= evCost.gems && state.materials.chaos >= evCost.chaos && matSameCount >= EVOLVE_MAT_SAME && matChaosCount >= EVOLVE_MAT_CHAOS
                return (
                  <div key={k} className="rounded-2xl bg-slate-900/60 p-2 ring-1 ring-white/10">
                    <StampCard def={def} grade={gr.grade} count={gr.count} compact enhanceLevel={level} evolved={evolved} onClick={() => setDetailStamp({ def, grade: gr.grade })} />
                    <p className="my-1.5 text-center text-xs text-white/70">Cường hóa +{level}/{ENHANCE_MAX}{evolved ? ' · Đã tiến hóa ✦' : ''}</p>
                    <div className="flex gap-1.5">
                      <button data-testid={`enhance-${gr.key}-${gr.grade}`} disabled={!canEnhance} onClick={() => g.enhance(gr.key, gr.grade)}
                        className="flex-1 rounded-full bg-emerald-500 py-2 text-xs font-bold disabled:opacity-40">
                        {level >= ENHANCE_MAX ? 'Tối đa' : `Cường hóa · ${cost.coins} xu + ${ELEMENT_ICON[def.element]}${cost.chaos ? ' + 🌀' : ''}`}
                      </button>
                    </div>
                    <button data-testid={`sacrifice-${gr.key}-${gr.grade}`} disabled={!canSacrifice} onClick={() => g.sacrificeEnhance(gr.key, gr.grade)}
                      className="mt-1.5 w-full rounded-full bg-violet-500 py-2 text-xs font-bold disabled:opacity-40">
                      Hiến {sacrificeMat.emoji} → +1 cấp · {SACRIFICE_COINS} xu
                    </button>
                    <button data-testid={`evolve-${gr.key}-${gr.grade}`} disabled={!canEvolve} onClick={() => g.evolve(gr.key, gr.grade)}
                      className="mt-1.5 w-full rounded-full bg-fuchsia-500 py-2 text-xs font-bold disabled:opacity-40">
                      {evolved ? 'Đã tiến hóa ✦' : gr.grade !== 3 ? 'Cần bậc 3' : level < EVOLVE_MIN_ENHANCE ? `Cần +${EVOLVE_MIN_ENHANCE}` : matSameCount < EVOLVE_MAT_SAME || matChaosCount < EVOLVE_MAT_CHAOS ? 'Thiếu tem NL' : `Tiến hóa · ${evCost.coins} xu + ${evCost.gems} ngọc`}
                    </button>
                    <button data-testid={`dismantle-${gr.key}-${gr.grade}`} disabled={gr.count < 2} onClick={() => g.dismantle(gr.key, gr.grade)}
                      className="mt-1 w-full text-center text-[11px] font-bold text-white/50 underline disabled:opacity-40">
                      Tách 1 tem thừa → 1 {MATERIAL_LABEL[def.element]} + 20 xu
                    </button>
                  </div>
                )
              })}
              {ownedGroups.length === 0 ? <p className="text-white/70">Chưa có tem nào.</p> : null}
            </div>
          </section>
        ) : page === 'friends' ? (
          <FriendsSection state={state} onlineUser={onlineUser} onlineName={onlineName}
            inviteWaiting={inviteWaiting}
            onInviteSent={(matchId, friendName) => setInviteWaiting({ matchId, friendName })}
            onInviteCancel={async () => { if (inviteWaiting) await cancelDirectMatch(inviteWaiting.matchId); setInviteWaiting(null) }} />
        ) : page === 'camp' ? (
          <CampSection state={state} g={g} nowTick={nowTick} />
        ) : page === 'arena' ? (
          <ArenaSection state={state} g={g} defsMap={defsMap} teamSlotsOwned={teamSlotsOwned} onStartArena={startArenaBattle} onDetail={(key, grade) => setDetailStamp({ def: defsMap[key], grade })} live={{ queueing: liveQueueing, teamReady: teamSlotsOwned.length === 5, onFindMatch: () => setLiveQueueing(true), onCancelQueue: cancelLiveQueue }} online={{ enabled: ONLINE_ENABLED, user: onlineUser, displayName: onlineName, syncNote, syncBusy, opponents, leaderboard, recentBattles, onLoginDone: handleOnlineLogin, onLogout: handleOnlineLogout, onUpload: handleCloudUpload, onDownload: handleCloudDownload, onRefresh: () => onlineUser && refreshOnlineLists(onlineUser.id, state.honour), onStartOnline: startOnlineArenaBattle }} />
        ) : page === 'maker' ? (
          <MakerSection state={state} g={g} onDetail={(def, grade) => setDetailStamp({ def, grade })} />
        ) : (
          <section className="panel-magic gold-frame rounded-3xl p-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h2 className="wizard-title flex items-center gap-2 text-lg font-black text-amber-200"><MapIcon className="h-5 w-5" />Bản đồ chiến đấu · 5 đấu 5 tuần tự</h2>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/20">Đội bạn: {teamSlotsOwned.length}/5 tem</span>
            </div>
            <p className="mb-3 text-sm text-white/70">Bấm nút màn để vào trận 5v5 · thắng để mở màn tiếp · Nước khắc Lửa, Lửa khắc Sét, Sét khắc Nước.</p>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {CHAPTERS.map((c) => (
                <button key={c.id} data-testid={`map-chapter-${c.id}`} onClick={() => { playClick(); setMapChapter(c.id) }}
                  className={`rounded-full px-3 py-1.5 text-xs font-black ring-1 ${mapChapter === c.id ? 'bg-violet-500 text-white ring-violet-300' : 'bg-white/10 text-white/80 ring-white/20 hover:bg-white/20'}`}>
                  {c.label} · Màn {c.from}–{c.to}
                </button>
              ))}
            </div>

            <WorldMap
              chapter={mapChapter}
              teamReady={teamSlotsOwned.length > 0}
              unlockedStage={state.unlockedStage}
              clearedStage={state.clearedStage}
              eventClearedToday={eventClearedToday}
              honour={state.honour}
              onSelect={(id) => startBattle(id)}
            />

            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {STAGES.filter((stage) => stage.event || chapterOf(stage.id) === mapChapter).map((stage) => {
                const isEvent = stage.event === 'siege'
                const honourLocked = stage.id === 8 && state.honour < HONOUR_TO_UNLOCK_STAGE8 && state.clearedStage < 8
                const locked = isEvent ? false : honourLocked || stage.id > state.unlockedStage
                const cleared = isEvent ? eventClearedToday : stage.id <= state.clearedStage
                return (
                  <div key={stage.id} className={`rounded-2xl bg-slate-900/60 p-3 ring-1 ${isEvent ? 'ring-amber-300/60' : 'ring-white/10'}`}>
                    <p className="font-black">{stage.icon} {stage.name} {cleared ? '✅' : locked ? '🔒' : ''}</p>
                    {isEvent ? <p className="mt-1 text-xs font-bold text-amber-300">Sự kiện 1 lần/ngày · Thắng nhận 1 tem Đế Vương Sấm Sét + 4 tem Nguyên liệu{eventClearedToday ? ' · Đã nhận hôm nay, mai quay lại!' : ''}</p> : null}
                    {honourLocked ? <p className="mt-1 text-xs font-bold text-amber-300">🔒 Cần {HONOUR_TO_UNLOCK_STAGE8} danh vọng đấu trường (đang có {state.honour})</p> : null}
                    <div className="my-2 flex gap-1.5">
                      {stage.team.map((t, i) => {
                        const d = STAMP_MAP[t.key]
                        return (
                          <div key={i} className="flex-1 overflow-hidden rounded-lg bg-white/5 p-1 text-center ring-1 ring-white/10" title={`${d.name} · Bậc ${t.grade}`}>
                            {d.art ? <img src={d.art} alt={d.name} className="mx-auto h-9 w-9 rounded object-cover object-top" /> : <div className="text-2xl">{d.emoji}</div>}
                            <p className="truncate text-[10px]">{d.name} · B{t.grade}</p>
                          </div>
                        )
                      })}
                    </div>
                    <p className="mb-2 text-xs text-white/70">{stage.boss ? 'BOSS x1.5 · ' : ''}Thưởng: {stage.rewardCoins} xu + {stage.rewardGems} ngọc{stage.materialReward ? ` + ${Object.entries(stage.materialReward).map(([mk, mv]) => `${{ water: '💧', fire: '🔥', lightning: '⚡', chaos: '🌀' }[mk as 'water' | 'fire' | 'lightning' | 'chaos']}${mv}`).join(' ')}` : ''}</p>
                    <button data-testid={`stage-list-${stage.id}`} disabled={locked || teamSlotsOwned.length === 0 || (isEvent && eventClearedToday)}
                      onClick={() => startBattle(stage.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-rose-500 py-2 font-bold disabled:opacity-40">
                      <Play className="h-4 w-4" />{honourLocked ? 'Cần danh vọng' : locked ? 'Chưa mở' : isEvent && eventClearedToday ? 'Đã nhận hôm nay' : 'Vào trận 5v5'}
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </main>


      {packResult ? (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-4" onClick={() => setPackResult(null)}>
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 p-4 ring-1 ring-white/20" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-black">Bạn mở được 3 tem!</h2>
              <p className="text-xs text-white/60">Bảo hiểm: {state.pity}/10 gói không ra Tím/Cam</p>
              <button data-testid="close-pack" onClick={() => setPackResult(null)} className="rounded-full bg-white/10 p-2"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {packResult.map((key, i) => key.startsWith('mat|') ? (
                <div key={i} className="rounded-2xl bg-slate-800 p-3 text-center ring-1 ring-violet-300/40">
                  <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${MATERIAL_STAMP_MAP[key.slice(4)].gradient} text-4xl`}>{MATERIAL_STAMP_MAP[key.slice(4)].emoji}</div>
                  <p className="mt-2 text-sm font-black">{MATERIAL_STAMP_MAP[key.slice(4)].name}</p>
                  <p className="text-[11px] text-white/60">Tem Nguyên liệu · chỉ để hiến</p>
                </div>
              ) : <StampCard key={i} def={STAMP_MAP[key]} grade={1} compact />)}
            </div>
          </div>
        </div>
      ) : null}

      {detailStamp ? (
        <StampDetailModal def={detailStamp.def} grade={detailStamp.grade}
          count={state.collection[collKey(detailStamp.def.key, detailStamp.grade)] ?? 0}
          enhanceLevel={state.enhance[collKey(detailStamp.def.key, detailStamp.grade)] ?? 0}
          evolved={!!state.evolved[collKey(detailStamp.def.key, detailStamp.grade)]}
          isLeader={!!state.leader && state.leader.key === detailStamp.def.key && state.leader.grade === detailStamp.grade}
          onClose={() => setDetailStamp(null)} />
      ) : null}
      {showProfile ? <ProfileModal state={state} onlineName={onlineName} onClose={() => setShowProfile(false)} /> : null}

      {incomingInvite ? (
        <div data-testid="incoming-invite" className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="modal-pop panel-magic gold-frame w-full max-w-sm rounded-3xl p-4 text-center">
            <p className="text-5xl">⚔️</p>
            <h2 className="wizard-title mt-2 text-xl font-black text-amber-200">Lời mời đấu trực tiếp</h2>
            <p className="mt-1 text-sm text-white/80"><b>{incomingInvite.from_name}</b> mời bạn đấu 1 trận 5v5 trực tiếp!</p>
            <p className="mt-1 text-xs text-white/60">Mỗi lượt 30 giây · thắng +10, thua +2 danh vọng.</p>
            {state.team.filter(Boolean).length < 5 ? <p className="mt-2 text-xs font-bold text-amber-300">Cần đủ 5 tem đội Công mới nhận đấu được — vào trang Ghép đội xếp đủ 5 tem trước.</p> : null}
            <div className="mt-3 flex gap-2">
              <button data-testid="invite-accept" disabled={state.team.filter(Boolean).length < 5} onClick={() => void acceptIncomingInvite()} className="flex-1 rounded-full bg-emerald-500 py-2.5 font-bold disabled:opacity-40">Chấp nhận</button>
              <button data-testid="invite-decline" onClick={() => void declineIncomingInvite()} className="flex-1 rounded-full bg-white/10 py-2.5 font-bold ring-1 ring-white/20">Từ chối</button>
            </div>
          </div>
        </div>
      ) : null}
      </div>
    </FallingParticles>
  )
}


/** Màn đăng nhập — cổng vào game: chưa đăng nhập (hoặc chưa vào khách) thì chỉ thấy màn này. */
function LoginGate({ onLoginDone, onLogout, onUpload, onDownload, onGuest, syncNote, syncBusy }: {
  onLoginDone: (user: OnlineUser, name: string) => void
  onLogout: () => void; onUpload: () => void; onDownload: () => void; onGuest: () => void
  syncNote: string; syncBusy: boolean
}) {
  return (
    <FallingParticles images={SNOW_IMAGES} count={80} direction="down-sway" speed={[0.5, 1.5]} size={[14, 28]} zIndex={[-10, 20]}>
      <div className="app-bg relative flex h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#7c3aed55_0%,transparent_55%)]" />
      <div className="scene-bg" style={{ backgroundImage: `url(${bgGateImg})` }} />
      <div className="panel-magic gold-frame relative z-10 w-full max-w-md rounded-3xl p-5 text-center">
        <p className="text-6xl">🧙‍♂️</p>
        <h1 className="wizard-title mt-2 text-3xl font-black text-amber-200">Tem Phép Thuật</h1>
        <p className="mt-1 text-sm text-white/70">Học viện phù thủy · Đấu tem 5 đấu 5 · Sưu tầm, cường hóa, tiến hóa</p>
        <div className="mt-4 text-left">
          <AuthPanel enabled={ONLINE_ENABLED} user={null} displayName="" syncNote={syncNote} busy={syncBusy} onLoginDone={onLoginDone} onLogout={onLogout} onUpload={onUpload} onDownload={onDownload} />
        </div>
        <button data-testid="enter-guest" onClick={onGuest} className="mt-1 w-full rounded-full bg-white/10 py-2.5 text-sm font-bold ring-1 ring-white/20">
          {ONLINE_ENABLED ? 'Chơi thử không cần tài khoản' : 'Vào chơi ngoại tuyến (khách)'}
        </button>
        <p className="mt-2 text-[11px] text-white/50">
          {ONLINE_ENABLED ? 'Chơi thử vẫn lưu tiến trình trên máy này; đăng nhập để đồng bộ đám mây và đấu với người thật.' : 'Chưa kết nối máy chủ Supabase nên đăng nhập chưa dùng được — vào chơi khách để chơi ngay.'}
        </p>
      </div>
      </div>
    </FallingParticles>
  )
}

/** Modal chi tiết tem (v20): bấm vào thẻ bất kỳ để mở — đầy đủ chỉ số, kỹ năng, lớp. */
function StampDetailModal({ def, grade, count, enhanceLevel, evolved, isLeader, onClose }: {
  def: StampDef; grade: Grade; count: number; enhanceLevel: number; evolved: boolean; isLeader: boolean; onClose: () => void
}) {
  const m = gradeMult(grade) * enhanceMult(enhanceLevel) * (evolved ? 1.3 : 1)
  const hp = Math.round(def.hp * m)
  const atk = Math.round(def.atk * m)
  const defStat = Math.round(def.def * m)
  const skillName = evolved && def.evolvedSkillName ? def.evolvedSkillName : def.skillName
  const skillDesc = evolved && def.evolvedSkillDesc ? def.evolvedSkillDesc : def.skillDesc
  const skillMult = evolved && def.evolvedSkillMult ? def.evolvedSkillMult : def.skillMult
  const portraitEmoji = evolved && def.evolvedEmoji ? def.evolvedEmoji : def.emoji
  const effectLabel = { damage: 'Sát thương', heal: 'Hồi máu', shield: 'Khiên', stun: 'Choáng', burn: 'Đốt', drain: 'Hút máu' }[def.skillEffect]
  const rows = [
    { label: 'Công', icon: '⚔️', value: atk, max: 120 },
    { label: 'Thủ', icon: '🛡️', value: defStat, max: 50 },
    { label: 'HP', icon: '❤️', value: hp, max: 650 },
    { label: 'Tốc', icon: '💨', value: def.spd, max: 20 },
  ]
  return (
    <div data-testid="stamp-detail-modal" className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-pop panel-magic gold-frame max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex gap-3">
            <div className={`relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${def.gradient} shadow-lg`} style={{ border: `3px solid ${RARITY_BORDER[def.rarity]}` }}>
              {def.art ? <img src={def.art} alt={def.name} className="h-full w-full object-cover object-top" style={evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} /> : <div className="flex h-full items-center justify-center text-6xl">{portraitEmoji}</div>}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-black leading-tight">{isLeader ? '👑 ' : ''}{evolved ? '✦ ' : ''}{def.name}{enhanceLevel > 0 ? ` +${enhanceLevel}` : ''}</p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[11px] font-black text-slate-900">{RANK_LABEL[def.rarity]}</span>
                <span className="text-sm font-black text-yellow-200">{gradeStars(grade)}</span>
                <span className="text-xs text-white/60">Bậc {grade}</span>
              </p>
              <p className="mt-1.5 text-xs text-white/70">{ELEMENT_ICON[def.element]} {ELEMENT_LABEL[def.element]} · {ROLE_LABEL[def.role]}</p>
              <p className="text-xs text-white/60">{RARITY_LABEL[def.rarity]} · {count > 0 ? `Đang có x${count}` : 'Chưa sở hữu'}</p>
            </div>
          </div>
          <button data-testid="close-detail" onClick={onClose} className="rounded-full bg-white/10 p-2 ring-1 ring-white/20"><X className="h-4 w-4" /></button>
        </div>
        <p className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-xs leading-relaxed text-white/75"><b className="text-amber-300">{ROLE_LABEL[def.role]}:</b> {CLASS_DESC[def.role]}</p>
        <div className="mt-3 space-y-2">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-2 text-sm font-bold">
              <span className="w-[68px] shrink-0 whitespace-nowrap text-[13px]">{r.icon} {r.label}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${Math.min(100, (r.value / r.max) * 100)}%` }} />
              </div>
              <span className="w-12 shrink-0 text-right">{r.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 ring-1 ring-amber-300/30">
          <p className="text-sm font-black text-amber-200">⚡ {skillName} · {effectLabel} x{skillMult}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-white/80">{skillDesc}</p>
        </div>
        {enhanceLevel > 0 || evolved ? <p className="mt-2 text-center text-xs font-bold text-emerald-300">{evolved ? 'Đã tiến hóa ✦ · +30% chỉ số, kỹ năng + hình mới ' : ''}{enhanceLevel > 0 ? `Cường hóa +${enhanceLevel}/10` : ''}</p> : null}
        <button onClick={onClose} className="mt-3 w-full rounded-full bg-violet-500 py-2.5 font-bold">Đóng</button>
      </div>
    </div>
  )
}

/** Modal hồ sơ pháp sư (v20): toàn bộ thông tin người chơi gọn trong 1 ô, bấm mở từ sảnh. */
function ProfileModal({ state, onlineName, onClose }: { state: GameState; onlineName: string; onClose: () => void }) {
  const ownedKinds = Object.keys(state.collection).filter((k) => !k.startsWith('mat|') && (state.collection[k] ?? 0) > 0).length
  const rows: [string, string][] = [
    ['🧙 Pháp sư', onlineName || 'Pháp sư khách'],
    ['💰 Xu', `${fmt(state.coins)} xu`],
    ['💎 Ngọc', `${state.gems} ngọc`],
    ['🛡️ Danh vọng', `${state.honour} · mốc 50 ${state.honourRewards.includes(50) ? '✅' : '⏳'} · mốc 100 ${state.honourRewards.includes(100) ? '✅' : '⏳'}`],
    ['🏆 Thắng / Thua', `${state.wins} / ${state.losses}`],
    ['🗺️ Màn đã qua', `${state.clearedStage}/${MAX_STAGE_ID}`],
    ['📦 Bộ tem', `${ownedKinds}/28 loại`],
    ['👥 Đội hình', `${state.team.filter(Boolean).length}/5 tem`],
  ]
  return (
    <div data-testid="profile-modal" className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-pop panel-magic gold-frame w-full max-w-md rounded-3xl p-4" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="wizard-title text-xl font-black text-amber-200">📜 Hồ sơ pháp sư</h2>
          <button data-testid="close-profile" onClick={onClose} className="rounded-full bg-white/10 p-2 ring-1 ring-white/20"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-2">
          {rows.map(([k, v]) => (
            <p key={k} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
              <span className="font-bold text-white/70">{k}</span><span className="text-right font-black">{v}</span>
            </p>
          ))}
        </div>
        <div className="mt-3">
          <p className="mb-1 text-xs font-bold text-white/60">Danh vọng → mở Tử Thần Trận (màn 8) ở 100</p>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${Math.min(100, (state.honour / 100) * 100)}%` }} />
          </div>
        </div>
        <button onClick={onClose} className="mt-3 w-full rounded-full bg-violet-500 py-2.5 font-bold">Đóng</button>
      </div>
    </div>
  )
}

/** Sảnh chờ — trang chủ sau khi vào game: thông tin pháp sư + menu vào từng giao diện. */
function LobbyPage({ state, onlineUser, onlineName, onGo, onExit, onReset, onProfile }: {
  state: GameState; onlineUser: OnlineUser | null; onlineName: string
  onGo: (p: Page) => void; onExit: () => void; onReset: () => void; onProfile: () => void
}) {
  const ownedKinds = Object.keys(state.collection).filter((k) => !k.startsWith('mat|') && (state.collection[k] ?? 0) > 0).length
  const items: { id: Page; icon: string; label: string; desc: string; accent: string }[] = [
    { id: 'collection', icon: '📦', label: 'Bộ tem', desc: `${ownedKinds}/28 loại tem`, accent: 'from-amber-400 to-orange-500' },
    { id: 'team', icon: '👥', label: 'Ghép đội', desc: `${state.team.filter(Boolean).length}/5 tem trong đội`, accent: 'from-sky-400 to-blue-600' },
    { id: 'upgrade', icon: '⚒️', label: 'Nâng cấp thẻ', desc: 'Ghép · Cường hóa · Tiến hóa', accent: 'from-emerald-400 to-green-600' },
    { id: 'camp', icon: '🏕️', label: 'Quân trại', desc: 'Rương ngày · Nhiệm vụ tuần', accent: 'from-orange-400 to-amber-600' },
    { id: 'arena', icon: '⚔️', label: 'Đấu trường', desc: 'Giả lập · Online · Trực tiếp', accent: 'from-rose-400 to-red-600' },
    { id: 'friends', icon: '🤝', label: 'Bạn bè', desc: 'Kết bạn · Mời đấu trực tiếp', accent: 'from-pink-400 to-rose-600' },
    { id: 'maker', icon: '✏️', label: 'Tạo tem', desc: 'Tự tạo tem riêng của bạn', accent: 'from-fuchsia-400 to-purple-600' },
    { id: 'map', icon: '🗺️', label: 'Bản đồ', desc: `${state.clearedStage}/${MAX_STAGE_ID} màn`, accent: 'from-teal-400 to-cyan-600' },
  ]
  return (
    <section data-testid="page-lobby">
      <div className="panel-magic gold-frame mb-4 flex items-center gap-3 rounded-3xl p-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-violet-600 text-5xl ring-2 ring-amber-300/70">🧙‍♂️</span>
        <div className="min-w-0 flex-1 text-left">
          <h2 className="wizard-title text-2xl font-black text-amber-200">Sảnh Chờ Phù Thủy</h2>
          <p className="truncate text-sm text-white/70">Chào mừng, {onlineName || onlineUser?.email || 'Pháp sư khách'}</p>
        </div>
        <button data-testid="open-profile" onClick={onProfile} className="shrink-0 rounded-full bg-amber-400 px-4 py-2 text-sm font-bold text-slate-900 transition hover:brightness-110">📜 Hồ sơ</button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((it) => (
          <button key={it.id} data-testid={`tab-${it.id}`} onClick={() => { playClick(); onGo(it.id) }}
            className="panel-magic gold-frame rounded-3xl p-4 text-left transition hover:-translate-y-0.5 hover:brightness-125">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${it.accent} text-3xl shadow-lg`}>{it.icon}</span>
            <p className="wizard-title mt-2 text-lg font-black text-amber-100">{it.label}</p>
            <p className="text-xs text-white/60">{it.desc}</p>
          </button>
        ))}
        <button data-testid="exit-to-gate" onClick={onExit}
          className="rounded-3xl bg-rose-500/20 p-4 text-left ring-1 ring-rose-300/40 transition hover:-translate-y-0.5 hover:brightness-125">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-500 to-slate-700 text-3xl shadow-lg">🚪</span>
          <p className="wizard-title mt-2 text-lg font-black text-rose-100">Đăng xuất</p>
          <p className="text-xs text-white/60">Về màn đăng nhập</p>
        </button>
      </div>
      <button data-testid="reset-game" onClick={() => { if (window.confirm('Chơi lại từ đầu? Toàn bộ tem sẽ bị xóa.')) onReset() }}
        className="mt-3 w-full rounded-full bg-white/5 py-2 text-xs font-bold text-white/50 ring-1 ring-white/10">Chơi lại từ đầu</button>
    </section>
  )
}

/** Trang ghép đội riêng: 5 ô đội hình + chọn tem từ kho. */
function TeamPage({ state, g, defsMap, ownedGroups, onDetail }: {
  state: GameState; g: GameApi
  defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  onDetail: (key: string, grade: Grade) => void
}) {
  const team = state.team ?? []
  const teamSlotsOwned = team.filter(Boolean).length
  return (
    <section data-testid="page-team">
      <h2 className="wizard-title mb-1 text-xl font-black text-amber-200">👥 Ghép đội · 5 tem đánh tuần tự ({teamSlotsOwned}/5)</h2>
      <p className="mb-3 text-sm text-white/70">Thứ tự trong đội = thứ tự ra trận. {state.leader ? <>👑 Thủ lĩnh: <b className="text-amber-300">{defsMap[state.leader.key].name}</b> — tem cùng hệ {ELEMENT_LABEL[defsMap[state.leader.key].element]} được +10% Công/HP trong trận.</> : 'Chưa đặt thủ lĩnh — bấm 👑 dưới tem trong đội để chọn.'}</p>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {([0, 1, 2, 3, 4] as const).map((i) => {
          const s = team[i]
          const isLeader = !!s && !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade
          return (
            <div key={i} className="panel-magic rounded-2xl p-2 ring-1 ring-amber-300/30">
              <p className="text-center text-xs font-black text-white/60">Vị trí {i + 1}{isLeader ? ' · 👑 Thủ lĩnh' : ''}</p>
              {s ? (
                <>
                  <StampCard def={defsMap[s.key]} grade={s.grade} count={1} compact enhanceLevel={state.enhance[collKey(s.key, s.grade)] ?? 0} evolved={!!state.evolved[collKey(s.key, s.grade)]} isLeader={isLeader} onClick={() => onDetail(s.key, s.grade)} />
                  <button data-testid={`team-leader-${i}`} onClick={() => g.setLeader(isLeader ? null : { key: s.key, grade: s.grade })}
                    className={`mt-1.5 w-full rounded-full py-1.5 text-xs font-bold ring-1 ${isLeader ? 'bg-amber-400 text-slate-900 ring-amber-300' : 'bg-white/10 ring-white/20'}`}>
                    {isLeader ? 'Đang là thủ lĩnh' : 'Đặt làm thủ lĩnh'}
                  </button>
                  <button data-testid={`team-remove-${i}`} onClick={() => g.setTeamSlot(i, null)}
                    className="mt-1.5 w-full rounded-full bg-white/10 py-1.5 text-xs font-bold ring-1 ring-white/20">Gỡ khỏi đội</button>
                </>
              ) : (
                <div className="mt-1 flex h-28 items-center justify-center rounded-xl border-2 border-dashed border-white/20 text-center text-xs font-bold text-white/50">Ô trống<br />Chọn tem bên dưới</div>
              )}
            </div>
          )
        })}
      </div>
      <h3 className="mb-2 font-black">Chọn tem vào đội</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {ownedGroups.map((gr) => {
          const def = defsMap[gr.key]
          const used = team.filter((t) => t?.key === gr.key && t?.grade === gr.grade).length
          const inTeam = team.some((t) => t?.key === gr.key && t?.grade === gr.grade)
          const canAdd = !inTeam && teamSlotsOwned < 5 && gr.count - used > 0
          return (
            <div key={collKey(gr.key, gr.grade)} className="rounded-2xl bg-slate-900/60 p-2 ring-1 ring-white/10">
              <StampCard def={def} grade={gr.grade} count={gr.count} compact enhanceLevel={state.enhance[collKey(gr.key, gr.grade)] ?? 0} evolved={!!state.evolved[collKey(gr.key, gr.grade)]} onClick={() => onDetail(gr.key, gr.grade)} />
              <button data-testid={`team-add-${gr.key}-${gr.grade}`} disabled={!canAdd} onClick={() => {
                const empty = team.findIndex((t) => !t)
                if (empty >= 0) g.setTeamSlot(empty, { key: gr.key, grade: gr.grade })
              }}
                className="mt-1.5 w-full rounded-full bg-violet-500 py-2 text-xs font-bold disabled:opacity-40">
                {inTeam ? 'Đã trong đội' : teamSlotsOwned >= 5 ? 'Đội đã đủ 5 tem' : gr.count - used <= 0 ? 'Hết tem trống' : 'Thêm vào đội'}
              </button>
            </div>
          )
        })}
        {ownedGroups.length === 0 ? <p className="text-white/70">Chưa có tem nào — mở gói tem để nhận.</p> : null}
      </div>
    </section>
  )
}

/** Tab Quân trại: xây/nâng cấp công trình tích tài nguyên theo thời gian + rương ngày. */
function CampSection({ state, g, nowTick }: { state: GameState; g: GameApi; nowTick: number }) {
  const chestClaimed = state.dailyChestDate === todayKey()
  return (
    <section className="panel-magic gold-frame rounded-3xl p-3">
      <h2 className="mb-1 text-lg font-black">🏕️ Quân trại</h2>
      <p className="mb-3 text-sm text-white/70">Công trình tích tài nguyên theo thời gian, kể cả khi tắt game (tối đa 8 giờ, tem NL tối đa 3).</p>

      <div className="mb-4 rounded-2xl bg-amber-400/15 p-3 ring-1 ring-amber-300/40">
        <p className="font-black">🎁 Rương hằng ngày</p>
        <p className="text-xs text-white/70">Mỗi ngày 1 rương: 100–300 xu, 1–3 ngọc, 1 tem Nguyên liệu.</p>
        <button data-testid="daily-chest" disabled={chestClaimed} onClick={() => { g.claimDailyChest(); playCoin() }}
          className="mt-2 rounded-full bg-amber-400 px-4 py-2 text-sm font-bold text-slate-900 disabled:opacity-40">
          {chestClaimed ? 'Đã nhận rương hôm nay · Mai quay lại!' : 'Mở rương ngày'}
        </button>
      </div>

      <div data-testid="weekly-missions" className="mb-4 rounded-2xl bg-sky-400/15 p-3 ring-1 ring-sky-300/40">
        <p className="font-black">📅 Nhiệm vụ tuần <span className="text-xs font-bold text-white/60">(reset thứ Hai · tuần {weekKey()})</span></p>
        <div className="mt-2 grid gap-2">
          {WEEKLY_MISSIONS.map((m) => {
            const done = (state.weeklyProgress[m.id] ?? 0) >= m.target
            const claimed = state.weeklyClaimed.includes(m.id)
            const prog = Math.min(state.weeklyProgress[m.id] ?? 0, m.target)
            return (
              <div key={m.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-900/60 p-2 ring-1 ring-white/10">
                <p className="min-w-[180px] flex-1 text-sm font-bold">{m.label} <span className="text-white/60">· {prog}/{m.target}</span></p>
                <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-sky-300" style={{ width: `${(prog / m.target) * 100}%` }} /></div>
                <span className="text-xs font-bold text-white/70">+{m.rewardCoins} xu{m.rewardGems ? ` +${m.rewardGems} ngọc` : ''}</span>
                <button data-testid={`claim-weekly-${m.id}`} disabled={!done || claimed} onClick={() => { g.claimWeeklyMission(m.id); playCoin() }}
                  className="rounded-full bg-sky-400 px-3 py-1.5 text-xs font-black text-slate-900 disabled:opacity-40">
                  {claimed ? 'Đã nhận' : done ? 'Nhận thưởng' : 'Chưa xong'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div data-testid="achievements" className="mb-4 rounded-2xl bg-amber-400/10 p-3 ring-1 ring-amber-300/30">
        <p className="font-black">🏆 Thành tích <span className="text-xs font-bold text-white/60">(mỗi thành tích nhận 1 lần)</span></p>
        <div className="mt-2 grid gap-2">
          {ACHIEVEMENTS.map((a) => {
            const done = achievementDone(state, a.id)
            const claimed = state.achievementClaimed.includes(a.id)
            return (
              <div key={a.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-900/60 p-2 ring-1 ring-white/10">
                <p className="min-w-[180px] flex-1 text-sm font-bold">{done || claimed ? '✅ ' : '🔒 '}{a.label} <span className="text-xs font-bold text-white/60">· {a.desc}</span></p>
                <span className="text-xs font-bold text-white/70">+{a.rewardCoins} xu{a.rewardGems ? ` +${a.rewardGems} ngọc` : ''}</span>
                <button data-testid={`claim-achievement-${a.id}`} disabled={!done || claimed} onClick={() => { g.claimAchievement(a.id); playCoin() }}
                  className="rounded-full bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-900 disabled:opacity-40">
                  {claimed ? 'Đã nhận' : done ? 'Nhận thưởng' : 'Chưa đạt'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {BUILDINGS.map((def) => {
          const b = state.camp[def.key]
          const pending = buildingPending(def.key, b.level, b.lastCollected, nowTick)
          const rate = buildingRate(def.key, b.level)
          const upCost = b.level > 0 && b.level < BUILDING_MAX_LEVEL ? buildingUpgradeCost(b.level + 1) : null
          const unit = def.produces === 'coins' ? 'xu' : def.produces === 'gems' ? 'ngọc' : 'tem NL'
          return (
            <div key={def.key} className="rounded-2xl bg-slate-900/60 p-3 ring-1 ring-white/10">
              <p className="text-4xl">{def.emoji}</p>
              <p className="mt-1 font-black">{def.name} {b.level > 0 ? `· Cấp ${b.level}/${BUILDING_MAX_LEVEL}` : '· Chưa xây'}</p>
              <p className="text-xs text-white/60">{def.desc}</p>
              {b.level > 0 ? (
                <>
                  <p className="mt-2 text-sm font-bold text-emerald-300">Đang chờ: {Math.floor(pending)} {unit} · +{rate.toFixed(1)} {unit}/giờ</p>
                  <div className="mt-2 flex gap-1.5">
                    <button data-testid={`collect-${def.key}`} disabled={pending < 1} onClick={() => { g.collectBuilding(def.key); playCoin() }}
                      className="flex-1 rounded-full bg-emerald-500 py-2 text-xs font-bold disabled:opacity-40">Thu hoạch</button>
                    {upCost ? (
                      <button data-testid={`upgrade-${def.key}`} disabled={state.coins < upCost.coins || state.gems < upCost.gems} onClick={() => g.upgradeBuilding(def.key)}
                        className="flex-1 rounded-full bg-violet-500 py-2 text-xs font-bold disabled:opacity-40">
                        Nâng cấp · {upCost.coins} xu{upCost.gems ? ` + ${upCost.gems} ngọc` : ''}
                      </button>
                    ) : <span className="flex-1 rounded-full bg-white/10 py-2 text-center text-xs font-bold">Tối đa</span>}
                  </div>
                </>
              ) : (
                <button data-testid={`build-${def.key}`} disabled={state.coins < def.buildCoins || state.gems < def.buildGems} onClick={() => g.buildBuilding(def.key)}
                  className="mt-2 w-full rounded-full bg-amber-400 py-2 text-xs font-bold text-slate-900 disabled:opacity-40">
                  Xây · {def.buildCoins} xu{def.buildGems ? ` + ${def.buildGems} ngọc` : ''}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

interface OnlineArenaProps {
  enabled: boolean
  user: OnlineUser | null
  displayName: string
  syncNote: string
  syncBusy: boolean
  opponents: OpponentProfile[]
  leaderboard: LeaderboardRow[]
  recentBattles: BattleRow[]
  onLoginDone: (user: OnlineUser, name: string) => void
  onLogout: () => void
  onUpload: () => void
  onDownload: () => void
  onRefresh: () => void
  onStartOnline: (opp: OpponentProfile) => void
}

/** Tab Đấu trường: PvP online với người thật + bộ tem Thủ + đối thủ giả lập + danh vọng. */
function ArenaSection({ state, g, defsMap, teamSlotsOwned, onStartArena, onDetail, online, live }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  teamSlotsOwned: (import('./game/types').TeamSlot | null)[]; onStartArena: (idx: number) => void
  onDetail: (key: string, grade: Grade) => void
  online: OnlineArenaProps
  live: { queueing: boolean; teamReady: boolean; onFindMatch: () => void; onCancelQueue: () => void }
}) {
  const [showDefense, setShowDefense] = useState(false)
  const rivals = rivalsForDay(todayKey())
  const defenseCount = state.defenseTeam.filter(Boolean).length
  const owned: { key: string; grade: Grade; count: number }[] = []
  Object.entries(state.collection).forEach(([k, count]) => {
    if (count <= 0 || k.startsWith('mat|')) return
    const [key, gr] = k.split('|')
    owned.push({ key, grade: Number(gr) as Grade, count })
  })
  return (
    <section className="panel-magic gold-frame rounded-3xl p-3">
      <h2 className="mb-1 text-lg font-black">⚔️ Đấu trường</h2>
      <p className="mb-3 text-sm text-white/70">Thắng được danh vọng và xu · đủ <b className="text-amber-300">{HONOUR_TO_UNLOCK_STAGE8} danh vọng</b> mở Tử Thần Trận (màn 8).</p>
      <AuthPanel enabled={online.enabled} user={online.user} displayName={online.displayName} syncNote={online.syncNote} busy={online.syncBusy}
        onLoginDone={online.onLoginDone} onLogout={online.onLogout} onUpload={online.onUpload} onDownload={online.onDownload} />
      {online.enabled && online.user ? (
        <>
        <div data-testid="live-arena" className="mb-5 rounded-2xl bg-violet-500/15 p-3 ring-1 ring-violet-300/40">
          <h3 className="font-black">⚡ Đấu trực tiếp · 1v1 theo lượt</h3>
          <p className="mb-2 text-xs text-white/70">Mỗi lượt {TURN_SECONDS} giây · thắng +{LIVE_WIN_HONOUR}, thua +{LIVE_LOSE_HONOUR} danh vọng · cần đủ 5 tem đội Công.</p>
          {live.queueing ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold">⏳ Đang tìm đối thủ…</p>
              <button data-testid="live-cancel" onClick={live.onCancelQueue} className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20">Hủy tìm trận</button>
            </div>
          ) : (
            <button data-testid="live-find" disabled={!live.teamReady} onClick={live.onFindMatch}
              className="rounded-full bg-violet-500 px-5 py-2.5 text-sm font-bold disabled:opacity-40">
              {live.teamReady ? '🔍 Tìm trận trực tiếp' : 'Cần đủ 5 tem ở đội Công để tìm trận'}
            </button>
          )}
        </div>
        <div className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <h3 className="font-black">🌐 Đối thủ online · đội thủ thật của người chơi khác</h3>
            <button data-testid="online-refresh" onClick={online.onRefresh}
              className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/20">🔄 Làm mới</button>
          </div>
          {online.opponents.length === 0 ? (
            <p className="mb-3 text-sm text-white/70">Chưa có đối thủ nào xếp đủ đội thủ. Xếp đủ 5 tem đội thủ bên dưới để người khác thách đấu bạn, và quay lại sau.</p>
          ) : (
            <div className="mb-3 grid gap-3 sm:grid-cols-3">
              {online.opponents.map((opp, i) => {
                const oppDefs = stampMapWith(opp.customStamps)
                return (
                  <div key={opp.id} className="rounded-2xl bg-slate-900/60 p-3 ring-1 ring-white/10">
                    <p className="font-black">{opp.displayName}</p>
                    <p className="text-xs text-white/60">🛡️ {opp.honour} danh vọng · Thắng {opp.arenaWins} · Thua {opp.arenaLosses}</p>
                    <div className="my-2 flex gap-1">
                      {opp.defenseTeam.filter(Boolean).map((t, j) => {
                        const d = oppDefs[t!.key]
                        if (!d) return null
                        return <span key={j} className="flex-1 rounded-lg bg-white/5 p-1 text-center text-[10px] ring-1 ring-white/10" title={`${d.name} · Bậc ${t!.grade}`}>{d.emoji}<br />B{t!.grade}</span>
                      })}
                    </div>
                    <button data-testid={`online-arena-${i}`} disabled={teamSlotsOwned.length === 0} onClick={() => online.onStartOnline(opp)}
                      className="w-full rounded-full bg-emerald-500 py-2 text-sm font-bold text-slate-900 disabled:opacity-40">Thách đấu online 5v5</button>
                  </div>
                )
              })}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div data-testid="leaderboard" className="rounded-2xl bg-slate-900/60 p-3 ring-1 ring-white/10">
              <p className="mb-2 font-black">🏆 Bảng danh vọng</p>
              {online.leaderboard.length === 0 ? <p className="text-xs text-white/60">Chưa có dữ liệu.</p> : online.leaderboard.slice(0, 10).map((row, i) => (
                <p key={row.id} className={`flex justify-between py-1 text-sm ${row.id === online.user?.id ? 'font-black text-amber-300' : ''}`}>
                  <span>{i + 1}. {row.displayName}</span>
                  <span>🛡️ {row.honour} · {row.arenaWins}T/{row.arenaLosses}B</span>
                </p>
              ))}
            </div>
            <div data-testid="battle-history" className="rounded-2xl bg-slate-900/60 p-3 ring-1 ring-white/10">
              <p className="mb-2 font-black">📜 Lịch sử đấu online của bạn</p>
              {online.recentBattles.length === 0 ? <p className="text-xs text-white/60">Chưa có trận online nào.</p> : online.recentBattles.slice(0, 5).map((b) => {
                const meAttacker = b.attackerId === online.user?.id
                const iWon = b.winnerId === online.user?.id
                const foe = meAttacker ? b.defenderName : b.attackerName
                return (
                  <p key={b.id} className="py-1 text-sm">
                    {iWon ? '✅ Thắng' : '❌ Thua'} {meAttacker ? 'thách đấu' : 'bị thách đấu bởi'} <b>{foe}</b>
                    <span className="text-xs text-white/50"> · {new Date(b.createdAt).toLocaleString('vi-VN')}</span>
                  </p>
                )
              })}
            </div>
          </div>
        </div>
        </>
      ) : null}
      <p className="mb-3 flex flex-wrap gap-2 text-sm font-bold">
        <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">🛡️ Danh vọng: {state.honour}</span>
        {HONOUR_MILESTONES.map((m) => (
          <span key={m.at} className={`rounded-full px-3 py-1.5 ring-1 ${state.honourRewards.includes(m.at) ? 'bg-emerald-500/30 ring-emerald-300/50' : 'bg-white/10 ring-white/20'}`}>
            {state.honourRewards.includes(m.at) ? '✅ ' : ''}{m.label}: +{m.coins} xu, +{m.gems} ngọc{m.chaos ? `, +${m.chaos} 🌀` : ''}
          </span>
        ))}
      </p>

      <h3 className="mb-2 font-black">Bộ tem Thủ · đội phòng thủ của bạn ({defenseCount}/5)</h3>
      <p className="mb-2 text-xs text-white/60">Đội thủ dùng bản sao tem, không tốn tem trong kho. Bấm ô đã xếp để gỡ.</p>
      <button data-testid="defense-picker-toggle" onClick={() => setShowDefense(!showDefense)}
        className="mb-3 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20">{showDefense ? '▴ Ẩn danh sách chọn tem' : '▾ Chọn tem vào đội thủ'}</button>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {state.defenseTeam.map((s, i) => (
          <button key={i} data-testid={`defense-slot-${i}`} onClick={() => g.setDefenseSlot(i, null)}
            className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/20">
            {i + 1}. {s ? `${defsMap[s.key].emoji} ${defsMap[s.key].name} · B${s.grade}` : 'Ô trống'}
          </button>
        ))}
      </div>
      {showDefense ? (
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {owned.map((gr) => {
          const def = defsMap[gr.key]
          const inDefense = state.defenseTeam.some((s) => s?.key === gr.key && s?.grade === gr.grade)
          return (
            <div key={`${gr.key}-${gr.grade}`} className="rounded-2xl bg-slate-900/60 p-2 ring-1 ring-white/10">
              <StampCard def={def} grade={gr.grade} count={gr.count} compact onClick={() => onDetail(gr.key, gr.grade)} />
              <button data-testid={`defense-select-${gr.key}-${gr.grade}`} disabled={inDefense || defenseCount >= 5}
                onClick={() => { const empty = state.defenseTeam.findIndex((s) => !s); if (empty >= 0) g.setDefenseSlot(empty, { key: gr.key, grade: gr.grade }) }}
                className="mt-1.5 w-full rounded-full bg-white/10 py-1.5 text-xs font-bold ring-1 ring-white/20 disabled:opacity-40">
                {inDefense ? 'Đã trong đội thủ' : 'Vào đội thủ'}
              </button>
            </div>
          )
        })}
        {owned.length === 0 ? <p className="text-white/70">Chưa có tem nào.</p> : null}
      </div>
      ) : null}

      <h3 className="mb-2 font-black">Đối thủ giả lập hôm nay</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {rivals.map((rival, i) => (
          <div key={rival.name} className="rounded-2xl bg-slate-900/60 p-3 ring-1 ring-white/10">
            <p className="text-4xl">{rival.emoji}</p>
            <p className="mt-1 font-black">{rival.name} · {rival.title}</p>
            <div className="my-2 flex gap-1">
              {rival.team.map((t, j) => {
                const d = STAMP_MAP[t.key]
                return <span key={j} className="flex-1 rounded-lg bg-white/5 p-1 text-center text-[10px] ring-1 ring-white/10" title={`${d.name} · Bậc ${t.grade}`}>{d.emoji}<br />B{t.grade}</span>
              })}
            </div>
            <p className="mb-2 text-xs text-white/70">Thưởng thắng: +{rival.honour} danh vọng, +{rival.coins} xu</p>
            <button data-testid={`arena-${i}`} disabled={teamSlotsOwned.length === 0} onClick={() => onStartArena(i)}
              className="w-full rounded-full bg-rose-500 py-2 text-sm font-bold disabled:opacity-40">Thách đấu 5v5</button>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-white/50">Đối thủ đổi mỗi ngày · đội bạn là đội Công · đối thủ do máy tạo từ tem mẫu.</p>
    </section>
  )
}

/** Trang Bạn bè: tìm người chơi, gửi/nhận lời kết bạn, xem bạn online, mời đấu trực tiếp. */
function FriendsSection({ state, onlineUser, onlineName, inviteWaiting, onInviteSent, onInviteCancel }: {
  state: GameState; onlineUser: OnlineUser | null; onlineName: string
  inviteWaiting: { matchId: string; friendName: string } | null
  onInviteSent: (matchId: string, friendName: string) => void
  onInviteCancel: () => void
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<FriendProfile[]>([])
  const [searching, setSearching] = useState(false)
  const [rows, setRows] = useState<FriendshipRow[]>([])
  const [profiles, setProfiles] = useState<Record<string, FriendProfile>>({})
  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set())
  const [busyId, setBusyId] = useState('')
  const [note, setNote] = useState('')
  const myId = onlineUser?.id ?? ''
  const teamReady = state.team.filter(Boolean).length === 5

  const refresh = useCallback(async () => {
    if (!onlineUser) return
    const r = await fetchFriendships(onlineUser.id)
    setRows(r)
    const ids = [...new Set(r.flatMap((x) => [x.requester_id, x.addressee_id]).filter((id) => id !== onlineUser.id))]
    const ps = await fetchProfilesByIds(ids)
    setProfiles(Object.fromEntries(ps.map((p) => [p.id, p])))
  }, [onlineUser])
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => {
    if (!onlineUser) return
    return openFriendsPresence(onlineUser.id, onlineName || onlineUser.email, setOnlineIds)
  }, [onlineUser, onlineName])

  const friends = rows.filter((r) => r.status === 'accepted')
  const incoming = rows.filter((r) => r.status === 'pending' && r.addressee_id === myId)
  const outgoing = rows.filter((r) => r.status === 'pending' && r.requester_id === myId)
  const friendIdOf = (r: FriendshipRow) => (r.requester_id === myId ? r.addressee_id : r.requester_id)
  const nameOf = (id: string) => profiles[id]?.displayName ?? 'Pháp sư'
  const honourOf = (id: string) => profiles[id]?.honour ?? 0
  const relationOf = (id: string): 'friend' | 'sent' | 'incoming' | 'none' => {
    const row = rows.find((r) => friendIdOf(r) === id)
    if (!row) return 'none'
    if (row.status === 'accepted') return 'friend'
    return row.requester_id === myId ? 'sent' : 'incoming'
  }

  const doSearch = async () => {
    if (!query.trim()) return
    setSearching(true)
    const res = await searchPlayers(query)
    setResults(res.filter((p) => p.id !== myId))
    setSearching(false)
  }
  const addFriend = async (id: string) => {
    setBusyId(id)
    const { ok, result, error } = await sendFriendRequest(id)
    setNote(ok ? (result === 'accepted' ? 'Hai bạn đã là bạn bè!' : result === 'already_friends' ? 'Hai bạn đã là bạn bè.' : result === 'already_pending' ? 'Đã gửi lời mời trước đó.' : 'Đã gửi lời kết bạn!') : `Không gửi được: ${error ?? 'lỗi không rõ.'}`)
    await refresh()
    setBusyId('')
  }
  const answerRequest = async (requesterId: string, accept: boolean) => {
    setBusyId(requesterId)
    const ok = await respondFriendRequest(requesterId, accept)
    setNote(ok ? (accept ? `Đã kết bạn với ${nameOf(requesterId)}!` : 'Đã từ chối lời kết bạn.') : 'Không trả lời được, thử lại sau.')
    await refresh()
    setBusyId('')
  }
  const inviteFriend = async (friendId: string) => {
    if (!onlineUser) return
    setBusyId(friendId)
    const snap = buildTeamSnapshot(state, onlineName || onlineUser.email)
    const { match, error } = await createDirectMatch(friendId, snap)
    if (!match) { setNote(`Không gửi được lời mời: ${error ?? 'lỗi không rõ.'}`); setBusyId(''); return }
    const ok = await sendInvite(friendId, 'invite', { kind: 'invite', from_id: onlineUser.id, from_name: onlineName || onlineUser.email, match_id: match.id })
    if (!ok) { setNote('Không gửi được lời mời (mất kết nối).'); await cancelDirectMatch(match.id); setBusyId(''); return }
    onInviteSent(match.id, nameOf(friendId))
    setBusyId('')
  }
  const unFriend = async (friendId: string) => {
    if (!window.confirm(`Xóa bạn ${nameOf(friendId)}?`)) return
    setBusyId(friendId)
    const ok = await removeFriend(friendId)
    setNote(ok ? `Đã xóa bạn ${nameOf(friendId)}.` : 'Không xóa được, thử lại sau.')
    await refresh()
    setBusyId('')
  }

  if (!onlineUser) {
    return (
      <section className="panel-magic gold-frame rounded-3xl p-4 text-center">
        <p className="text-5xl">🤝</p>
        <h2 className="wizard-title mt-2 text-xl font-black text-amber-200">Bạn bè</h2>
        <p className="mt-1 text-sm text-white/70">Đăng nhập tài khoản để kết bạn và mời đấu trực tiếp. Chơi khách chỉ đấu với máy.</p>
      </section>
    )
  }

  return (
    <section className="panel-magic gold-frame rounded-3xl p-3">
      <h2 className="wizard-title mb-1 text-lg font-black text-amber-200">🤝 Bạn bè · Mời đấu trực tiếp</h2>
      <p className="mb-3 text-sm text-white/70">Kết bạn theo tên hiển thị, xem ai đang online rồi mời đấu 1 trận 5v5 trực tiếp. Cần đủ 5 tem đội Công mới mời/nhận đấu được.</p>
      {note ? <p className="mb-3 rounded-full bg-slate-900/70 px-4 py-1.5 text-center text-sm text-amber-200 ring-1 ring-amber-300/30">{note}</p> : null}
      {inviteWaiting ? (
        <div data-testid="invite-waiting" className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-amber-400/15 px-4 py-2.5 ring-1 ring-amber-300/40">
          <p className="text-sm font-bold">⏳ Đang chờ <b>{inviteWaiting.friendName}</b> chấp nhận lời mời đấu… (tự hủy sau 60 giây)</p>
          <button data-testid="invite-cancel" onClick={() => void onInviteCancel()} className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/20">Hủy lời mời</button>
        </div>
      ) : null}

      <h3 className="mb-2 font-black">🔍 Tìm người chơi</h3>
      <div className="mb-2 flex gap-2">
        <input data-testid="friends-search-input" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void doSearch() }} placeholder="Nhập tên hiển thị của bạn bè…"
          className="min-w-0 flex-1 rounded-full bg-white/10 px-4 py-2 text-sm font-bold outline-none ring-1 ring-white/20" />
        <button data-testid="friends-search-btn" disabled={searching || !query.trim()} onClick={() => void doSearch()} className="shrink-0 rounded-full bg-violet-500 px-4 py-2 text-sm font-bold disabled:opacity-40">Tìm</button>
      </div>
      {results.length > 0 ? (
        <div className="mb-4 space-y-2">
          {results.map((p) => {
            const rel = relationOf(p.id)
            return (
              <div key={p.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/60 px-3 py-2 ring-1 ring-white/10">
                <p className="min-w-0"><b className="truncate">{p.displayName}</b> <span className="text-xs text-white/60">· 🛡️ {p.honour} danh vọng</span></p>
                {rel === 'friend' ? <span className="shrink-0 text-xs font-bold text-emerald-300">✅ Đã là bạn</span>
                  : rel === 'sent' ? <span className="shrink-0 text-xs font-bold text-amber-300">⏳ Đã gửi lời</span>
                  : rel === 'incoming' ? <span className="shrink-0 text-xs font-bold text-amber-300">⏳ Đang chờ bạn trả lời</span>
                  : <button data-testid={`friend-add-${p.id}`} disabled={busyId === p.id} onClick={() => void addFriend(p.id)} className="shrink-0 rounded-full bg-violet-500 px-4 py-1.5 text-xs font-bold disabled:opacity-40">Kết bạn</button>}
              </div>
            )
          })}
        </div>
      ) : null}

      {incoming.length > 0 ? (
        <>
          <h3 className="mb-2 font-black">📩 Lời kết bạn đang chờ ({incoming.length})</h3>
          <div data-testid="friends-incoming" className="mb-4 space-y-2">
            {incoming.map((r) => {
              const id = friendIdOf(r)
              return (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/60 px-3 py-2 ring-1 ring-amber-300/40">
                  <p className="min-w-0"><b className="truncate">{nameOf(id)}</b> <span className="text-xs text-white/60">muốn kết bạn với bạn</span></p>
                  <div className="flex shrink-0 gap-1.5">
                    <button data-testid={`friend-accept-${id}`} disabled={busyId === id} onClick={() => void answerRequest(id, true)} className="rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold disabled:opacity-40">Chấp nhận</button>
                    <button data-testid={`friend-decline-${id}`} disabled={busyId === id} onClick={() => void answerRequest(id, false)} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/20 disabled:opacity-40">Từ chối</button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : null}

      {outgoing.length > 0 ? (
        <>
          <h3 className="mb-2 font-black">📤 Lời đã gửi, đang chờ trả lời ({outgoing.length})</h3>
          <div data-testid="friends-outgoing" className="mb-4 space-y-2">
            {outgoing.map((r) => {
              const id = friendIdOf(r)
              return (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/60 px-3 py-2 ring-1 ring-white/10">
                  <p className="min-w-0"><b className="truncate">{nameOf(id)}</b></p>
                  <button data-testid={`friend-cancel-${id}`} disabled={busyId === id} onClick={async () => { setBusyId(id); await cancelFriendRequest(id, myId); await refresh(); setBusyId('') }} className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/20 disabled:opacity-40">Hủy lời mời</button>
                </div>
              )
            })}
          </div>
        </>
      ) : null}

      <h3 className="mb-2 font-black">👥 Bạn bè của bạn ({friends.length})</h3>
      {friends.length === 0 ? <p className="mb-2 text-sm text-white/60">Chưa có bạn nào — tìm tên hiển thị của bạn bè ở trên để kết bạn.</p> : (
        <div data-testid="friends-list" className="grid gap-3 sm:grid-cols-2">
          {friends.map((r) => {
            const id = friendIdOf(r)
            const online = onlineIds.has(id)
            return (
              <div key={r.id} className="rounded-2xl bg-slate-900/60 p-3 ring-1 ring-white/10">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${online ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,.9)]' : 'bg-white/25'}`} title={online ? 'Đang online' : 'Đang offline'} />
                  <p className="min-w-0 flex-1"><b className="truncate">{nameOf(id)}</b> <span className="text-xs text-white/60">· 🛡️ {honourOf(id)}</span></p>
                  <span className="shrink-0 text-xs font-bold text-white/60">{online ? 'Online' : 'Offline'}</span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <button data-testid={`friend-invite-${id}`} disabled={!online || !teamReady || !!inviteWaiting || busyId === id} title={!teamReady ? 'Cần đủ 5 tem đội Công' : !online ? 'Bạn đang offline' : 'Mời đấu trực tiếp 5v5'}
                    onClick={() => void inviteFriend(id)} className="flex-1 rounded-full bg-rose-500 py-2 text-xs font-bold disabled:opacity-40">⚡ Mời đấu</button>
                  <button data-testid={`friend-remove-${id}`} disabled={busyId === id} onClick={() => void unFriend(id)} className="rounded-full bg-white/10 px-3 py-2 text-xs font-bold ring-1 ring-white/20 disabled:opacity-40">Xóa bạn</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

/** Tab Tạo tem: tự thiết kế tem của mình, tốn 300 xu, tối đa 20 tem. */
function MakerSection({ state, g, onDetail }: { state: GameState; g: GameApi; onDetail: (def: StampDef, grade: Grade) => void }) {
  const [name, setName] = useState('')
  const [element, setElement] = useState<Element>('water')
  const [role, setRole] = useState<Role>('human')
  const [rarity, setRarity] = useState<Rarity>('green')
  const [emoji, setEmoji] = useState('🧙')
  const [gradient, setGradient] = useState(CUSTOM_GRADIENTS[0])
  const [skillEffect, setSkillEffect] = useState<SkillEffect>('damage')
  const [skillName, setSkillName] = useState('Kỹ Năng Mới')
  const preview: StampDef = {
    key: 'preview', name: name.trim() || 'Tem Mới', element, role, rarity, emoji, gradient,
    hp: 0, atk: 0, def: 0, spd: 0, skillName, skillDesc: '', skillEffect, skillMult: 0,
  }
  const inUse = (key: string) => [...state.team, ...state.defenseTeam].some((s) => s?.key === key) || state.leader?.key === key
  return (
    <section className="panel-magic gold-frame rounded-3xl p-3">
      <h2 className="mb-1 text-lg font-black">✏️ Tự tạo tem</h2>
      <p className="mb-3 text-sm text-white/70">Tem tạo ra ở bậc 1, xếp đội/cường hóa/ra trận như tem thường (không ghép). Giá {CUSTOM_CREATE_COINS} xu, tối đa {CUSTOM_MAX} tem.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-slate-900/60 p-3 ring-1 ring-white/10">
          <label className="mb-1 block text-xs font-bold text-white/70">Tên tem</label>
          <input data-testid="maker-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Ví dụ: Rồng Bóng Đêm"
            className="mb-3 w-full rounded-xl bg-white/10 px-3 py-2 font-bold outline-none ring-1 ring-white/20" />
          <label className="mb-1 block text-xs font-bold text-white/70">Tên kỹ năng</label>
          <input data-testid="maker-skill-name" value={skillName} onChange={(e) => setSkillName(e.target.value)} maxLength={24}
            className="mb-3 w-full rounded-xl bg-white/10 px-3 py-2 font-bold outline-none ring-1 ring-white/20" />
          <p className="mb-1 text-xs font-bold text-white/70">Hệ</p>
          <div className="mb-3 flex gap-1.5">
            {(['water', 'fire', 'lightning'] as const).map((e) => (
              <button key={e} data-testid={`maker-element-${e}`} onClick={() => setElement(e)}
                className={`flex-1 rounded-full py-2 text-sm font-bold ring-1 ${element === e ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{ELEMENT_ICON[e]} {ELEMENT_LABEL[e]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Lớp</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(['human', 'tanker', 'demon', 'god', 'healer'] as const).map((r) => (
              <button key={r} data-testid={`maker-role-${r}`} onClick={() => setRole(r)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${role === r ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{ROLE_LABEL[r]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Độ hiếm</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {RARITY_ORDER.map((r) => (
              <button key={r} data-testid={`maker-rarity-${r}`} onClick={() => setRarity(r)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${rarity === r ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{RANK_LABEL[r]} · {RARITY_LABEL[r]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Kỹ năng</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(['damage', 'heal', 'shield', 'stun', 'burn', 'drain'] as const).map((ef) => (
              <button key={ef} data-testid={`maker-skill-${ef}`} onClick={() => setSkillEffect(ef)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${skillEffect === ef ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>
                {ef === 'damage' ? 'Sát thương' : ef === 'heal' ? 'Hồi máu' : ef === 'shield' ? 'Khiên' : ef === 'stun' ? 'Choáng' : ef === 'burn' ? 'Đốt' : 'Hút máu'}
              </button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Hình emoji</p>
          <div className="mb-3 flex flex-wrap gap-1">
            {CUSTOM_EMOJIS.map((em) => (
              <button key={em} data-testid={`maker-emoji-${em}`} onClick={() => setEmoji(em)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-2xl ring-1 ${emoji === em ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{em}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Màu nền</p>
          <div className="mb-3 flex gap-1.5">
            {CUSTOM_GRADIENTS.map((gr, i) => (
              <button key={gr} data-testid={`maker-gradient-${i}`} onClick={() => setGradient(gr)}
                className={`h-9 flex-1 rounded-xl bg-gradient-to-br ${gr} ring-2 ${gradient === gr ? 'ring-yellow-300' : 'ring-white/20'}`} aria-label={`Màu ${i + 1}`} />
            ))}
          </div>
          <button data-testid="maker-create" disabled={!name.trim() || state.coins < CUSTOM_CREATE_COINS || state.customStamps.length >= CUSTOM_MAX}
            onClick={() => { const key = g.createCustomStamp({ name, element, role, rarity, emoji, gradient, skillEffect, skillName }); if (key) setName('') }}
            className="w-full rounded-full bg-amber-400 py-2.5 font-bold text-slate-900 disabled:opacity-40">
            Tạo tem · {CUSTOM_CREATE_COINS} xu ({state.customStamps.length}/{CUSTOM_MAX})
          </button>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold text-white/70">Xem trước</p>
          <div className="mx-auto max-w-[280px]">
            <StampCard def={preview} grade={1} count={1} onClick={() => onDetail(preview, 1)} />
          </div>
          <h3 className="mb-2 mt-4 font-black">Tem bạn đã tạo ({state.customStamps.length})</h3>
          {state.customStamps.length === 0 ? <p className="text-sm text-white/60">Chưa có tem tự tạo nào.</p> : (
            <div className="grid grid-cols-2 gap-3">
              {state.customStamps.map((c) => (
                <div key={c.key}>
                  <StampCard def={c} grade={1} count={state.collection[collKey(c.key, 1)] ?? 0} onClick={() => onDetail(c, 1)} />
                  <button data-testid={`delete-custom-${c.key}`} disabled={inUse(c.key)} onClick={() => g.deleteCustomStamp(c.key)}
                    className="mt-1.5 w-full rounded-full bg-white/10 py-1.5 text-xs font-bold ring-1 ring-white/20 disabled:opacity-40">
                    {inUse(c.key) ? 'Đang trong đội, không xóa được' : 'Xóa tem này'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function Filter({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${active ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{label}</button>
  )
}

/** Bản đồ như ảnh mẫu: đảo xanh, núi lửa bên phải, đường mòn chấm nối các nút màn. */
function WorldMap({ chapter, teamReady, unlockedStage, clearedStage, eventClearedToday, honour, onSelect }: {
  chapter: number; teamReady: boolean; unlockedStage: number; clearedStage: number; eventClearedToday: boolean; honour: number; onSelect: (id: number) => void
}) {
  return (
    <div className="world-map relative aspect-[16/10] w-full overflow-hidden rounded-3xl ring-2 ring-white/25 sm:aspect-[16/8]">
      <span className="cloud-drift pointer-events-none absolute left-[10%] top-[4%] z-10 text-4xl" aria-hidden>☁️</span>
      <span className="cloud-drift pointer-events-none absolute left-[52%] top-[2%] z-10 text-3xl" style={{ animationDelay: '1.5s' }} aria-hidden>☁️</span>
      <span className="twinkle pointer-events-none absolute left-[30%] top-[10%] z-10 text-lg" aria-hidden>✨</span>
      <span className="floaty pointer-events-none absolute right-[28%] top-[12%] z-10 text-xl" aria-hidden>🦅</span>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d="M18,72 C28,60 30,52 38,52 C48,52 50,68 58,62 C66,56 68,44 74,38 C80,32 82,48 86,58" fill="none" stroke="#fff7cc" strokeWidth="1.4" strokeDasharray="2.2 2" strokeLinecap="round" opacity="0.85" />
      </svg>
      <span className="floaty absolute left-[6%] top-[8%] text-4xl drop-shadow-lg" aria-hidden>🏰</span>
      <span className="absolute left-[24%] top-[18%] text-2xl" aria-hidden>🌲</span>
      <span className="absolute left-[30%] top-[30%] text-2xl" aria-hidden>🌲</span>
      <span className="absolute left-[12%] top-[42%] text-2xl" aria-hidden>🌲</span>
      <span className="absolute left-[48%] top-[20%] text-2xl" aria-hidden>🏯</span>
      <span className="absolute right-[6%] top-[18%] text-5xl drop-shadow-lg" aria-hidden>🌋</span>
      <span className="absolute bottom-[6%] left-[42%] text-2xl" aria-hidden>🌊</span>
      <span className="absolute bottom-[10%] right-[22%] text-xl" aria-hidden>💎</span>
      <span className="absolute left-[4%] top-[62%] rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-bold">Rừng Sương</span>
      <span className="absolute right-[4%] top-[52%] rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-bold">Núi Lửa</span>

      {STAGES.filter((stage) => stage.event === 'siege' || chapterOf(stage.id) === chapter).map((stage) => {
        const isEvent = stage.event === 'siege'
        const honourLocked = stage.id === 8 && honour < HONOUR_TO_UNLOCK_STAGE8 && clearedStage < 8
        const locked = isEvent ? false : honourLocked || stage.id > unlockedStage
        const cleared = isEvent ? eventClearedToday : stage.id <= clearedStage
        const isCurrent = !isEvent && stage.id === unlockedStage && !cleared
        const enemy = STAMP_MAP[stage.team[0].key]
        return (
          <div key={stage.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${stage.map.x}%`, top: `${stage.map.y}%` }}>
            <button data-testid={`map-stage-${stage.id}`} disabled={locked || !teamReady || (isEvent && eventClearedToday)} onClick={() => onSelect(stage.id)}
              className={`flex h-11 w-11 items-center justify-center rounded-full text-lg font-black shadow-lg ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${isEvent ? 'bg-amber-400 text-slate-900 ring-yellow-200' : cleared ? 'bg-amber-300 text-slate-900 ring-amber-100' : isCurrent ? 'map-node-current bg-white text-slate-900 ring-yellow-300' : 'bg-slate-700 text-white ring-slate-500'}`}
              aria-label={stage.name}>
              {isEvent ? '🎁' : cleared ? '✓' : locked ? '🔒' : stage.id}
            </button>
            <span className="mt-1 block whitespace-nowrap rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold">{isEvent ? '🎁 Chinh Phạt Siêu Siêu Hiếm' : `${stage.icon} ${enemy.name}`}</span>
          </div>
        )
      })}
      <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold">🗺️ Bấm nút màn để đấu 5v5 · Thắng để mở màn tiếp</span>
    </div>
  )
}

type SkillFx = { actorUid: string; targetUid: string | null; skillName: string; element: Element; effect: SkillEffect; id: number } | null

/**
 * Trận trực tiếp 1v1: 2 máy cùng chạy một máy trạng thái trận giống hệt nhau.
 * Nước đi của mình được gửi qua Realtime Broadcast rồi áp tại chỗ; nước đi
 * của đối thủ nhận được thì áp y hệt. Không có AI, không có ngẫu nhiên.
 */
function LiveBattle({ match, myTag, myId, myName, opponentId, opponentName, g, onExit, onRematch, onDetail }: {
  match: LiveMatchRow; myTag: LiveTag; myId: string; myName: string; opponentId: string; opponentName: string
  g: GameApi; onExit: () => void; onRematch: () => void; onDetail: (u: BattleUnit) => void
}) {
  const [battle, setBattle] = useState<BattleState>(() => ({
    stageId: 0,
    units: buildLiveUnits(match, myTag),
    round: 1,
    log: [`⚡ Trận trực tiếp với ${opponentName}!`, `Mỗi lượt ${TURN_SECONDS} giây — hết giờ tự đánh thường.`],
    winner: null,
    arena: { rivalIdx: -1, rivalName: opponentName, honour: LIVE_WIN_HONOUR, coins: ONLINE_WIN_COINS },
  }))
  const battleRef = useRef(battle)
  useEffect(() => { battleRef.current = battle }, [battle])
  const [fx, setFx] = useState<{ uid: string; text: string; id: number } | null>(null)
  const [skillFx, setSkillFx] = useState<{ actorUid: string; targetUid: string | null; skillName: string; element: Element; effect: SkillEffect; id: number } | null>(null)
  const [turnStarted, setTurnStarted] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(TURN_SECONDS)
  const [opponentOnline, setOpponentOnline] = useState(true)
  const [graceArmed, setGraceArmed] = useState(false)
  const [graceLeft, setGraceLeft] = useState<number | null>(null)
  const [channelReady, setChannelReady] = useState(false)
  const seqRef = useRef(0)
  const appliedRef = useRef<Set<string>>(new Set())
  const resultApplied = useRef(false)
  /** Log nước đi cả 2 bên — gửi lên máy chủ để chạy lại trận đấu, chống gian lận. */
  const liveLogRef = useRef<VerifiedAction[]>([])
  /** 'opponent': đối thủ mất kết nối quá 15s; 'me': mình rời trận giữa chừng. */
  const forfeitRef = useRef<'opponent' | 'me' | null>(null)
  const channelRef = useRef<ReturnType<typeof openLiveChannel>>(null)
  const fxTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const skillTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const aliveSorted = useMemo(() => {
    const actives = [activeUnit(battle.units, 'player'), activeUnit(battle.units, 'enemy')].filter(Boolean) as BattleUnit[]
    return [...actives].sort((a, b) => b.spd - a.spd)
  }, [battle])
  const currentActor = useMemo(() => {
    if (battle.winner) return null
    return aliveSorted.find((u) => !u.acted) ?? null
  }, [battle, aliveSorted])

  function showFx(uid: string, text: string) {
    setFx({ uid, text, id: Date.now() })
    if (fxTimer.current) clearTimeout(fxTimer.current)
    fxTimer.current = setTimeout(() => setFx(null), 900)
  }
  function showSkillFx(actor: BattleUnit, targetUid: string | null) {
    setSkillFx({ actorUid: actor.uid, targetUid, skillName: actor.skillName, element: actor.element, effect: actor.skillEffect, id: Date.now() })
    if (skillTimer.current) clearTimeout(skillTimer.current)
    skillTimer.current = setTimeout(() => setSkillFx(null), 1200)
  }

  /** Áp một nước đi vào trạng thái trận (dùng cho cả nước của mình và của đối thủ). */
  function applyLocalAction(actorUid: string, targetUid: string | null, useSkill: boolean) {
    const b = battleRef.current
    if (!b || b.winner) return
    const actor = b.units.find((u) => u.uid === actorUid)
    if (!actor || actor.hp <= 0) return
    if (useSkill) playSkill(); else playAttack()
    const res = applyAction(b.units, actorUid, targetUid, useSkill)
    if (useSkill && actor) showSkillFx(actor, actor.skillEffect === 'heal' || actor.skillEffect === 'shield' ? actorUid : targetUid)
    const dmgEvent = res.events.find((e) => e.kind === 'skill' || e.kind === 'attack' || e.kind === 'heal')
    if (dmgEvent) {
      showFx(dmgEvent.targetUid ?? actorUid, dmgEvent.kind === 'heal' ? `+${dmgEvent.amount}` : `-${dmgEvent.amount}`)
      if (dmgEvent.kind !== 'heal') playHit()
    }
    const winner = battleWinner(res.units)
    const enterLogs = (['player', 'enemy'] as const).flatMap((side) => {
      const before = activeUnit(b.units, side)
      const after = activeUnit(res.units, side)
      return before && after && before.uid !== after.uid ? [`${after.name} ra trận thay ${before.name}!`] : []
    })
    setBattle({ ...b, units: res.units, log: [...b.log, ...res.events.map((e) => e.text), ...enterLogs].slice(-30), winner: winner ?? b.winner })
    setTurnStarted('')
    setSecondsLeft(TURN_SECONDS)
  }

  function applyLocalSwap(targetUid: string, side: 'player' | 'enemy') {
    const b = battleRef.current
    if (!b || b.winner) return
    const units = applySwapUnits(b.units, side, targetUid)
    if (units === b.units) return
    const chosen = units.find((u) => u.uid === targetUid)!
    const current = activeUnit(b.units, side)!
    setBattle({ ...b, units, log: [...b.log, `${chosen.name} vào thay ${current.name}! (đổi tem tốn 1 lượt)`].slice(-30) })
    setTurnStarted('')
    setSecondsLeft(TURN_SECONDS)
  }

  function myAct(useSkill: boolean) {
    const b = battleRef.current
    if (!b || !currentActor || currentActor.side !== 'player' || b.winner) return
    if (useSkill && currentActor.energy < 3) return
    const enemy = activeUnit(b.units, 'enemy')
    const seq = ++seqRef.current
    appliedRef.current.add(`${myTag}:${seq}`)
    liveLogRef.current.push({ kind: 'act', actorUid: currentActor.uid, targetUid: enemy?.uid ?? null, useSkill })
    if (channelRef.current) void sendLiveAction(channelRef.current, { kind: 'act', seq, sender: myTag, actorUid: currentActor.uid, targetUid: enemy?.uid ?? null, useSkill })
    applyLocalAction(currentActor.uid, enemy?.uid ?? null, useSkill)
  }

  function mySwap(targetUid: string) {
    const b = battleRef.current
    if (!b || !currentActor || currentActor.side !== 'player' || b.winner) return
    const seq = ++seqRef.current
    appliedRef.current.add(`${myTag}:${seq}`)
    liveLogRef.current.push({ kind: 'swap', targetUid })
    if (channelRef.current) void sendLiveAction(channelRef.current, { kind: 'swap', seq, sender: myTag, targetUid })
    applyLocalSwap(targetUid, 'player')
  }

  const handleRemote = useCallback((msg: LiveActionMsg) => {
    const key = `${msg.sender}:${msg.seq}`
    if (appliedRef.current.has(key)) return
    appliedRef.current.add(key)
    if (msg.kind === 'act') {
      liveLogRef.current.push({ kind: 'act', actorUid: msg.actorUid, targetUid: msg.targetUid, useSkill: msg.useSkill })
      applyLocalAction(msg.actorUid, msg.targetUid, msg.useSkill)
    } else {
      liveLogRef.current.push({ kind: 'swap', targetUid: msg.targetUid })
      applyLocalSwap(msg.targetUid, 'enemy')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const ch = openLiveChannel(match.id, myId, myName, handleRemote, (online) => setOpponentOnline(online))
    channelRef.current = ch
    setChannelReady(!!ch)
    return () => { if (ch && supabase) void supabase.removeChannel(ch) }
  }, [match.id, myId, myName, handleRemote])

  useEffect(() => {
    const t = setTimeout(() => setGraceArmed(true), 8000)
    return () => clearTimeout(t)
  }, [])

  // Mất kết nối: chờ 15 giây, đối thủ không quay lại thì thắng bỏ cuộc.
  useEffect(() => {
    if (opponentOnline || !graceArmed || battle.winner) { setGraceLeft(null); return }
    setGraceLeft(DISCONNECT_GRACE_SECONDS)
    const t = setInterval(() => setGraceLeft((v) => (v === null ? null : v - 1)), 1000)
    return () => clearInterval(t)
  }, [opponentOnline, graceArmed, battle.winner])
  useEffect(() => {
    if (graceLeft === 0 && !battleRef.current.winner) {
      forfeitRef.current = 'opponent'
      setBattle((b) => (b ? { ...b, winner: 'player', log: [...b.log, `${opponentName} mất kết nối — bạn thắng!`] } : b))
    }
  }, [graceLeft, opponentName])

  // Đầu lượt: đốt/choáng — y hệt trận thường.
  useEffect(() => {
    if (!currentActor || turnStarted === currentActor.uid) return
    setTurnStarted(currentActor.uid)
    const res = startTurn(battle.units, currentActor.uid)
    if (res.events.length) {
      setBattle((b) => (b ? { ...b, units: res.units, log: [...b.log, ...res.events.map((e) => e.text)] } : b))
    }
  }, [battle, currentActor, turnStarted])

  // Hết lượt cả 2 bên: vòng mới.
  useEffect(() => {
    if (battle.winner || currentActor) return
    if (!battle.units.some((u) => u.hp > 0)) return
    const t = setTimeout(() => {
      setBattle((b) => {
        if (!b) return b
        const actives = new Set([activeUnit(b.units, 'player')?.uid, activeUnit(b.units, 'enemy')?.uid].filter(Boolean))
        const units = b.units.map((u) => (actives.has(u.uid) ? { ...u, acted: false, energy: Math.min(3, u.energy + 1) } : { ...u, acted: true }))
        return { ...b, units, round: b.round + 1, log: [...b.log, `— Vòng ${b.round + 1} —`] }
      })
      setTurnStarted('')
    }, 500)
    return () => clearTimeout(t)
  }, [battle, currentActor])

  // Đồng hồ lượt: reset mỗi khi đổi người đánh, đếm ngược từng giây.
  useEffect(() => { setSecondsLeft(TURN_SECONDS) }, [currentActor?.uid])
  useEffect(() => {
    if (battle.winner || !currentActor) return
    const t = setInterval(() => setSecondsLeft((v) => Math.max(0, v - 1)), 1000)
    return () => clearInterval(t)
  }, [battle.winner, currentActor])
  // Hết giờ mà là lượt mình: tự đánh thường.
  useEffect(() => {
    if (secondsLeft === 0 && currentActor?.side === 'player' && !battle.winner) myAct(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, currentActor, battle.winner])

  // Ghi kết quả 1 lần duy nhất (cả 2 máy đều gọi, máy chủ chỉ tính lần đầu).
  useEffect(() => {
    if (!battle.winner || resultApplied.current) return
    resultApplied.current = true
    const won = battle.winner === 'player'
    if (won) playWin(); else playLose()
    void (async () => {
      // Chống gian lận: máy chủ chạy lại trận từ log nước đi rồi mới cộng điểm.
      const v = await verifyBattle({
        kind: 'live',
        matchId: match.id,
        winnerId: won ? myId : opponentId,
        actions: liveLogRef.current,
        forfeit: forfeitRef.current ?? undefined,
      })
      if (v.ok) {
        g.applyOnlineArenaResult(won, v.honour, ONLINE_WIN_COINS, opponentName)
      } else if (v.notDeployed) {
        try {
          const honour = await recordLiveResult(match.id, won ? myId : opponentId)
          g.applyOnlineArenaResult(won, honour, ONLINE_WIN_COINS, opponentName,
            'Máy chủ xác minh chưa triển khai — kết quả ghi theo cách cũ, chưa chống gian lận.')
        } catch {
          g.applyOnlineArenaResult(won, null, ONLINE_WIN_COINS, opponentName, 'Không ghi được kết quả lên máy chủ.')
        }
      } else {
        g.notify(`Kết quả chưa được xác minh: ${v.error} Danh vọng không thay đổi.`)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle.winner])

  // Rời trận giữa chừng = bỏ cuộc: ghi thua để đối thủ được cộng điểm.
  async function handleExit() {
    const b = battleRef.current
    if (b && !b.winner && !resultApplied.current) {
      resultApplied.current = true
      const v = await verifyBattle({
        kind: 'live',
        matchId: match.id,
        winnerId: opponentId,
        actions: liveLogRef.current,
        forfeit: 'me',
      })
      if (v.ok) {
        g.applyOnlineArenaResult(false, v.honour, ONLINE_WIN_COINS, opponentName)
      } else if (v.notDeployed) {
        try {
          const honour = await recordLiveResult(match.id, opponentId)
          g.applyOnlineArenaResult(false, honour, ONLINE_WIN_COINS, opponentName)
        } catch { /* bỏ qua: đối thủ vẫn được tính thắng khi mình mất kết nối */ }
      }
      // verify bị từ chối: không cộng điểm; đối thủ vẫn được tính thắng
      // khi họ gửi kết quả thắng do mình mất kết nối.
    }
    onExit()
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-black">⚡ Đấu trực tiếp · {opponentName}</h2>
        <span data-testid="live-connection" className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/20">
          {channelReady ? (opponentOnline ? '🟢 Đối thủ đang kết nối' : graceLeft !== null ? `🟡 Đối thủ mất kết nối — thắng sau ${graceLeft}s` : '🟡 Đối thủ mất kết nối…') : '⏳ Đang vào phòng…'}
        </span>
      </div>
      <div className="mb-2 rounded-2xl bg-slate-900/70 p-2.5 ring-1 ring-white/10">
        <p className="mb-1.5 text-center text-sm font-bold">
          {battle.winner ? (battle.winner === 'player' ? '🏆 Bạn thắng!' : '💥 Bạn thua trận.') : currentActor ? (currentActor.side === 'player' ? `Lượt của bạn — còn ${secondsLeft}s` : `Lượt của ${opponentName} — còn ${secondsLeft}s`) : 'Chuẩn bị vòng mới…'}
        </p>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full transition-all duration-1000 ${secondsLeft <= 5 ? 'bg-rose-400' : 'bg-amber-300'}`} style={{ width: `${(secondsLeft / TURN_SECONDS) * 100}%` }} />
        </div>
      </div>
      <BattleView battle={battle} currentActor={currentActor} fx={fx} skillFx={skillFx} onAct={myAct} onSwap={mySwap} onExit={() => void handleExit()} onRematch={onRematch} onDetail={onDetail} />
    </section>
  )
}

function BattleView({ battle, currentActor, fx, skillFx, onAct, onSwap, onExit, onRematch, onDetail }: {
  battle: BattleState; currentActor: BattleUnit | null; fx: { uid: string; text: string; id: number } | null; skillFx: SkillFx;
  onAct: (useSkill: boolean) => void; onSwap: (uid: string) => void; onExit: () => void; onRematch: () => void; onDetail: (u: BattleUnit) => void
}) {
  const player = activeUnit(battle.units, 'player') ?? battle.units.find((u) => u.side === 'player')!
  const enemy = activeUnit(battle.units, 'enemy') ?? battle.units.find((u) => u.side === 'enemy')!
  const isPlayerTurn = !!currentActor && currentActor.side === 'player'
  const skillIcon = skillFx ? (skillFx.effect === 'heal' ? '💚' : skillFx.effect === 'shield' ? '🛡️' : skillFx.effect === 'stun' ? '💫' : skillFx.effect === 'burn' ? '🔥' : skillFx.effect === 'drain' ? '🩸' : ELEMENT_ICON[skillFx.element]) : ''
  const skillTarget = skillFx ? battle.units.find((u) => u.uid === skillFx.targetUid) ?? battle.units.find((u) => u.uid === skillFx.actorUid) : null
  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-black">Vòng {battle.round} · {battle.arena ? `Đấu trường · ${battle.arena.rivalName}` : STAGES.find((s) => s.id === battle.stageId)?.name} · 5 đấu 5 tuần tự</h2>
        <button onClick={onExit} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold ring-1 ring-white/20">Rời trận</button>
      </div>

      {/* Thông tin 5 thành viên mỗi đội, 2 bên ở trên — như ảnh mẫu. Bấm tem dự bị để đổi tem (tốn 1 lượt). */}
      <div className="mb-2 flex items-start justify-between gap-3">
        <TeamRoster units={battle.units.filter((u) => u.side === 'player')} activeUid={player.uid} currentUid={currentActor?.uid} label="ĐỘI BẠN" side="player"
          canSwap={isPlayerTurn && !battle.winner} onSwap={onSwap} />
        <TeamRoster units={battle.units.filter((u) => u.side === 'enemy')} activeUid={enemy.uid} currentUid={currentActor?.uid} label="ĐỘI ĐỊCH" side="enemy" />
      </div>

      <motion.div className="battle-field relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl p-3 ring-2 ring-amber-300/60 sm:p-4"
        animate={skillFx ? { x: [0, -9, 9, -6, 6, 0], y: [0, 3, -3, 2, 0] } : { x: 0, y: 0 }}
        transition={{ duration: 0.55 }}
        style={{ backgroundImage: `url(${bgIslandImg})`, backgroundSize: 'cover', backgroundPosition: 'center 42%' }}>
        {fx ? <ParticleBurst key={`hit-${fx.id}`} triggerId={fx.id} color={ELEMENT_COLOR[battle.units.find((u) => u.uid === fx.uid)?.element ?? 'water']} originX={battle.units.find((u) => u.uid === fx.uid)?.side === 'enemy' ? 78 : 22} originY={battle.units.find((u) => u.uid === fx.uid)?.side === 'enemy' ? 30 : 68} count={30} /> : null}
        {skillFx ? <ParticleBurst key={`skill-${skillFx.id}`} triggerId={skillFx.id} color={ELEMENT_COLOR[skillFx.element]} originX={skillTarget?.side === 'enemy' ? 78 : 22} originY={skillTarget?.side === 'enemy' ? 30 : 68} count={60} /> : null}
        <p className="relative z-10 mx-auto mb-2 w-fit rounded-full bg-black/45 px-3 py-1 text-center text-sm font-bold text-white">
          {battle.winner ? (battle.winner === 'player' ? '🏆 Bạn thắng!' : '💥 Bạn thua trận.') : currentActor ? `Lượt của: ${currentActor.name} (${currentActor.side === 'player' ? 'bên bạn' : 'bên địch'})` : 'Chuẩn bị vòng mới…'}
        </p>
        {/* So le như ảnh mẫu: địch (phải) nằm trên, bạn (trái) nằm dưới. */}
        <div className="relative z-10 min-h-0 flex-1">
          <div className="absolute right-0 top-0 w-[46%]">
            <SoloUnit unit={enemy} fx={fx} variant="enemy" isCurrent={currentActor?.uid === enemy.uid} skillActive={skillFx?.actorUid === enemy.uid} />
          </div>
          <div className="absolute bottom-0 left-0 w-[46%]">
            <SoloUnit unit={player} fx={fx} variant="player" isCurrent={currentActor?.uid === player.uid} skillActive={skillFx?.actorUid === player.uid} />
          </div>
          <span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow">⚔️</span>
        </div>
        <p className="relative z-10 mx-auto mt-2 w-fit rounded-full bg-black/35 px-3 py-0.5 text-center text-xs font-bold text-white">Nước khắc Lửa · Lửa khắc Sét · Sét khắc Nước · Hệ khắc gây 1.4x, hệ bị khắc chỉ 0.7x</p>
        {skillFx ? (
            <div key={skillFx.id} className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
              <div className="absolute inset-0 opacity-45" style={{ background: `radial-gradient(circle at ${skillTarget?.side === 'enemy' ? '78%' : '22%'} 50%, ${ELEMENT_COLOR[skillFx.element]}, transparent 62%)` }} />
              <div data-testid="skill-overlay" className="skill-banner relative rounded-3xl px-8 py-4 text-center shadow-2xl"
                style={{ backgroundColor: '#020617', boxShadow: `0 0 44px ${ELEMENT_COLOR[skillFx.element]}aa`, border: `3px solid ${ELEMENT_COLOR[skillFx.element]}` }}>
                <p className="text-5xl">{skillIcon}</p>
                <p className="mt-1 text-2xl font-black tracking-widest" style={{ color: ELEMENT_COLOR[skillFx.element], textShadow: '0 2px 12px rgba(0,0,0,.7)' }}>{skillFx.skillName.toUpperCase()}</p>
                <p className="text-xs font-bold text-white/85">{skillTarget ? (skillFx.effect === 'heal' || skillFx.effect === 'shield' ? `${skillTarget.name} tự dùng lên bản thân!` : `${skillTarget.name} trúng chiêu!`) : ''}</p>
              </div>
              <motion.span initial={{ scale: 0.3, opacity: 0.9 }} animate={{ scale: 2.6, opacity: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}
                className="absolute h-24 w-24 rounded-full border-4" style={{ left: skillTarget?.side === 'enemy' ? '78%' : '22%', top: skillTarget?.side === 'enemy' ? '30%' : '70%', borderColor: ELEMENT_COLOR[skillFx.element], translate: '-50% -50%' }} />
            </div>
          ) : null}
      </motion.div>

      <div className="mx-auto mt-2 max-w-xl rounded-2xl bg-black/40 px-3 py-1.5 text-xs leading-relaxed ring-1 ring-amber-300/25">
        <div className="max-h-12 overflow-hidden">
          {battle.log.slice(-2).reverse().map((line, i) => <p key={i} className="truncate text-white/80">{line}</p>)}
        </div>
      </div>

      {/* Thanh kỹ năng ở dưới cùng — như ảnh mẫu. */}
      <motion.div className="mt-2 rounded-3xl bg-slate-950/90 p-2 shadow-2xl ring-2 ring-amber-300/50 backdrop-blur"
        style={{ boxShadow: '0 18px 40px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.12)' }}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <motion.div animate={isPlayerTurn ? { scale: [1, 1.06, 1] } : {}} transition={{ duration: 1.4, repeat: Infinity }}
              className="flex h-13 w-13 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 p-0 ring-2 ring-amber-300 sm:h-14 sm:w-14">
              {player.art ? <img src={player.art} alt={player.name} className="h-full w-full object-cover object-top" /> : <span className="text-3xl">{player.emoji}</span>}
            </motion.div>
            <div className="leading-tight">
              <p className="flex items-center gap-1 text-sm font-black">{player.isLeader ? '👑 ' : ''}{player.name} · Cấp {player.grade}{player.evolved ? ' ✦' : ''}<button data-testid="battle-detail" title="Xem chi tiết tem đang đánh" onClick={() => onDetail(player)} className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[11px] font-black text-white/70 ring-1 ring-white/20">ⓘ</button></p>
              <p className="mt-1 flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} animate={{ scale: i < player.energy ? [1, 1.35, 1] : 1, opacity: i < player.energy ? 1 : 0.35 }}
                    transition={{ duration: 0.8, repeat: i < player.energy ? Infinity : 0, delay: i * 0.15 }}
                    className={`h-3.5 w-3.5 rounded-full ${i < player.energy ? 'bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,.9)]' : 'bg-white/20 ring-1 ring-white/30'}`} />
                ))}
                <span className="ml-1 text-xs text-white/70">{player.energy}/3{player.shield > 0 ? ` · 🛡️ ${player.shield}` : ''}{player.burn > 0 ? ` · 🔥 ${player.burn}` : ''}</span>
              </p>
            </div>
          </div>
          <div className="flex min-w-[280px] flex-1 flex-wrap gap-2">
            <motion.button whileTap={{ scale: 0.96 }} data-testid="attack" disabled={!isPlayerTurn || !!battle.winner} onClick={() => onAct(false)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-rose-400 to-rose-600 px-4 py-3 font-black shadow-lg disabled:opacity-40"><Swords className="h-4 w-4" />Đánh thường</motion.button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid="use-skill" disabled={!isPlayerTurn || !!battle.winner || player.energy < 3} onClick={() => onAct(true)} className={`flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 px-4 py-3 font-black text-slate-900 shadow-lg disabled:opacity-40 ${isPlayerTurn && player.energy >= 3 ? 'skill-ready' : ''}`}><Zap className="h-4 w-4" />{player.skillName}{player.energy < 3 ? ` (${player.energy}/3)` : ' · SẴN SÀNG!'}</motion.button>
          </div>
          <div className="flex gap-1.5">
            {battle.units.filter((u) => u.side === 'player').map((u) => (
              <span key={u.uid} title={`${u.name}: ${u.skillName}`} className={`flex h-9 w-9 items-center justify-center rounded-lg text-base ring-1 ${u.uid === player.uid ? 'bg-amber-400 text-slate-900 ring-amber-200' : u.hp <= 0 ? 'bg-slate-800 text-white/30 ring-white/10 grayscale' : 'bg-white/10 text-white ring-white/20'}`}>
                {u.skillEffect === 'heal' ? '💚' : u.skillEffect === 'shield' ? '🛡️' : u.skillEffect === 'stun' ? '💫' : u.skillEffect === 'burn' ? '🔥' : u.skillEffect === 'drain' ? '🩸' : ELEMENT_ICON[u.element]}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-white/60">
          <ArrowLeftRight className="h-3.5 w-3.5" />{player.skillName}: {player.skillDesc}
        </p>
      </motion.div>

      {battle.winner ? (
        <div className="mt-2 flex justify-center gap-2">
          <button data-testid="rematch" onClick={onRematch} className="flex items-center gap-2 rounded-full bg-violet-500 px-5 py-2.5 font-bold"><Trophy className="h-4 w-4" />Đánh lại</button>
          <button data-testid="back-to-map" onClick={onExit} className="rounded-full bg-white/10 px-5 py-2.5 font-bold ring-1 ring-white/20">Về bản đồ</button>
        </div>
      ) : null}
    </section>
  )
}

/** Dãy 5 thành viên của một đội ở trên trận: chân dung nhỏ + thanh HP mini, bấm để đổi tem. */
function TeamRoster({ units, activeUid, currentUid, label, side, canSwap = false, onSwap }: {
  units: BattleUnit[]; activeUid: string; currentUid?: string; label: string; side: 'player' | 'enemy'
  canSwap?: boolean; onSwap?: (uid: string) => void
}) {
  return (
    <div className="flex-1">
      <p className={`mb-1 text-[11px] font-black tracking-widest ${side === 'enemy' ? 'text-right' : ''} text-white/70`}>{label} · {units.filter((u) => u.hp > 0).length}/5 còn sống{canSwap ? ' · bấm tem dự bị để đổi' : ''}</p>
      <div className={`flex gap-1.5 ${side === 'enemy' ? 'justify-end' : ''}`}>
        {units.map((u, i) => {
          const dead = u.hp <= 0
          const isActive = u.uid === activeUid && !dead
          const swappable = canSwap && !dead && !isActive
          return (
            <motion.button key={u.uid} data-testid={`roster-${side}-${i}`} title={`${u.name} · ${u.hp}/${u.maxHp}${swappable ? ' · Bấm để đổi tem' : ''}`}
              disabled={!swappable} onClick={() => onSwap?.(u.uid)}
              whileTap={swappable ? { scale: 0.92 } : undefined}
              className={`relative block w-12 overflow-hidden rounded-xl ring-2 transition sm:w-14 ${isActive ? 'ring-yellow-300' : 'ring-white/20'} ${dead ? 'opacity-45 grayscale' : ''} ${currentUid === u.uid ? 'turn-glow' : ''} ${swappable ? 'cursor-pointer hover:ring-emerald-300' : ''}`}>
              <div className={`flex h-11 items-center justify-center bg-gradient-to-br ${u.gradient} text-2xl sm:h-12`}>
                {u.art ? <img src={u.art} alt={u.name} className="h-full w-full object-cover object-top" style={u.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} /> : <span>{u.evolved && u.evolvedEmoji ? u.evolvedEmoji : u.emoji}</span>}
              </div>
              <div className="h-1.5 bg-black/60">
                <motion.div className="h-full bg-emerald-400" animate={{ width: `${Math.max(0, (u.hp / u.maxHp) * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
              </div>
              {u.isBoss ? <span className="absolute right-0.5 top-0.5 rounded-full bg-red-500 px-1 text-[9px] font-black text-white">BOSS</span> : null}
              {dead ? <span className="absolute inset-0 flex items-center justify-center text-lg font-black text-white">✕</span> : null}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Một bên trong trận, đúng bố cục ảnh mẫu: bảng tên xiên + thanh HP ở trên,
 * nhân vật ở dưới. Bên bạn dùng bảng vàng (Korogu), bên địch dùng bảng
 * xanh đậm (Sirus). Vị trí so le do BattleView đặt: địch trên, bạn dưới.
 */
function SoloUnit({ unit, fx, variant, isCurrent, skillActive = false }: {
  unit: BattleUnit; fx: { uid: string; text: string; id: number } | null; variant: 'player' | 'enemy'; isCurrent: boolean; skillActive?: boolean
}) {
  const dead = unit.hp <= 0
  const isFx = fx?.uid === unit.uid
  const pct = Math.max(0, (unit.hp / unit.maxHp) * 100)
  const isPlayer = variant === 'player'
  return (
    <motion.div className="w-full" data-testid={`battle-${unit.side}-${unit.key}`}
      animate={isFx ? { x: [0, -7, 7, -4, 0] } : { x: 0 }} transition={{ duration: 0.4 }}>
      <motion.div className={`hp-plate px-4 py-1.5 shadow-lg ring-1 ring-black/40 ${isPlayer ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-900' : 'bg-gradient-to-r from-[#16324f] to-[#0e2238] text-white'} ${isCurrent ? 'turn-glow' : ''}`}
        animate={{ scale: isCurrent ? 1.03 : 1 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-black tracking-wide">{unit.isLeader ? '👑 ' : ''}{unit.name}{unit.evolved ? ' ✦' : ''}</span>
          <span className={`shrink-0 text-[11px] font-bold ${isPlayer ? 'text-slate-700' : 'text-white/75'}`}>{ROLE_LABEL[unit.role]} · Cấp {unit.grade}</span>
        </div>
        <div className="hp-bar-track relative mt-1 h-[14px] overflow-hidden bg-black/55 ring-1 ring-black/50">
          <motion.div className={`hp-bar-fill h-full ${isPlayer ? 'bg-gradient-to-r from-lime-300 to-yellow-400' : 'bg-gradient-to-r from-emerald-400 to-green-500'}`}
            animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 110, damping: 22 }} />
          <span className="absolute inset-0 flex items-center justify-end pr-3.5 text-[10px] font-black text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,.8)' }}>
            <Heart className="mr-0.5 h-3 w-3 text-rose-300" />{unit.hp}/{unit.maxHp}
          </span>
        </div>
      </motion.div>
      <p className="mx-auto mt-1 flex min-h-[18px] w-fit items-center justify-center gap-1.5 rounded-full bg-black/30 px-2 text-[11px] font-bold text-white drop-shadow">
        {unit.shield > 0 ? <span>🛡️ {unit.shield}</span> : null}
        {unit.stun ? <span>💫 choáng</span> : null}
        {unit.burn > 0 ? <span>🔥 đốt {unit.burn}</span> : null}
        {!unit.shield && !unit.stun && !unit.burn ? <span>{ELEMENT_ICON[unit.element]} {ELEMENT_LABEL[unit.element]} · {gradeStars(unit.grade)}{unit.enhanceLevel > 0 ? ` · +${unit.enhanceLevel}` : ''}</span> : null}
      </p>
      <div className="relative mt-1">
        <motion.div className="unit-aura absolute left-1/2 top-1/2 -z-0 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-36 sm:w-36"
          animate={{ opacity: skillActive ? [0.6, 1, 0.6] : 0.85, scale: skillActive ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.7 }}
          style={{ background: `radial-gradient(circle, ${ELEMENT_COLOR[unit.element]}99 0%, transparent 68%)` }} />
        <motion.div className={`relative z-10 mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${unit.gradient} text-6xl shadow-2xl ring-4 sm:h-32 sm:w-32 ${skillActive ? 'skill-ready' : ''}`}
          animate={{ y: [0, -7, 0], scale: skillActive ? 1.1 : isCurrent ? 1.04 : 1 }}
          transition={{ y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 0.3 } }}
          style={{ border: `3px solid ${RARITY_BORDER[unit.rarity]}` }}>
          {unit.art ? (
            <img src={unit.art} alt={unit.name} className={`h-full w-full object-cover object-top ${dead ? 'grayscale opacity-50' : ''}`} style={unit.evolved ? { filter: 'saturate(1.5) brightness(1.08)' } : undefined} />
          ) : (
            <span className={dead ? 'grayscale opacity-50' : ''}>{unit.evolved && unit.evolvedEmoji ? unit.evolvedEmoji : unit.emoji}</span>
          )}
          {unit.evolved && unit.evolvedEmoji && unit.art ? <span className="absolute bottom-1 left-1 rounded-full bg-amber-300 px-1.5 py-0.5 text-xl shadow">{unit.evolvedEmoji}</span> : null}
        </motion.div>
        <div className="mx-auto -mt-1 h-3 w-24 rounded-[50%] bg-black/50 blur-[2px]" />
        <AnimatePresence>
          {isFx ? (
            <motion.span key={fx.id} initial={{ opacity: 0, y: 6, scale: 0.6 }} animate={{ opacity: 1, y: -30, scale: 1.15 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/75 px-2.5 py-0.5 text-base font-black text-yellow-300">
              {fx.text}
            </motion.span>
          ) : null}
        </AnimatePresence>
        {isFx ? <motion.span key={`b${fx.id}`} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1.3, opacity: 1 }} className="absolute left-1/2 top-4 z-10 -translate-x-1/2 text-3xl">{ELEMENT_ICON[unit.element]}</motion.span> : null}
        {dead ? <span className="absolute inset-0 flex items-center justify-center text-2xl font-black text-white drop-shadow">GỤC</span> : null}
      </div>
      <p className="mx-auto mt-1 w-fit rounded-full bg-black/30 px-2 text-center text-[11px] font-bold text-white drop-shadow">⚡{'●'.repeat(unit.energy)}{'○'.repeat(3 - unit.energy)} · Kỹ năng: {unit.skillName}</p>
    </motion.div>
  )
}
