import FallingParticles from './components/FallingParticles'
import { ATTACK_ANIM_MS, ATTACK_IMPACT_MS, skillFxTotalMs, skillImpactMs } from './components/battle/types'
import type { AttackFx, BattleFx, BattleState, SkillFx } from './components/battle/types'
import { LoginGate } from './components/layout/LoginGate'
import { AppHeader } from './components/layout/Header'
import { LobbyPage } from './components/lobby/LobbyPage'
import { Page, PAGE_BG, SNOW_IMAGES, SNOW_SIZE, GUEST_KEY } from './components/shared'
import { FOREST_FLOORS, HONOUR_TO_UNLOCK_STAGE8, LEADER_SKILLS, STAMP_MAP, STAGES, allStampsWithRarity, chapterOf, equipBonusFor, equipBonusFromPair, loginRewardState, randomQuoteFromPool, rivalsForDay, stampMapWithRarity } from './data/stamps'
import { aiChoose, aiShouldUseLeaderSkill, applyAction, applyLeaderSkill, applySwapUnits, battleWinner, compareInitiative, leaderSkillInfo, makeUnit, rollForAction, startTurn, todayKey, SAVE_KEY } from './game/engine'
import { isMusicEnabled, isQuoteFxEnabled, isVoiceEnabled, playAttack, playClick, playHit, playLose, playSkill, playWin, setMusicDucked, setMusicEnabled, setQuoteFxEnabled, setSoundMuted, setVoiceEnabled, startMusic } from './game/sound'
import type { BattleUnit, Grade, StampDef } from './game/types'
import { activeUnit, collKey } from './game/types'
import { useGame } from './game/useGame'
import { acceptDirectMatch, cancelDirectMatch, getDirectMatch, openFriendsPresence, openInviteChannel, sendInvite } from './lib/friends'
import type { InviteMsg } from './lib/friends'
import { buildTeamSnapshot, findLiveMatch, leaveLiveQueue } from './lib/live'
import type { LiveMatchRow, LiveTag } from './lib/live'
import { ONLINE_WIN_COINS, ONLINE_WIN_HONOUR, downloadSave, ensureProfile, fetchLeaderboard, fetchMyDisplayName, fetchOpponents, fetchRecentBattles, fetchSessionUser, onAuthChange, recordOnlineBattle, signOut, uploadSave } from './lib/online'
import type { BattleRow, LeaderboardRow, OnlineUser, OpponentProfile } from './lib/online'
import { ONLINE_ENABLED } from './lib/supabase'
import { verifyBattle } from './lib/verify'
import type { VerifiedAction } from './lib/verify'
import { useCallback, useEffect, useMemo, useRef, useState, lazy, Suspense } from 'react'
/* v34 — code-split: các trang chỉ tải khi mở lần đầu (chunk JS đầu 707KB
   1 cục → tách ra, trang đầu tải nhanh hơn trên điện thoại). Sảnh + cổng
   đăng nhập + header giữ eager (cần ngay lúc vào game). */
const CollectionPage = lazy(() => import('./components/collection/CollectionPage').then((m) => ({ default: m.CollectionPage })))
const TeamPage = lazy(() => import('./components/team/TeamPage').then((m) => ({ default: m.TeamPage })))
const UpgradePage = lazy(() => import('./components/upgrade/UpgradePage').then((m) => ({ default: m.UpgradePage })))
const CampSection = lazy(() => import('./components/camp/CampSection').then((m) => ({ default: m.CampSection })))
const ArenaSection = lazy(() => import('./components/arena/ArenaSection').then((m) => ({ default: m.ArenaSection })))
const MakerSection = lazy(() => import('./components/maker/MakerSection').then((m) => ({ default: m.MakerSection })))
const MapPage = lazy(() => import('./components/map/MapPage').then((m) => ({ default: m.MapPage })))
const FriendsSection = lazy(() => import('./components/friends/FriendsSection').then((m) => ({ default: m.FriendsSection })))
const BattleView = lazy(() => import('./components/battle/BattleView').then((m) => ({ default: m.BattleView })))
const LiveBattle = lazy(() => import('./components/battle/LiveBattle').then((m) => ({ default: m.LiveBattle })))
const PackResultModal = lazy(() => import('./components/modals/PackResultModal').then((m) => ({ default: m.PackResultModal })))
const InviteModal = lazy(() => import('./components/modals/InviteModal').then((m) => ({ default: m.InviteModal })))
const ProfileModal = lazy(() => import('./components/modals/ProfileModal').then((m) => ({ default: m.ProfileModal })))
const AccountModal = lazy(() => import('./components/modals/AccountModal').then((m) => ({ default: m.AccountModal })))
const StampDetailModal = lazy(() => import('./components/modals/StampDetailModal').then((m) => ({ default: m.StampDetailModal })))
const NewbieGiftModal = lazy(() => import('./components/modals/NewbieGiftModal').then((m) => ({ default: m.NewbieGiftModal })))
const ShopPage = lazy(() => import('./components/shop/ShopPage').then((m) => ({ default: m.ShopPage })))
const ForestPage = lazy(() => import('./components/forest/ForestPage').then((m) => ({ default: m.ForestPage })))
const TemdexPage = lazy(() => import('./components/temdex/TemdexPage').then((m) => ({ default: m.TemdexPage })))
const Battle5v5Page = lazy(() => import('./components/battle5v5/Battle5v5Page').then((m) => ({ default: m.Battle5v5Page })))
const LoginRewardsModal = lazy(() => import('./components/modals/LoginRewardsModal').then((m) => ({ default: m.LoginRewardsModal })))

