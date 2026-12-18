import { BattleView } from './BattleView'
import { PlayerAvatar } from '../PlayerAvatar'
import { ATTACK_ANIM_MS, ATTACK_IMPACT_MS, skillFxTotalMs, skillImpactMs } from './types'
import type { AttackFx, BattleFx, BattleState, SkillFx } from './types'
import { applyAction, applyLeaderSkill, applySwapUnits, battleSeedFromString, battleWinner, compareInitiative, leaderSkillInfo, rollForAction, startTurn } from '../../game/engine'
import { playAttack, playHit, playLose, playSkill, playWin } from '../../game/sound'
import type { BattleUnit } from '../../game/types'
import { activeUnit } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { LEADER_SKILLS, equipBonusFromPair, randomQuoteFromPool, stampMapWithRarity } from '../../data/stamps'
import type { TeamSnapshot } from '../../lib/live'
import { DISCONNECT_GRACE_SECONDS, LIVE_WIN_HONOUR, TURN_SECONDS, buildLiveUnits, openLiveChannel, recordLiveResult, sendLiveAction } from '../../lib/live'
import type { LiveActionMsg, LiveMatchRow, LiveTag } from '../../lib/live'
import { ONLINE_WIN_COINS } from '../../lib/online'
import { supabase } from '../../lib/supabase'
import { verifyBattle } from '../../lib/verify'
import type { VerifiedAction } from '../../lib/verify'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/**
 * Trận trực tiếp 1v1: 2 máy cùng chạy một máy trạng thái trận giống hệt nhau.
 * Nước đi của mình được gửi qua Realtime Broadcast rồi áp tại chỗ; nước đi
 * của đối thủ nhận được thì áp y hệt. Không có AI, không có ngẫu nhiên.
 */
export function LiveBattle({ match, myTag, myId, myName, opponentId, opponentName, g, speed, onToggleSpeed, quoteFxOn, onToggleQuoteFx, onExit, onRematch, onDetail }: {
  match: LiveMatchRow; myTag: LiveTag; myId: string; myName: string; opponentId: string; opponentName: string
  g: GameApi
  /** Tốc độ trận (v40): chỉ tăng tốc animation phía máy mình, đồng hồ lượt giữ nguyên. */
  speed: 1 | 2; onToggleSpeed: () => void
  /** v51: công tắc hiệu ứng câu nói kế nút x2 (dùng chung lựa chọn modal tài khoản). */
  quoteFxOn: boolean; onToggleQuoteFx: () => void
  onExit: () => void; onRematch: () => void; onDetail: (u: BattleUnit) => void
}) {
  const [battle, setBattle] = useState<BattleState>(() => {
    const mySnap = myTag === 'p1' ? match.player1_snapshot : match.player2_snapshot
    const foeSnap = myTag === 'p1' ? match.player2_snapshot : match.player1_snapshot
    const infoOf = (snap: TeamSnapshot) => leaderSkillInfo(snap.team, snap.leader, snap.enhance, snap.evolved, (k) => equipBonusFromPair(snap.equipment?.[k]), stampMapWithRarity(snap.customStamps, snap.rarityUp))
    return {
      stageId: 0,
      units: buildLiveUnits(match, myTag),
      round: 1,
      // v99: seed suy từ id trận — 2 máy + máy chủ replay cùng dãy roll.
      seed: battleSeedFromString(match.id),
      rollCount: 0,
      log: [`⚡ Trận trực tiếp với ${opponentName}!`, `Mỗi lượt ${TURN_SECONDS} giây — hết giờ tự đánh thường.`],
      winner: null,
      arena: { rivalIdx: -1, rivalName: opponentName, honour: LIVE_WIN_HONOUR, coins: ONLINE_WIN_COINS },
      leaderSkill: { player: infoOf(mySnap), enemy: infoOf(foeSnap) },
      leaderSkillUsed: { player: false, enemy: false },
    }
  })
  const battleRef = useRef(battle)
  useEffect(() => { battleRef.current = battle }, [battle])
  const [fx, setFx] = useState<BattleFx>(null)
  const [skillFx, setSkillFx] = useState<SkillFx>(null)
  // v136: đòn thường đang chạy hoạt ảnh — sát thương áp ở mốc chạm,
  // khóa nút tới khi hoạt ảnh hết; token chống áp nhầm khi thoát trận.
  const [attackFx, setAttackFx] = useState<AttackFx>(null)
  const attackFxRef = useRef<AttackFx>(null)
  const attackTokenRef = useRef(0)
  const attackImpactTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const attackClearTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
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
    return [...actives].sort(compareInitiative)
  }, [battle])
  const currentActor = useMemo(() => {
    if (battle.winner) return null
    return aliveSorted.find((u) => !u.acted) ?? null
  }, [battle, aliveSorted])

  function showFx(uid: string, text: string, delayMs = 0, kind: NonNullable<BattleFx>['kind'] = 'hit') {
    if (fxTimer.current) clearTimeout(fxTimer.current)
    const show = () => {
      setFx({ uid, text, id: Date.now(), kind })
      fxTimer.current = setTimeout(() => setFx(null), (delayMs > 0 ? 650 : 900) / speed)
    }
    if (delayMs > 0) fxTimer.current = setTimeout(show, delayMs / speed)
    else show()
  }
  function showSkillFx(actor: BattleUnit, targetUid: string | null, skillIndex: 1 | 2 = 1) {
    const second = skillIndex === 2 && actor.skill2 ? actor.skill2 : undefined
    setSkillFx({ actorUid: actor.uid, targetUid, skillName: second ? second.name : actor.skillName, quote: randomQuoteFromPool(actor.quotes), actorName: actor.name.replace(/ ✦$/, ''), element: second ? second.element : actor.element, effect: second ? second.effect : actor.skillEffect, rarity: actor.rarity, skillIndex, id: Date.now() })
    if (skillTimer.current) clearTimeout(skillTimer.current)
    skillTimer.current = setTimeout(() => setSkillFx(null), skillFxTotalMs() / speed)
  }

  /** v136: hủy đòn thường đang chờ chạm (thoát/đấu lại/unmount giữa
      chừng) — tăng token + xóa hẹn giờ, không áp nhầm vào trận mới. */
  function cancelAttackFx() {
    attackTokenRef.current++
    if (attackImpactTimer.current) clearTimeout(attackImpactTimer.current)
    if (attackClearTimer.current) clearTimeout(attackClearTimer.current)
    attackImpactTimer.current = null
    attackClearTimer.current = null
    attackFxRef.current = null
    setAttackFx(null)
  }
  // Rời trận (unmount) giữa lúc đòn đang chờ chạm: hủy hẹn giờ để
  // không phát tiếng/áp sát thương sau khi đã ra khỏi trận.
  useEffect(() => () => {
    attackTokenRef.current++
    if (attackImpactTimer.current) clearTimeout(attackImpactTimer.current)
    if (attackClearTimer.current) clearTimeout(attackClearTimer.current)
  }, [])

  /** Áp một nước đi vào trạng thái trận (dùng cho cả nước của mình và của đối thủ). */
  function applyLocalAction(actorUid: string, targetUid: string | null, useSkill: boolean, skillIndex: 1 | 2 = 1) {
    const b = battleRef.current
    if (!b || b.winner) return
    const actor = b.units.find((u) => u.uid === actorUid)
    if (!actor || actor.hp <= 0) return
    if (useSkill) playSkill(); else playAttack()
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
        if (delayMs > 0) window.setTimeout(playHit, delayMs / speed)
        else playHit()
      }
    }
    /** Áp kết quả nước đánh vào trạng thái trận (máu/năng lượng/log/thắng thua). */
    const commit = () => {
      const winner = battleWinner(res.units)
      const enterLogs = (['player', 'enemy'] as const).flatMap((side) => {
        const before = activeUnit(b.units, side)
        const after = activeUnit(res.units, side)
        return before && after && before.uid !== after.uid ? [`${after.name} ra trận thay ${before.name}!`] : []
      })
      setBattle({ ...b, units: res.units, rollCount: b.rollCount + 1, log: [...b.log, ...res.events.map((e) => e.text), ...enterLogs].slice(-30), winner: winner ?? b.winner })
      setTurnStarted('')
      setSecondsLeft(TURN_SECONDS)
    }
    if (useSkill) {
      showDamage(skillImpactMs())
      commit()
      return
    }
    // v136: đòn thường có thời gian thực hiện — hoạt ảnh đánh chạy ngay
    // (cả 2 máy cùng nhịp vì nước đi gửi/nhận ngay lúc ra đòn), sát
    // thương chỉ áp ở mốc chạm, khóa nút tới khi hoạt ảnh hết.
    const token = ++attackTokenRef.current
    const fxNow: AttackFx = { actorUid, id: token }
    attackFxRef.current = fxNow
    setAttackFx(fxNow)
    attackImpactTimer.current = setTimeout(() => {
      // Thoát trận/thắng bỏ cuộc giữa chừng thì token/trận đã đổi — bỏ đòn.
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

  function myAct(useSkill: boolean, skillIndex: 1 | 2 = 1) {
    const b = battleRef.current
    // v136: hoạt ảnh đòn thường chưa chạy hết thì chưa đánh tiếp được
    // (kể cả tự đánh khi hết giờ lượt).
    if (!b || !currentActor || currentActor.side !== 'player' || b.winner || attackFxRef.current) return
    const cost = skillIndex === 2 && currentActor.skill2 ? currentActor.skill2.energyCost : currentActor.skillEnergyCost
    if (useSkill && currentActor.energy < cost) return
    const enemy = activeUnit(b.units, 'enemy')
    const seq = ++seqRef.current
    appliedRef.current.add(`${myTag}:${seq}`)
    liveLogRef.current.push({ kind: 'act', actorUid: currentActor.uid, targetUid: enemy?.uid ?? null, useSkill, skillIndex })
    if (channelRef.current) void sendLiveAction(channelRef.current, { kind: 'act', seq, sender: myTag, actorUid: currentActor.uid, targetUid: enemy?.uid ?? null, useSkill, skillIndex })
    applyLocalAction(currentActor.uid, enemy?.uid ?? null, useSkill, skillIndex)
  }

  function mySwap(targetUid: string) {
    const b = battleRef.current
    if (!b || !currentActor || currentActor.side !== 'player' || b.winner || attackFxRef.current) return
    const seq = ++seqRef.current
    appliedRef.current.add(`${myTag}:${seq}`)
    liveLogRef.current.push({ kind: 'swap', targetUid })
    if (channelRef.current) void sendLiveAction(channelRef.current, { kind: 'swap', seq, sender: myTag, targetUid })
    applyLocalSwap(targetUid, 'player')
  }

  /** Áp kỹ năng thủ lĩnh (v41) cho 1 bên: chỉ đúng lượt của bên đó, 1 lần/trận,
   *  không tốn lượt nên đồng hồ lượt giữ nguyên. */
  function applyLocalLeader(side: 'player' | 'enemy') {
    const b = battleRef.current
    if (!b || b.winner || b.leaderSkillUsed[side] || !b.leaderSkill[side]) return
    const actor = activeUnit(b.units, side)
    if (!actor || actor.acted) return
    const info = b.leaderSkill[side]!
    const res = applyLeaderSkill(b.units, side, info)
    const winner = battleWinner(res.units)
    setBattle({
      ...b, units: res.units,
      log: [...b.log, ...res.events.map((e) => e.text)].slice(-30),
      winner: winner ?? b.winner,
      leaderSkillUsed: { ...b.leaderSkillUsed, [side]: true },
    })
    setSkillFx({ actorUid: actor.uid, targetUid: info.element === 'water' ? actor.uid : activeUnit(b.units, side === 'player' ? 'enemy' : 'player')?.uid ?? null, skillName: LEADER_SKILLS[info.element].name, quote: randomQuoteFromPool(info.quotes), actorName: info.name, element: info.element, effect: info.element === 'water' ? 'heal' : info.element === 'fire' ? 'burn' : 'stun', leader: true, rarity: info.rarity, id: Date.now() })
    if (skillTimer.current) clearTimeout(skillTimer.current)
    skillTimer.current = setTimeout(() => setSkillFx(null), skillFxTotalMs() / speed)
    const dmg = res.events.find((e) => e.kind === 'skill' || e.kind === 'heal')
    if (dmg) showFx(dmg.targetUid ?? actor.uid, dmg.kind === 'heal' ? `+${dmg.amount}` : `-${dmg.amount}`, skillImpactMs())
  }

  function myLeaderSkill() {
    const b = battleRef.current
    if (!b || !currentActor || currentActor.side !== 'player' || b.winner || attackFxRef.current) return
    if (b.leaderSkillUsed.player || !b.leaderSkill.player) return
    const seq = ++seqRef.current
    appliedRef.current.add(`${myTag}:${seq}`)
    liveLogRef.current.push({ kind: 'leader', side: myTag === 'p1' ? 'player' : 'enemy' })
    if (channelRef.current) void sendLiveAction(channelRef.current, { kind: 'leader', seq, sender: myTag })
    applyLocalLeader('player')
  }

  const handleRemote = useCallback((msg: LiveActionMsg) => {
    const key = `${msg.sender}:${msg.seq}`
    if (appliedRef.current.has(key)) return
    appliedRef.current.add(key)
    if (msg.kind === 'leader') {
      liveLogRef.current.push({ kind: 'leader', side: msg.sender === 'p1' ? 'player' : 'enemy' })
      applyLocalLeader('enemy')
    } else if (msg.kind === 'act') {
      liveLogRef.current.push({ kind: 'act', actorUid: msg.actorUid, targetUid: msg.targetUid, useSkill: msg.useSkill, skillIndex: msg.skillIndex ?? 1 })
      applyLocalAction(msg.actorUid, msg.targetUid, msg.useSkill, msg.skillIndex ?? 1)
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

  // Hết lượt cả 2 bên: vòng mới. v136: chờ hoạt ảnh đòn thường chạy
  // hết mới sang vòng, tránh vòng mới cắt ngang hoạt ảnh.
  useEffect(() => {
    if (battle.winner || currentActor) return
    if (!battle.units.some((u) => u.hp > 0)) return
    let t: ReturnType<typeof setTimeout>
    const nextRound = () => {
      setBattle((b) => {
        if (!b) return b
        const actives = new Set([activeUnit(b.units, 'player')?.uid, activeUnit(b.units, 'enemy')?.uid].filter(Boolean))
        // Vòng mới: chỉ mở lại lượt đánh. Năng lượng KHÔNG cộng theo vòng —
        // chỉ tích khi đánh thường trúng (+1) và hạ địch bằng đòn thường (+2).
        const units = b.units.map((u) => (actives.has(u.uid) ? { ...u, acted: false } : { ...u, acted: true }))
        return { ...b, units, round: b.round + 1, log: [...b.log, `— Vòng ${b.round + 1} —`] }
      })
      setTurnStarted('')
    }
    const waitFx = () => {
      if (attackFxRef.current) t = setTimeout(waitFx, 200 / speed)
      else nextRound()
    }
    t = setTimeout(waitFx, 500 / speed)
    return () => clearTimeout(t)
  }, [battle, currentActor, speed])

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
    cancelAttackFx()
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
    <section className="live-battle-shell flex min-h-0 flex-1 flex-col">
      <div className="live-battle-topbar mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="live-battle-title flex items-center gap-2 font-black">
          <PlayerAvatar name={opponentName} seed={opponentId} online={channelReady && opponentOnline} size={28} />
          <span>⚡ Đấu trực tiếp · {opponentName}</span>
        </h2>
        <span data-testid="live-connection" className="live-connection nft-chip">
          {channelReady ? (opponentOnline ? '🟢 Đối thủ đang kết nối' : graceLeft !== null ? `🟡 Đối thủ mất kết nối — thắng sau ${graceLeft}s` : '🟡 Đối thủ mất kết nối…') : '⏳ Đang vào phòng…'}
        </span>
      </div>
      <div className="live-timer mb-2 nft-inner">
        <p className="live-timer-label mb-1.5 text-center text-sm font-bold">
          {battle.winner ? (battle.winner === 'player' ? '🏆 Bạn thắng!' : '💥 Bạn thua trận.') : currentActor ? `⏱ Còn ${secondsLeft}s` : 'Chuẩn bị vòng mới…'}
        </p>
        <div className="live-timer-track h-2 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full transition-all duration-1000 ${secondsLeft <= 5 ? 'bg-rose-400' : 'bg-amber-300'}`} style={{ width: `${(secondsLeft / TURN_SECONDS) * 100}%` }} />
        </div>
      </div>
      <BattleView battle={battle} currentActor={currentActor} fx={fx} skillFx={skillFx} attackFx={attackFx} speed={speed} onToggleSpeed={onToggleSpeed} quoteFxOn={quoteFxOn} onToggleQuoteFx={onToggleQuoteFx} onAct={myAct} onSwap={mySwap} onLeaderSkill={myLeaderSkill} onExit={() => void handleExit()} onRematch={() => { cancelAttackFx(); onRematch() }} onDetail={onDetail} />
    </section>
  )
}