export default function App() {
  // v34: man hep (<640px) tuyet 40 bong thay vi 70 — do hieu nang mobile.
  const isNarrowScreen = typeof window !== 'undefined' && window.innerWidth < 640
  const g = useGame()
  const { state } = g
  const [page, setPage] = useState<Page>('lobby')
  // v63: toast tự ẩn — hiện 3,5s rồi mờ dần + thu gọn, không nằm mãi dưới
  // header che nội dung. Toast mới (toastSeq tăng, kể cả trùng nội dung)
  // hiện lại và reset đồng hồ.
  const [toastPhase, setToastPhase] = useState<'show' | 'fade' | 'hide'>('show')
  useEffect(() => {
    setToastPhase('show')
    const t1 = setTimeout(() => setToastPhase('fade'), 3500)
    const t2 = setTimeout(() => setToastPhase('hide'), 3850)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [state.toastSeq, state.toast])
  const [upgradeSub, setUpgradeSub] = useState<'merge' | 'enhance' | 'equip'>('enhance')
  /** Modal chi tiết tem (v20): bấm vào thẻ bất kỳ để mở, bấm nền/x để đóng. */
  const [detailStamp, setDetailStamp] = useState<{ def: StampDef; grade: Grade } | null>(null)
  /** Modal hồ sơ pháp sư (v20): v48 mở từ modal tài khoản trên header. */
  const [showProfile, setShowProfile] = useState(false)
  const [showAccount, setShowAccount] = useState(false)
  // v49: công tắc giọng đọc câu nói + nhạc nền (lưu localStorage theo máy).
  // v50: công tắc hiệu ứng câu nói (banner 1,5s + giọng đọc khi tung chiêu).
  const [voiceOn, setVoiceOn] = useState(isVoiceEnabled)
  const [musicOn, setMusicOn] = useState(isMusicEnabled)
  const [quoteFxOn, setQuoteFxOn] = useState(isQuoteFxEnabled)
  const toggleQuoteFx = () => { const next = !quoteFxOn; setQuoteFxOn(next); setQuoteFxEnabled(next) }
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
  const [fx, setFx] = useState<BattleFx>(null)
  const [skillFx, setSkillFx] = useState<SkillFx>(null)
  const skillFxRef = useRef<SkillFx>(null)
  useEffect(() => { skillFxRef.current = skillFx }, [skillFx])
  // v136: đòn thường đang chạy hoạt ảnh — sát thương chỉ áp ở mốc chạm
  // (ATTACK_IMPACT_MS), khóa nút/AI tới khi hoạt ảnh hết (ATTACK_ANIM_MS).
  // Token chống áp nhầm đòn đang chờ khi thoát/đấu lại giữa chừng.
  const [attackFx, setAttackFx] = useState<AttackFx>(null)
  const attackFxRef = useRef<AttackFx>(null)
  const attackTokenRef = useRef(0)
  const attackImpactTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const attackClearTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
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
  const rootRef = useRef<HTMLDivElement | null>(null)

  /* ---------- Chế độ online (Supabase): tài khoản + lưu đám mây + PvP ---------- */
  const [onlineUser, setOnlineUser] = useState<OnlineUser | null>(null)
  const [onlineName, setOnlineName] = useState('')
  const [syncNote, setSyncNote] = useState('')
  const [syncBusy, setSyncBusy] = useState(false)
  const [opponents, setOpponents] = useState<OpponentProfile[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([])
  const [recentBattles, setRecentBattles] = useState<BattleRow[]>([])
  // v73: tập user id đang online (presence toàn game) cho chấm xanh cạnh avatar.
  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set())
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
      // v48: chỉ báo 1 lần/phiên khi bản mây ghi đè thay đổi đáng kể so với
      // máy này (tiến trình/tiền/bộ tem/đội hình khác); giống nhau thì im lặng.
      const local = stateRef.current
      const collectionTotal = (c: Record<string, number>) => Object.values(c).reduce((a, b) => a + (b ?? 0), 0)
      const significant = cloud.save.clearedStage !== local.clearedStage
        || cloud.save.unlockedStage !== local.unlockedStage
        || cloud.save.honour !== local.honour
        || cloud.save.coins !== local.coins
        || cloud.save.gems !== local.gems
        || collectionTotal(cloud.save.collection) !== collectionTotal(local.collection)
        || JSON.stringify(cloud.save.team) !== JSON.stringify(local.team)
      g.replaceState(cloud.save, significant ? 'Đã tải dữ liệu từ đám mây!' : undefined)
      setOnlineName(cloud.displayName || nameFromForm || user.email)
      setSyncNote('')
      refreshOnlineLists(user.id, cloud.save.honour)
    } else {
      const name = nameFromForm || user.email.split('@')[0]
      await ensureProfile(user.id, name)
      const err = await uploadSave(user.id, name, stateRef.current)
      lastUploadedRef.current = JSON.stringify(stateRef.current)
      setOnlineName(name)
      setSyncNote(err ? 'Chưa tải lên được: ' + err : '')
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
      // v48: đồng bộ nền thành công thì im lặng, chỉ báo khi lỗi.
      setSyncNote(err ? 'Đồng bộ thất bại: ' + err : '')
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
  useEffect(() => { if (battle) mainRef.current?.scrollTo({ top: 0, left: 0 }) }, [battle])
  // v36 — Tạm dừng animation CSS trong lúc cuộn: main cuộn thì gắn class
  // is-scrolling lên .nft-root (CSS ở card-fx.css dừng animation, gỡ ra
  // 300ms sau khi dừng cuộn). Lý do: đo được animation của thẻ (viền xoay,
  // gương, foil nhãn) là nút thắt FPS lúc cuộn — dừng riêng chúng đã nhanh
  // bằng tắt hết animation (Bộ tem desktop 15,7 → 20,9 fps, cuộn bằng
  // wheel 21,2 → 33). Gắn bằng callback ref (không phải useEffect []) vì
  // main nằm trong Suspense: lần render đầu main chưa có trong DOM nên
  // effect chạy lúc mount sẽ thấy mainRef.current = null. Chỉ đổi class
  // qua DOM, KHÔNG setState (tránh re-render React mỗi lần cuộn); listener
  // passive nên không chặn cuộn. Tuyết chạy bằng rAF nên vẫn rơi trong lúc
  // cuộn (đo: tắt tuyết làm cuộn CHẬM hơn nên giữ lại).
  const scrollTimerRef = useRef<number | undefined>(undefined)
  const mainScrollCleanupRef = useRef<(() => void) | null>(null)
  const setMainRef = useCallback((el: HTMLElement | null) => {
    mainRef.current = el
    mainScrollCleanupRef.current?.()
    mainScrollCleanupRef.current = null
    if (!el) return
    const onScroll = () => {
      const root = rootRef.current
      if (!root) return
      root.classList.add('is-scrolling')
      window.clearTimeout(scrollTimerRef.current)
      scrollTimerRef.current = window.setTimeout(() => root.classList.remove("is-scrolling"), 300)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    mainScrollCleanupRef.current = () => { el.removeEventListener('scroll', onScroll); window.clearTimeout(scrollTimerRef.current) }
  }, [])

  // --- Đấu trực tiếp: phòng chờ + ghép trận ---
  const [liveQueueing, setLiveQueueing] = useState(false)
  const [liveSession, setLiveSession] = useState<{ match: LiveMatchRow; myTag: LiveTag } | null>(null)
  useEffect(() => { if (liveSession) mainRef.current?.scrollTo({ top: 0, left: 0 }) }, [liveSession])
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

  /* ---------- Quà tân thủ (v39): chỉ người ĐĂNG NHẬP mới thấy ----------
   * Khách chơi không hiện; khách sau này đăng ký/đăng nhập thì lúc đó mới
   * hiện. Cờ newbieGiftClaimed nằm trong save (đồng bộ đám mây) nên mỗi
   * tài khoản nhận đúng 1 lần; tài khoản cũ chưa có cờ cũng thấy 1 lần.
   * Chờ 700ms trước khi mở để save đám mây kịp tải về (tránh chớp modal
   * với người đã nhận rồi) và để sảnh hiện trước. Không hiện giữa trận /
   * khi đang có lời mời đấu. */
  const [giftOpen, setGiftOpen] = useState(false)
  useEffect(() => {
    if (!entered || !onlineUser || state.newbieGiftClaimed || battle || liveSession || incomingInvite) return
    const t = setTimeout(() => setGiftOpen(true), 700)
    return () => clearTimeout(t)
  }, [entered, onlineUser, state.newbieGiftClaimed, battle, liveSession, incomingInvite])

  /* ---------- Điểm danh 7 ngày (v40): chỉ người ĐĂNG NHẬP ----------
   * Tự mở 1 lần mỗi phiên khi hôm nay chưa nhận (sau quà tân thủ nếu cả
   * hai cùng chờ), mở tay bất cứ lúc nào bằng nút Điểm danh ở sảnh.
   * Khách không thấy nút lẫn modal. */
  const [loginOpen, setLoginOpen] = useState(false)
  const loginAutoOpenedRef = useRef(false)
  // v73: presence toàn game — đăng nhập thì tự phát, khách chỉ lắng nghe
  // để xem chấm xanh của người khác. Rời game/tắt tab kênh đóng, chấm mất.
  useEffect(() => {
    if (!ONLINE_ENABLED || !entered) { setOnlineIds(new Set()); return }
    return openFriendsPresence(onlineUser?.id ?? null, onlineName || onlineUser?.email || '', setOnlineIds)
  }, [entered, onlineUser, onlineName])

  const loginClaimable = !!onlineUser && !loginRewardState(state.loginClaimedInCycle, state.loginLastClaimDate, todayKey()).claimedToday
  useEffect(() => {
    if (!entered || !onlineUser || !loginClaimable || loginAutoOpenedRef.current) return
    if (battle || liveSession || incomingInvite || giftOpen || !state.newbieGiftClaimed) return
    const t = setTimeout(() => { loginAutoOpenedRef.current = true; setLoginOpen(true) }, 700)
    return () => clearTimeout(t)
  }, [entered, onlineUser, loginClaimable, battle, liveSession, incomingInvite, giftOpen, state.newbieGiftClaimed])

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
  const allStamps = useMemo(() => allStampsWithRarity(state.customStamps, state.rarityUp), [state.customStamps, state.rarityUp])
  const defsMap = useMemo(() => stampMapWithRarity(state.customStamps, state.rarityUp), [state.customStamps, state.rarityUp])
  /** Đồng hồ cho số tài nguyên chờ thu hoạch ở tab Quân trại (làm mới mỗi 10 giây). */
  const [nowTick, setNowTick] = useState(() => Date.now())
  useEffect(() => {
    if (page !== 'camp') return
    const t = setInterval(() => setNowTick(Date.now()), 10000)
    return () => clearInterval(t)
  }, [page])
  useEffect(() => { setSoundMuted(state.muted) }, [state.muted])
  // v49: nhạc nền chỉ phát sau tương tác đầu tiên (chính sách autoplay).
  useEffect(() => {
    const kick = () => startMusic()
    window.addEventListener('pointerdown', kick)
    window.addEventListener('keydown', kick)
    return () => { window.removeEventListener('pointerdown', kick); window.removeEventListener('keydown', kick) }
  }, [])
  // Vào trận giảm nhẹ nhạc nền, ra trận trả lại.
  useEffect(() => { setMusicDucked(!!battle || !!liveSession) }, [battle, liveSession])

  /** Các ô đội hình đang có tem thật trong kho. Thứ tự ô = thứ tự ra trận. */
  const teamSlotsOwned = useMemo(() => {
    return (state.team ?? []).filter((s): s is NonNullable<typeof s> => !!s && (state.collection[collKey(s.key, s.grade)] ?? 0) > 0)
  }, [state])

  /** Chỉ 2 nhân vật đang ra trận được đánh: mỗi bên 1 tem còn sống đầu tiên. */
  const aliveSorted = useMemo(() => {
    if (!battle) return []
    const actives = [activeUnit(battle.units, 'player'), activeUnit(battle.units, 'enemy')].filter(Boolean) as BattleUnit[]
    return [...actives].sort(compareInitiative)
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
    let t: ReturnType<typeof setTimeout>
    const nextRound = () => {
      setBattle((b) => {
        if (!b) return b
        const actives = new Set([activeUnit(b.units, 'player')?.uid, activeUnit(b.units, 'enemy')?.uid].filter(Boolean))
        // Vòng mới: chỉ mở lại lượt đánh. Năng lượng KHÔNG cộng theo vòng —
        // chỉ tích khi đánh thường trúng (+1) và hạ địch bằng đòn thường (+2).
        const units = b.units.map((u) => actives.has(u.uid) ? { ...u, acted: false } : { ...u, acted: true })
        return { ...b, units, round: b.round + 1, log: [...b.log, `— Vòng ${b.round + 1} —`] }
      })
      setTurnStarted('')
    }
    // v43/v50: chiêu vừa tung thì chờ banner + hiệu ứng chạy xong
    // (tổng 3,9s ở 1x khi bật câu nói, 0,9s khi tắt) mới sang vòng,
    // tránh vòng mới cắt ngang hiệu ứng. Kiểm tra lặp tới khi chuỗi xong.
    // v136: đòn thường cũng chờ hoạt ảnh chạy hết mới sang vòng.
    const waitFx = () => {
      if (skillFxRef.current || attackFxRef.current) t = setTimeout(waitFx, 200 / state.battleSpeed)
      else nextRound()
    }
    t = setTimeout(waitFx, 500 / state.battleSpeed)
    return () => clearTimeout(t)
  }, [battle, currentActor, state.battleSpeed])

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
            seed: battle.seed,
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
      } else if (battle.forest) g.applyForestResult(w === 'player', battle.forest.floorId)
      else if (battle.arena) g.applyArenaResult(w === 'player', battle.arena.honour, battle.arena.coins, battle.arena.rivalName)
      else g.applyBattleResult(w === 'player', battle.stageId)
    }
  }, [battle, g])

  useEffect(() => {
    if (!battle || !currentActor || currentActor.side !== 'enemy' || battle.winner) return
    let t: ReturnType<typeof setTimeout>
    const act = () => {
      // v41: AI địch dùng kỹ năng thủ lĩnh trước khi đánh nếu hợp lý
      // (không tốn lượt — dùng xong effect chạy lại rồi mới đánh thường/chiêu).
      const info = battle.leaderSkill.enemy
      if (info && !battle.leaderSkillUsed.enemy && aiShouldUseLeaderSkill(battle.units, 'enemy', info.element)) {
        doLeaderSkill('enemy')
        return
      }
      const choice = aiChoose(battle.units, currentActor.uid)
      doAction(currentActor.uid, choice.targetUid, choice.useSkill, choice.skillIndex)
    }
    // v43/v50: nếu chuỗi banner -> hiệu ứng đang chạy thì chờ nó xong hẳn
    // (tổng 3,9s ở 1x khi bật câu nói, 0,9s khi tắt) mới tới lượt địch.
    // Kiểm tra lặp tới khi chuỗi xong, không hành động giữa banner.
    // v136: hoạt ảnh đòn thường chưa chạy hết thì địch cũng chờ.
    const waitFx = () => {
      if (skillFxRef.current || attackFxRef.current) t = setTimeout(waitFx, 200 / state.battleSpeed)
      else act()
    }
    t = setTimeout(waitFx, 900 / state.battleSpeed)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle, currentActor, state.battleSpeed])

  function showFx(uid: string, text: string, delayMs = 0, kind: NonNullable<BattleFx>['kind'] = 'hit') {
    if (fxTimer.current) clearTimeout(fxTimer.current)
    const show = () => {
      setFx({ uid, text, id: Date.now(), kind })
      fxTimer.current = setTimeout(() => setFx(null), (delayMs > 0 ? 650 : 900) / stateRef.current.battleSpeed)
    }
    if (delayMs > 0) fxTimer.current = setTimeout(show, delayMs / stateRef.current.battleSpeed)
    else show()
  }

  const skillTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  function showSkillFx(actor: BattleUnit, targetUid: string | null, skillIndex: 1 | 2 = 1) {
    const second = skillIndex === 2 && actor.skill2 ? actor.skill2 : undefined
    setSkillFx({ actorUid: actor.uid, targetUid, skillName: second ? second.name : actor.skillName, quote: randomQuoteFromPool(actor.quotes), actorName: actor.name.replace(/ ✦$/, ''), element: second ? second.element : actor.element, effect: second ? second.effect : actor.skillEffect, rarity: actor.rarity, skillIndex, id: Date.now() })
    if (skillTimer.current) clearTimeout(skillTimer.current)
    skillTimer.current = setTimeout(() => setSkillFx(null), skillFxTotalMs() / stateRef.current.battleSpeed)
  }

  /** v136: hủy đòn thường đang chờ chạm (thoát/đấu lại giữa chừng) —
      tăng token + xóa hẹn giờ để sát thương không áp nhầm vào trận mới. */
  function cancelAttackFx() {
    attackTokenRef.current++
    if (attackImpactTimer.current) clearTimeout(attackImpactTimer.current)
    if (attackClearTimer.current) clearTimeout(attackClearTimer.current)
    attackImpactTimer.current = null
    attackClearTimer.current = null
    attackFxRef.current = null
    setAttackFx(null)
  }

  function doAction(actorUid: string, targetUid: string | null, useSkill: boolean, skillIndex: 1 | 2 = 1) {
    const b = battleRef.current
    if (!b) return
    const actor = b.units.find((u) => u.uid === actorUid)
    if (useSkill) playSkill(); else playAttack()
    // v99: rút roll tất định theo seed trận + thứ tự nước đánh (cả 2 bên
    // đều tính) — replay máy chủ rút cùng dãy nên chí mạng/trượt khớp.
    const res = applyAction(b.units, actorUid, targetUid, useSkill, skillIndex, rollForAction(b.seed, b.rollCount))
    if (useSkill && actor) { const eff = skillIndex === 2 && actor.skill2 ? actor.skill2.effect : actor.skillEffect; showSkillFx(actor, eff === 'heal' || eff === 'shield' ? actorUid : targetUid, skillIndex) }
    const dmgEvent = res.events.find((e) => e.kind === 'skill' || e.kind === 'attack' || e.kind === 'heal')
    /** Số sát thương + tiếng trúng đòn: chiêu trễ theo banner (v43),
        đòn thường gọi đúng lúc chạm nên không trễ thêm. */
    const showDamage = (delayMs: number) => {
      if (!dmgEvent) return
      const txt = dmgEvent.miss ? 'MISS' : dmgEvent.kind === 'heal' ? `+${dmgEvent.amount}` : dmgEvent.crit ? `CRIT -${dmgEvent.amount}` : `-${dmgEvent.amount}`
      const fxKind = dmgEvent.miss ? 'miss' : dmgEvent.crit ? 'crit' : dmgEvent.kind === 'heal' ? 'heal' : 'hit'
      showFx(dmgEvent.targetUid ?? actorUid, txt, delayMs, fxKind)
      if (dmgEvent.kind !== 'heal' && !dmgEvent.miss) {
        if (delayMs > 0) window.setTimeout(playHit, delayMs / stateRef.current.battleSpeed)
        else playHit()
      }
    }
    /** Áp kết quả nước đánh vào trạng thái trận (máu/năng lượng/log/thắng thua). */
    const commit = () => {
      if (actor?.side === 'player') actionLogRef.current.push({ kind: 'act', actorUid, targetUid, useSkill, skillIndex })
      const winner = battleWinner(res.units)
      const enterLogs: string[] = (['player', 'enemy'] as const).flatMap((side) => {
        const before = activeUnit(b.units, side)
        const after = activeUnit(res.units, side)
        return before && after && before.uid !== after.uid ? [`${after.name} ra trận thay ${before.name}!`] : []
      })
      setBattle({ ...b, units: res.units, rollCount: b.rollCount + 1, log: [...b.log, ...res.events.map((e) => e.text), ...enterLogs].slice(-30), winner: winner ?? b.winner })
      setTurnStarted('')
    }
    if (useSkill) {
      // v43: số sát thương của chiêu hiện khi hiệu ứng chạm mục tiêu,
      // sau khi banner câu nói chạy xong; trạng thái áp ngay như cũ.
      showDamage(skillImpactMs())
      commit()
      return
    }
    // v136: đòn thường có thời gian thực hiện — hoạt ảnh đánh (GIF
    // attack/lao tới) chạy ngay, sát thương/hiệu ứng chạm/rung/máu chỉ
    // áp ở mốc chạm ATTACK_IMPACT_MS, khóa tới hết ATTACK_ANIM_MS.
    const token = ++attackTokenRef.current
    const speed = stateRef.current.battleSpeed
    const fxNow: AttackFx = { actorUid, id: token }
    attackFxRef.current = fxNow
    setAttackFx(fxNow)
    attackImpactTimer.current = setTimeout(() => {
      // Thoát/đấu lại giữa chừng thì token/trận đã đổi — bỏ đòn này.
      if (attackTokenRef.current !== token || battleRef.current !== b) return
      showDamage(0)
      commit()
    }, ATTACK_IMPACT_MS / speed)
    attackClearTimer.current = setTimeout(() => {
      if (attackTokenRef.current !== token) return
      attackFxRef.current = null
      setAttackFx(null)
    }, ATTACK_ANIM_MS / speed)
  }

  /** Bonus trang bị đang gắn cho 1 tem của mình (v41). */
  const equipOf = (key: string) => equipBonusFor(state.equipped[key], state.equipment)
  /** Kỹ năng thủ lĩnh đội mình: thủ lĩnh đã đặt, chưa đặt thì tem đầu đội. */
  const myLeaderInfo = () => leaderSkillInfo(state.team, state.leader, state.enhance, state.evolved, equipOf, defsMap)

  /** Dùng kỹ năng thủ lĩnh (v41): 1 lần/trận, không tốn lượt. Nước của mình
   *  ghi vào log để máy chủ chạy lại; nước AI địch máy chủ tự tính cùng luật. */
  function doLeaderSkill(side: 'player' | 'enemy') {
    const b = battleRef.current
    if (!b || b.winner || b.leaderSkillUsed[side]) return
    const info = b.leaderSkill[side]
    if (!info) return
    playSkill()
    const res = applyLeaderSkill(b.units, side, info)
    const actor = activeUnit(b.units, side)
    const foe = activeUnit(b.units, side === 'player' ? 'enemy' : 'player')
    if (actor) {
      setSkillFx({
        actorUid: actor.uid,
        targetUid: info.element === 'water' ? actor.uid : foe?.uid ?? null,
        skillName: LEADER_SKILLS[info.element].name,
        quote: randomQuoteFromPool(info.quotes),
        actorName: info.name,
        element: info.element,
        effect: info.element === 'water' ? 'heal' : info.element === 'fire' ? 'burn' : 'stun',
        leader: true,
        rarity: info.rarity,
        id: Date.now(),
      })
      if (skillTimer.current) clearTimeout(skillTimer.current)
      skillTimer.current = setTimeout(() => setSkillFx(null), skillFxTotalMs() / stateRef.current.battleSpeed)
    }
    const dmgEvent = res.events.find((e) => e.kind === 'skill' || e.kind === 'heal')
    if (dmgEvent) {
      showFx(dmgEvent.targetUid ?? actor?.uid ?? '', dmgEvent.kind === 'heal' ? `+${dmgEvent.amount}` : `-${dmgEvent.amount}`, skillImpactMs())
      if (dmgEvent.kind !== 'heal') window.setTimeout(playHit, skillImpactMs() / stateRef.current.battleSpeed)
    }
    if (side === 'player') actionLogRef.current.push({ kind: 'leader', side: 'player' })
    const winner = battleWinner(res.units)
    const enterLogs: string[] = (['player', 'enemy'] as const).flatMap((s) => {
      const before = activeUnit(b.units, s)
      const after = activeUnit(res.units, s)
      return before && after && before.uid !== after.uid ? [`${after.name} ra trận thay ${before.name}!`] : []
    })
    setBattle({
      ...b, units: res.units,
      log: [...b.log, ...res.events.map((e) => e.text), ...enterLogs].slice(-30),
      winner: winner ?? b.winner,
      leaderSkillUsed: { ...b.leaderSkillUsed, [side]: true },
    })
  }

  function startBattle(stageId: number) {
    if (teamSlotsOwned.length === 0) return
    const stage = STAGES.find((s) => s.id === stageId)!
    // Sự kiện chỉ đánh được 1 lần/ngày, và khóa tới khi qua màn 7 (v38: đội
    // sự kiện ngang boss màn 8, người chơi mới vào thua chắc — audit §6.4).
    if (stage.event === 'siege' && (eventClearedToday || state.clearedStage < 7)) return
    // Tử Thần Trận (màn 8) cần 100 danh vọng đấu trường, trừ khi đã qua màn 8 trước đây.
    if (stage.id === 8 && state.honour < HONOUR_TO_UNLOCK_STAGE8 && state.clearedStage < 8) return
    const leaderElement = state.leader ? defsMap[state.leader.key].element : null
    const rawUnits = [
      ...teamSlotsOwned.map((s, i) => makeUnit('player', s, i, {
        enhanceLevel: state.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!state.evolved[collKey(s.key, s.grade)],
        leaderElement,
        isLeader: !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade,
        equip: equipOf(s.key),
      }, defsMap)),
      ...stage.team.map((s, i) => makeUnit('enemy', s, i, { boss: !!stage.boss, enhanceLevel: stage.enhance ?? 0, evolved: !!stage.evolved, hpMult: stage.enemyHpMult ?? 1, atkMult: stage.enemyAtkMult ?? 1 })),
    ]
    // Chỉ tem đầu mỗi bên được đánh ở vòng 1, các tem còn lại chờ trên ghế dự bị.
    const firstUids = new Set([activeUnit(rawUnits, 'player')?.uid, activeUnit(rawUnits, 'enemy')?.uid].filter(Boolean))
    const units = rawUnits.map((u) => firstUids.has(u.uid) ? u : { ...u, acted: true })
    cancelAttackFx()
    resultApplied.current = false
    actionLogRef.current = []
    const foe0 = units.find((u) => u.side === 'enemy')
    setBattle({ stageId, units, round: 1, seed: Math.floor(Math.random() * 0xffffffff), rollCount: 0, log: [`Trận 5 đấu 5 bắt đầu! ${stage.name}.`, 'Mỗi bên 5 tem, đánh tuần tự — hết máu thì tem tiếp theo ra trận.', 'Tem tốc độ cao đánh trước.'], winner: null,
      leaderSkill: { player: myLeaderInfo(), enemy: foe0 ? { element: foe0.element, atk: foe0.atk, name: foe0.name.replace(/ ✦$/, ''), quote: foe0.quote, quotes: foe0.quotes, rarity: foe0.rarity } : null },
      leaderSkillUsed: { player: false, enemy: false } })
    setTurnStarted('')
    setPage('map')
  }

  /** Trận Rừng huyền bí (v102): đội đang chọn đánh quái rừng theo tầng,
   *  trừ 1 lượt vào rừng hôm nay; thắng nhận nguyên liệu ở applyForestResult. */
  function startForestBattle(floorId: number) {
    if (teamSlotsOwned.length === 0) return
    const floor = FOREST_FLOORS.find((f) => f.id === floorId)
    if (!floor || state.clearedStage < floor.unlockStage) return
    if (!g.consumeForestRun()) { g.notify('Hết lượt vào Rừng huyền bí hôm nay, mai quay lại nhé!'); return }
    const leaderElement = state.leader ? defsMap[state.leader.key].element : null
    const rawUnits = [
      ...teamSlotsOwned.map((s, i) => makeUnit('player', s, i, {
        enhanceLevel: state.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!state.evolved[collKey(s.key, s.grade)],
        leaderElement,
        isLeader: !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade,
        equip: equipOf(s.key),
      }, defsMap)),
      ...floor.team.map((s, i) => makeUnit('enemy', s, i, { enhanceLevel: floor.enhance, evolved: !!floor.evolved, hpMult: floor.enemyHpMult, atkMult: floor.enemyAtkMult })),
    ]
    const firstUids = new Set([activeUnit(rawUnits, 'player')?.uid, activeUnit(rawUnits, 'enemy')?.uid].filter(Boolean))
    const units = rawUnits.map((u) => firstUids.has(u.uid) ? u : { ...u, acted: true })
    cancelAttackFx()
    resultApplied.current = false
    actionLogRef.current = []
    const foe0 = units.find((u) => u.side === 'enemy')
    setBattle({ stageId: 0, units, round: 1, seed: Math.floor(Math.random() * 0xffffffff), rollCount: 0, log: [`Rừng huyền bí! ${floor.name}.`, 'Thắng nhận Ngọc nguyên liệu + bình cường hóa + xu.'], winner: null, forest: { floorId: floor.id, floorName: floor.name },
      leaderSkill: { player: myLeaderInfo(), enemy: foe0 ? { element: foe0.element, atk: foe0.atk, name: foe0.name.replace(/ ✦$/, ''), quote: foe0.quote, quotes: foe0.quotes, rarity: foe0.rarity } : null },
      leaderSkillUsed: { player: false, enemy: false } })
    setTurnStarted('')
    setPage('forest')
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
        equip: equipOf(s.key),
      }, defsMap)),
      ...rival.team.map((s, i) => makeUnit('enemy', s, i, {})),
    ]
    // Đội thủ đủ 5 tem: trại vững chắc, cả đội bạn +10% HP trong trận đấu trường.
    const units0 = defenseFull
      ? rawUnits.map((u) => u.side === 'player' ? { ...u, maxHp: Math.round(u.maxHp * 1.1), hp: Math.round(u.hp * 1.1) } : u)
      : rawUnits
    const firstUids = new Set([activeUnit(units0, 'player')?.uid, activeUnit(units0, 'enemy')?.uid].filter(Boolean))
    const units = units0.map((u) => firstUids.has(u.uid) ? u : { ...u, acted: true })
    cancelAttackFx()
    resultApplied.current = false
    actionLogRef.current = []
    const foe0 = units.find((u) => u.side === 'enemy')
    setBattle({ stageId: 0, units, round: 1, seed: Math.floor(Math.random() * 0xffffffff), rollCount: 0, log: [`Đấu trường! Bạn thách đấu ${rival.name} (${rival.title}).`, 'Thắng để nhận danh vọng, đủ 100 danh vọng mở Tử Thần Trận.'], winner: null, arena: { rivalIdx, rivalName: rival.name, honour: rival.honour, coins: rival.coins },
      leaderSkill: { player: myLeaderInfo(), enemy: foe0 ? { element: foe0.element, atk: foe0.atk, name: foe0.name.replace(/ ✦$/, ''), quote: foe0.quote, quotes: foe0.quotes, rarity: foe0.rarity } : null },
      leaderSkillUsed: { player: false, enemy: false } })
    setTurnStarted('')
    setPage('arena')
  }

  /** Trận PvP online: đội bạn đánh đội thủ thật của một người chơi khác. */
  function startOnlineArenaBattle(opp: OpponentProfile) {
    if (teamSlotsOwned.length === 0) return
    lastOnlineOppRef.current = opp
    const leaderElement = state.leader ? defsMap[state.leader.key].element : null
    const defenseFull = state.defenseTeam.filter(Boolean).length >= 5
    const enemyDefs = stampMapWithRarity(opp.customStamps, opp.rarityUp)
    const enemyLeaderElement = opp.leader && enemyDefs[opp.leader.key] ? enemyDefs[opp.leader.key].element : null
    // v52: đội thủ của người chơi chưa cập nhật có thể chứa tem đã gỡ khỏi roster.
    const enemyTeam = opp.defenseTeam.filter((s): s is NonNullable<typeof s> => !!s && !!enemyDefs[s.key])
    const rawUnits = [
      ...teamSlotsOwned.map((s, i) => makeUnit('player', s, i, {
        uid: `a-${i}`,
        enhanceLevel: state.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!state.evolved[collKey(s.key, s.grade)],
        leaderElement,
        isLeader: !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade,
        equip: equipOf(s.key),
      }, defsMap)),
      ...enemyTeam.map((s, i) => makeUnit('enemy', s, i, {
        uid: `d-${i}`,
        enhanceLevel: opp.enhance[collKey(s.key, s.grade)] ?? 0,
        evolved: !!opp.evolved[collKey(s.key, s.grade)],
        leaderElement: enemyLeaderElement,
        isLeader: !!opp.leader && opp.leader.key === s.key && opp.leader.grade === s.grade,
        equip: equipBonusFromPair(opp.equipment?.[s.key]),
      }, enemyDefs)),
    ]
    const units0 = defenseFull
      ? rawUnits.map((u) => u.side === 'player' ? { ...u, maxHp: Math.round(u.maxHp * 1.1), hp: Math.round(u.hp * 1.1) } : u)
      : rawUnits
    const firstUids = new Set([activeUnit(units0, 'player')?.uid, activeUnit(units0, 'enemy')?.uid].filter(Boolean))
    const units = units0.map((u) => firstUids.has(u.uid) ? u : { ...u, acted: true })
    cancelAttackFx()
    resultApplied.current = false
    actionLogRef.current = []
    setBattle({ stageId: 0, units, round: 1, seed: Math.floor(Math.random() * 0xffffffff), rollCount: 0, log: [`Đấu trường online! Bạn thách đấu ${opp.displayName} (${opp.honour} danh vọng).`, 'Đội thủ là đội thật của người chơi đó, đã đồng bộ từ đám mây. Thắng +10 danh vọng (máy chủ cộng).'], winner: null, arena: { rivalIdx: -1, rivalName: opp.displayName, honour: ONLINE_WIN_HONOUR, coins: ONLINE_WIN_COINS, online: { defenderId: opp.id, defenderName: opp.displayName } },
      leaderSkill: { player: myLeaderInfo(), enemy: leaderSkillInfo(opp.defenseTeam, opp.leader, opp.enhance, opp.evolved, (k) => equipBonusFromPair(opp.equipment?.[k]), enemyDefs) },
      leaderSkillUsed: { player: false, enemy: false } })
    setTurnStarted('')
    setPage('arena')
  }

  function playerAct(useSkill: boolean, skillIndex: 1 | 2 = 1) {
    // v136: hoạt ảnh đòn thường chưa chạy hết thì chưa đánh tiếp được.
    if (!battle || !currentActor || currentActor.side !== 'player' || attackFxRef.current) return
    const cost = skillIndex === 2 && currentActor.skill2 ? currentActor.skill2.energyCost : currentActor.skillEnergyCost
    if (useSkill && currentActor.energy < cost) return
    const enemy = activeUnit(battle.units, 'enemy')
    doAction(currentActor.uid, enemy?.uid ?? null, useSkill, skillIndex)
  }

  /** Đổi tem giữa trận: tem dự bị lên thay, tốn luôn lượt này. */
  function swapActive(targetUid: string) {
    if (!battle || !currentActor || currentActor.side !== 'player' || battle.winner || attackFxRef.current) return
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
    <FallingParticles images={SNOW_IMAGES} count={isNarrowScreen ? 40 : 70} direction="down-sway" speed={[0.5, 1.5]} size={SNOW_SIZE} zIndex={[0, 100]}>
      <div ref={rootRef} className={`nft-root relative flex h-[100dvh] flex-col overflow-hidden text-white ${battle || liveSession ? 'battle-active' : ''}`}>
      {/* Lop nen o z -20/-15: thap hon hat tuyet z am de hat sau noi dung van thay duoc. */}
      <div className="app-bg absolute inset-0" style={{ zIndex: -20 }} aria-hidden>
        <div className="nft-aurora" aria-hidden /><div className="nft-grid-floor" aria-hidden /><div className="nft-veil" aria-hidden />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#7c3aed55_0%,transparent_55%)]" style={{ zIndex: -15 }} />
      {!battle && !liveSession && PAGE_BG[page] ? <div className="scene-bg" style={{ backgroundImage: `url(${PAGE_BG[page]})`, zIndex: -15 }} /> : null}

      <AppHeader state={state} onlineUser={onlineUser} onlineName={onlineName} onHome={() => { playClick(); cancelAttackFx(); setPage('lobby'); setBattle(null) }} onToggleMute={() => g.toggleMute()} onOpenAccount={() => { setSyncNote(''); setShowAccount(true) }} />

      {!battle && !liveSession && toastPhase !== 'hide' ? (
        <p data-testid="toast" className="pointer-events-none relative z-[60] mx-3 overflow-hidden rounded-full bg-slate-900/70 px-4 text-center text-sm text-white/90 ring-1 ring-amber-300/30 transition-all duration-300"
          style={toastPhase === 'fade'
            ? { opacity: 0, maxHeight: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }
            : { opacity: 1, maxHeight: 80, marginTop: 8, paddingTop: 6, paddingBottom: 6 }}>{state.toast}</p>
      ) : null}

      <Suspense fallback={<div className="p-4 text-center text-sm font-bold text-white/60">Đang tải trang…</div>}>
      <main ref={setMainRef} className={`app-main scroll-thin relative z-40 flex min-w-0 flex-1 flex-col overflow-x-hidden px-2 pt-2 ${battle || liveSession ? 'overflow-hidden pb-3' : 'overflow-y-auto pb-3'}`}>
        {liveSession && onlineUser ? (
          <LiveBattle match={liveSession.match} myTag={liveSession.myTag} myId={onlineUser.id} myName={onlineName || onlineUser.email}
            opponentId={liveSession.myTag === 'p1' ? liveSession.match.player2_id : liveSession.match.player1_id}
            opponentName={(liveSession.myTag === 'p1' ? liveSession.match.player2_snapshot : liveSession.match.player1_snapshot).displayName}
            g={g} speed={state.battleSpeed} onToggleSpeed={() => g.setBattleSpeed(state.battleSpeed === 2 ? 1 : 2)} quoteFxOn={quoteFxOn} onToggleQuoteFx={toggleQuoteFx}
            onExit={() => { setLiveSession(null); setPage('arena') }}
            onRematch={() => { setLiveSession(null); setLiveQueueing(true) }}
            onDetail={(u) => setDetailStamp({ def: defsMap[u.key] ?? STAMP_MAP[u.key], grade: u.grade })} />
        ) : battle ? (
          <BattleView battle={battle} currentActor={currentActor} fx={fx} skillFx={skillFx} attackFx={attackFx} speed={state.battleSpeed} onToggleSpeed={() => g.setBattleSpeed(state.battleSpeed === 2 ? 1 : 2)} quoteFxOn={quoteFxOn} onToggleQuoteFx={toggleQuoteFx} onAct={playerAct} onSwap={swapActive} onLeaderSkill={() => { if (currentActor?.side === 'player' && !attackFxRef.current) doLeaderSkill('player') }} onExit={() => { cancelAttackFx(); setBattle(null) }} onRematch={() => battle.forest ? startForestBattle(battle.forest.floorId) : battle.arena?.online && lastOnlineOppRef.current ? startOnlineArenaBattle(lastOnlineOppRef.current) : battle.arena ? startArenaBattle(battle.arena.rivalIdx) : startBattle(battle.stageId)} onDetail={(u) => setDetailStamp({ def: defsMap[u.key] ?? STAMP_MAP[u.key], grade: u.grade })} />
        ) : page === 'lobby' ? (
          <LobbyPage state={state} onGo={(p) => setPage(p)} onReset={() => g.resetGame()}
            loggedIn={!!onlineUser} loginClaimable={loginClaimable} onOpenLogin={() => setLoginOpen(true)} />
        ) : page === 'collection' ? (
          <CollectionPage state={state} allStamps={allStamps} elementFilter={elementFilter} onFilterChange={setElementFilter} onDetail={(def, grade) => setDetailStamp({ def, grade })} onOpenPack={() => { const got = g.openPack(); if (got.length) setPackResult(got) }} />
        ) : page === 'team' ? (
          <TeamPage state={state} g={g} defsMap={defsMap} ownedGroups={ownedGroups} onDetail={(key, grade) => setDetailStamp({ def: defsMap[key], grade })} />
        ) : page === 'upgrade' ? (
          <UpgradePage state={state} g={g} defsMap={defsMap} ownedGroups={ownedGroups} upgradeSub={upgradeSub} onSubChange={setUpgradeSub} onDetail={(def, grade) => setDetailStamp({ def, grade })} />
        ) : page === 'friends' ? (
          <FriendsSection state={state} onlineUser={onlineUser} onlineName={onlineName} onlineIds={onlineIds}
            inviteWaiting={inviteWaiting}
            onInviteSent={(matchId, friendName) => setInviteWaiting({ matchId, friendName })}
            onInviteCancel={async () => { if (inviteWaiting) await cancelDirectMatch(inviteWaiting.matchId); setInviteWaiting(null) }} />
        ) : page === 'camp' ? (
          <CampSection state={state} g={g} nowTick={nowTick} />
        ) : page === 'arena' ? (
          <ArenaSection state={state} g={g} defsMap={defsMap} teamSlotsOwned={teamSlotsOwned} onStartArena={startArenaBattle} onDetail={(key, grade) => setDetailStamp({ def: defsMap[key], grade })} live={{ queueing: liveQueueing, teamReady: teamSlotsOwned.length === 5, onFindMatch: () => setLiveQueueing(true), onCancelQueue: cancelLiveQueue }} online={{ enabled: ONLINE_ENABLED, user: onlineUser, displayName: onlineName, opponents, leaderboard, recentBattles, onlineIds, onRefresh: () => onlineUser && refreshOnlineLists(onlineUser.id, state.honour), onStartOnline: startOnlineArenaBattle }} onOpenAccount={() => { setSyncNote(''); setShowAccount(true) }} />
        ) : page === 'maker' ? (
          <MakerSection state={state} g={g} onDetail={(def, grade) => setDetailStamp({ def, grade })} />
        ) : page === 'shop' ? (
          <ShopPage state={state} g={g} />
        ) : page === 'forest' ? (
          <ForestPage state={state} defsMap={defsMap} teamReady={teamSlotsOwned.length > 0} onStart={startForestBattle} />
        ) : page === 'temdex' ? (
          <TemdexPage state={state} allStamps={allStamps} onDetail={(def, grade) => setDetailStamp({ def, grade })} />
        ) : page === 'battle5v5' ? (
          <Battle5v5Page state={state} defsMap={defsMap} teamSlots={teamSlotsOwned} equipOf={equipOf} quoteFxOn={quoteFxOn} onReward={(win, coins) => g.applyBattle5v5Result(win, coins)} onExit={() => setPage('lobby')} />
        ) : (
          <MapPage state={state} teamSlotsOwned={teamSlotsOwned} mapChapter={mapChapter} onChapterChange={setMapChapter} eventClearedToday={eventClearedToday} onSelect={(id) => startBattle(id)} onSweep={(id, times) => g.sweepStage(id, times)} />
        )}
      </main>
      </Suspense>


      <Suspense fallback={null}>
{packResult ? <PackResultModal packResult={packResult} pity={state.pity} rarityUp={state.rarityUp} onClose={() => setPackResult(null)} /> : null}

      {detailStamp ? (
        <StampDetailModal def={detailStamp.def} grade={detailStamp.grade}
          count={state.collection[collKey(detailStamp.def.key, detailStamp.grade)] ?? 0}
          enhanceLevel={state.enhance[collKey(detailStamp.def.key, detailStamp.grade)] ?? 0}
          evolved={!!state.evolved[collKey(detailStamp.def.key, detailStamp.grade)]}
          isLeader={!!state.leader && state.leader.key === detailStamp.def.key && state.leader.grade === detailStamp.grade}
          equipPair={state.equipped[detailStamp.def.key]}
          equipment={state.equipment}
          onClose={() => setDetailStamp(null)} />
      ) : null}
      {showProfile ? <ProfileModal state={state} onlineName={onlineName} onClose={() => setShowProfile(false)} /> : null}
      {showAccount ? <AccountModal enabled={ONLINE_ENABLED} user={onlineUser} displayName={onlineName} syncNote={syncNote} busy={syncBusy}
        onProfile={() => { setShowAccount(false); setShowProfile(true) }}
        voiceOn={voiceOn} musicOn={musicOn} quoteFxOn={quoteFxOn}
        onToggleVoice={() => { const next = !voiceOn; setVoiceOn(next); setVoiceEnabled(next) }}
        onToggleMusic={() => { const next = !musicOn; setMusicOn(next); setMusicEnabled(next) }}
        onToggleQuoteFx={toggleQuoteFx}
        giftcodeClaimed={state.giftcodeFullClaimed} giftcodeLuckyClaimed={state.giftcodeLuckyClaimed} giftcodeIceQueenClaimed={state.giftcodeIceQueenClaimed ?? false} onRedeemGiftcode={g.redeemGiftcode}
        onLoginDone={(u, n) => { handleOnlineLogin(u, n); setShowAccount(false) }}
        onLogout={() => { void exitToGate(); setShowAccount(false) }}
        onUpload={handleCloudUpload} onDownload={handleCloudDownload} onClose={() => { setSyncNote(''); setShowAccount(false) }} /> : null}

{incomingInvite ? <InviteModal invite={incomingInvite} inviterOnline={onlineIds.has(incomingInvite.from_id)} teamCount={state.team.filter(Boolean).length} onAccept={() => void acceptIncomingInvite()} onDecline={() => void declineIncomingInvite()} /> : null}
{giftOpen ? <NewbieGiftModal onClaim={() => g.claimNewbieGift()} onClose={() => setGiftOpen(false)} /> : null}
{loginOpen && onlineUser ? <LoginRewardsModal state={state} onClaim={() => g.claimLoginReward()} onClose={() => setLoginOpen(false)} /> : null}
      </Suspense>
      {/* v23: lớp scanline + vignette — sibling ở root, z 52 (trên nội dung, dưới modal/toast). */}
      <div className="nft-scan" aria-hidden />
      </div>
    </FallingParticles>
  )
}
