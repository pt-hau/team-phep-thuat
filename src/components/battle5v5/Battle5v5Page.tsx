import { useEffect, useMemo, useRef, useState } from 'react'
import { Bot, DoorOpen, FastForward, RotateCcw, Swords, Trophy } from 'lucide-react'
import { ELEMENT_LABEL, STAGES, hasAnimatedArt } from '../../data/stamps'
import { makeUnit } from '../../game/engine'
import {
  ROW_LABEL, canCast5, createBattle5, defaultRows, roleRow, stepBattle5, timeoutWinner5,
  type Battle5State, type Command5, type Fx5, type Row5, type Unit5,
} from '../../game/battle5v5'
import type { EquipBonus, GameState, Rarity, StampDef, TeamSlot } from '../../game/types'
import { collKey } from '../../game/types'
import { ElementIcon } from '../ElementIcon'
import { SkillIcon } from '../SkillIcon'
import { skillIconSrc } from '../../data/skillAssets'
import { AnimatedStampArt, StampArtImg } from '../StampArt'
import { PixelfxCanvas, type SkillFxKind } from '../battle/PixelfxCanvas'
import { playClick } from '../../game/sound'
import bgTeamImg from '../../assets/scenes/bg-team.webp'

/**
 * v108: nền sân đấu bg-team — mặt đất đá phẳng + vòng phép tím giữa sân,
 * cột lửa hai bên, trời sao phía sau. So với bg-arena cũ (nhật thực, đảo
 * đá nhiều tầng) cảnh này phẳng và rõ mặt sân hơn hẳn nên tem đứng nổi,
 * không bị chi tiết nền nuốt. Chỉ phủ sáng rất nhẹ ở giữa + tối nhẹ hai
 * mép để thẻ/số sát thương đọc rõ, không panel tối.
 */
const FIELD_BG = {
  backgroundImage: `radial-gradient(ellipse 72% 58% at 50% 58%, rgba(167,139,250,.14) 0%, transparent 70%), linear-gradient(180deg, rgba(10,6,32,.10) 0%, transparent 34%, transparent 72%, rgba(8,4,26,.30) 100%), url(${bgTeamImg})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center 58%',
} as const

/**
 * v105 — Chế độ 5v5 thật (kiểu LoL Truyền Kỳ): 2 đội đứng 2 bên đối đầu,
 * đội hình 3 hàng (Tanker đầu, Hồi sức/Người giữa, Quỷ/Thần sau), trận
 * thời gian thực tự đánh, người chơi bấm icon chiêu khi sáng (hoặc Auto).
 * Engine riêng ở game/battle5v5.ts; chế độ tuần tự chính không đổi.
 * Địch lấy đội của màn đã mở khóa (chọn độ khó), thắng nhận 30% xu màn.
 */

const RARITY_RING: Record<Rarity, string> = {
  white: 'ring-slate-200/70', green: 'ring-emerald-400/80', blue: 'ring-sky-400/80',
  purple: 'ring-fuchsia-400/90', orange: 'ring-amber-400',
}
const ROLE_LABEL: Record<string, string> = { tanker: 'Tanker', healer: 'Hồi sức', human: 'Người', demon: 'Quỷ', god: 'Thần', material: 'Nguyên liệu' }
const BATTLE_TIME_LIMIT = 150

interface Float5 { id: number; uid: string; text: string; cls: string; born: number }
interface Lunge5 { dx: number; dy: number; born: number }
/** Đạn hiệu ứng đòn thường bay từ tem đánh tới mục tiêu (v108: tem đứng
 *  yên một chỗ, chỉ hiệu ứng đi về phía mục tiêu). */
interface Shot5 { id: number; x1: number; y1: number; x2: number; y2: number; element: Fx5['element']; crit: boolean; born: number }
interface PixFx5 { id: number; tx: number; side: 'player' | 'enemy'; kind: SkillFxKind; stampKey: string; skillIndex: 1 | 2; normal: boolean; scale: number; born: number }
interface Banner5 { quote: string; skillName: string; element: Fx5['element']; born: number }

function fxKind(e: Fx5): SkillFxKind {
  if (e.kind === 'attack' || e.kind === 'miss') return e.element === 'fire' ? 'meteor' : e.element === 'water' ? 'wave' : 'lightning'
  return e.element === 'fire' ? 'meteor' : e.element === 'water' ? 'wave' : 'lightning'
}

/**
 * Vị trí % trên sân — đội hình đứng SO LE kiểu LoL Truyền Kỳ (v106):
 * không thẳng lưới. Mỗi đội có 5 điểm neo lệch hàng lệch cột hình
 * chữ chi; tem hàng đầu nhận điểm neo phía trước nhất, hàng giữa/sau
 * nhận các điểm còn lại, nên dù xếp hàng kiểu nào 5 tem cũng so le
 * tự nhiên và không chồng che nhau. Đội địch đối xứng gương. Tem
 * đứng thấp hơn (gần người xem) vẽ to hơn + nằm trên tem phía trên.
 */
const ANCHORS_PLAYER = [
  { x: 39, y: 34 }, { x: 35, y: 68 }, { x: 26, y: 50 }, { x: 17, y: 26 }, { x: 13, y: 76 },
]
function positions(units: Unit5[]): Map<string, { x: number; y: number }> {
  const map = new Map<string, { x: number; y: number }>()
  for (const side of ['player', 'enemy'] as const) {
    const mine = units
      .filter((u) => u.unit.side === side)
      .sort((a, b) => a.row - b.row || a.unit.uid.localeCompare(b.unit.uid))
    mine.forEach((u, i) => {
      const anchor = ANCHORS_PLAYER[Math.min(i, ANCHORS_PLAYER.length - 1)]
      map.set(u.unit.uid, { x: side === 'player' ? anchor.x : 100 - anchor.x, y: anchor.y })
    })
  }
  return map
}

export function Battle5v5Page({ state, defsMap, teamSlots, equipOf, quoteFxOn, onReward, onExit }: {
  state: GameState
  defsMap: Record<string, StampDef>
  teamSlots: TeamSlot[]
  equipOf: (key: string) => EquipBonus
  quoteFxOn: boolean
  onReward: (win: boolean, coins: number) => void
  onExit: () => void
}) {
  const stageOptions = useMemo(
    () => STAGES.filter((s) => !s.event && s.id <= Math.max(1, state.unlockedStage)),
    [state.unlockedStage],
  )
  const [stageId, setStageId] = useState(() => Math.min(Math.max(1, state.clearedStage + 1), Math.max(1, state.unlockedStage)))
  const stage = STAGES.find((s) => s.id === stageId) ?? stageOptions[stageOptions.length - 1]
  const [rows, setRows] = useState<Row5[]>(() => teamSlots.map((s) => roleRow(defsMap[s.key]?.role ?? 'human')))
  const [battle, setBattle] = useState<Battle5State | null>(null)
  const [tick, setTick] = useState(0)
  const [auto, setAuto] = useState(false)
  const [speed, setSpeed] = useState<1 | 2>(state.battleSpeed)
  const [floats, setFloats] = useState<Float5[]>([])
  const [lunges, setLunges] = useState<Record<string, Lunge5>>({})
  // v134/v136: mốc ra đòn thường gần nhất theo uid (sự kiện windup) —
  // tem GIF đổi sang attack GIF trong cửa sổ 950ms rồi về idle; sát
  // thương/đạn/số bay chỉ xuất hiện lúc đòn chạm (attack/miss).
  const [attackFx, setAttackFx] = useState<Record<string, number>>({})
  const [shots, setShots] = useState<Shot5[]>([])
  const [pixFx, setPixFx] = useState<PixFx5[]>([])
  const [banner, setBanner] = useState<Banner5 | null>(null)
  const commandsRef = useRef<Command5[]>([])
  const rewardedRef = useRef(false)
  const autoRef = useRef(auto)
  autoRef.current = auto
  const speedRef = useRef(speed)
  speedRef.current = speed

  const rewardCoins = stage ? Math.round(stage.rewardCoins * 0.3) : 0

  function start() {
    if (!stage || teamSlots.length === 0) return
    const leaderElement = state.leader ? defsMap[state.leader.key]?.element ?? null : null
    const playerUnits = teamSlots.map((s, i) => makeUnit('player', s, i, {
      uid: `p5-${i}`,
      enhanceLevel: state.enhance[collKey(s.key, s.grade)] ?? 0,
      evolved: !!state.evolved[collKey(s.key, s.grade)],
      leaderElement,
      isLeader: !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade,
      equip: equipOf(s.key),
    }, defsMap))
    const enemyUnits = stage.team.map((s, i) => makeUnit('enemy', s, i, {
      uid: `e5-${i}`, boss: !!stage.boss, enhanceLevel: stage.enhance ?? 0,
      evolved: !!stage.evolved, hpMult: stage.enemyHpMult ?? 1, atkMult: stage.enemyAtkMult ?? 1,
    }))
    rewardedRef.current = false
    commandsRef.current = []
    setFloats([]); setPixFx([]); setBanner(null); setLunges({}); setAttackFx({}); setShots([])
    setBattle(createBattle5(playerUnits, enemyUnits, rows, defaultRows(enemyUnits), Math.floor(Math.random() * 0xffffffff)))
  }

  useEffect(() => {
    if (!battle || battle.winner) return
    const iv = setInterval(() => {
      const cmds = commandsRef.current
      commandsRef.current = []
      const events = stepBattle5(battle, 0.05 * speedRef.current, cmds, autoRef.current)
      if (!battle.winner && battle.time >= BATTLE_TIME_LIMIT) battle.winner = timeoutWinner5(battle)
      const now = performance.now()
      const pos = positions(battle.units)
      const newFloats: Float5[] = []
      const newPix: PixFx5[] = []
      const newLunges: Record<string, Lunge5> = {}
      const newShots: Shot5[] = []
      for (const e of events) {
        const actor = battle.units.find((u) => u.unit.uid === e.actorUid)
        // v108: đánh thường tem ĐỨNG YÊN một chỗ so le — chỉ đạn hiệu ứng
        // bay về phía mục tiêu. Tung chiêu chỉ nhích rất nhẹ về phía địch.
        // v136: GIF attack bắt đầu từ windup (lúc ra đòn); đạn/số sát
        // thương/pixelfx vẫn từ attack/miss ở lúc đòn chạm.
        if (actor && e.kind === 'windup') {
          setAttackFx((prev) => ({ ...prev, [e.actorUid]: now }))
        }
        if (actor && e.targetUid && e.targetUid !== e.actorUid && (e.kind === 'attack' || e.kind === 'miss')) {
          const a = pos.get(e.actorUid)
          const t = pos.get(e.targetUid)
          if (a && t) {
            newShots.push({
              id: e.id, x1: a.x, y1: a.y, x2: t.x, y2: t.y,
              element: e.element, crit: !!e.crit, born: now,
            })
          }
        }
        if (actor && e.targetUid && e.targetUid !== e.actorUid && e.kind === 'skill') {
          const a = pos.get(e.actorUid)
          const t = pos.get(e.targetUid)
          if (a && t) {
            newLunges[e.actorUid] = {
              dx: Math.max(-2.2, Math.min(2.2, (t.x - a.x) * 0.05)),
              dy: Math.max(-1.6, Math.min(1.6, (t.y - a.y) * 0.05)),
              born: now,
            }
          }
        }
        if (e.kind === 'cast' && quoteFxOn && e.quote) {
          setBanner({ quote: e.quote, skillName: e.skillName ?? '', element: e.element, born: now })
        }
        if (e.targetUid && (e.amount > 0 || e.kind === 'miss')) {
          newFloats.push({
            id: e.id, uid: e.targetUid, born: now,
            text: e.kind === 'miss' ? 'MISS' : e.kind === 'heal' ? `+${e.amount}` : e.kind === 'shield' ? `🛡${e.amount}` : `${e.crit ? 'CRIT ' : ''}-${e.amount}`,
            cls: e.kind === 'miss' ? 'text-slate-300' : e.kind === 'heal' ? 'text-emerald-300' : e.kind === 'shield' ? 'text-sky-300' : e.crit ? 'text-amber-300 text-base' : 'text-rose-200',
          })
        }
        if (e.targetUid && (e.kind === 'skill' || (e.kind === 'attack' && e.crit))) {
          const p = pos.get(e.targetUid)
          const target = battle.units.find((u) => u.unit.uid === e.targetUid)
          if (p && target && actor) {
            newPix.push({
              id: e.id, tx: p.x, side: target.unit.side, kind: fxKind(e), stampKey: actor.unit.key,
              skillIndex: e.skillIndex ?? 1, normal: e.kind === 'attack',
              scale: actor.unit.rarity === 'orange' ? 0.72 : actor.unit.rarity === 'purple' ? 0.64 : 0.54, born: now,
            })
          }
        }
      }
      if (newFloats.length) setFloats((f) => [...f.filter((x) => now - x.born < 1000), ...newFloats].slice(-18))
      if (Object.keys(newLunges).length) {
        setLunges((prev) => {
          const fresh: Record<string, Lunge5> = {}
          for (const [uid, l] of Object.entries(prev)) if (now - l.born < 260) fresh[uid] = l
          return { ...fresh, ...newLunges }
        })
      }
      if (newShots.length) setShots((f) => [...f.filter((x) => now - x.born < 380), ...newShots].slice(-14))
      if (newPix.length) setPixFx((f) => [...f.filter((x) => now - x.born < 950), ...newPix].slice(-4))
      setBanner((b) => (b && now - b.born > 1400 ? null : b))
      setTick((t) => t + 1)
      if (battle.winner && !rewardedRef.current) {
        rewardedRef.current = true
        onReward(battle.winner === 'player', battle.winner === 'player' ? rewardCoins : 10)
      }
    }, 50)
    return () => clearInterval(iv)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle])

  const pos = battle ? positions(battle.units) : new Map<string, { x: number; y: number }>()
  void tick

  if (!battle) {
    return (
      <section data-testid="page-battle5v5" className="relative overflow-hidden rounded-2xl p-3 ring-1 ring-amber-300/30" style={FIELD_BG}>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-200 ring-1 ring-rose-300/35"><Swords size={19} /></span>
          <h2 className="wizard-title text-lg font-black text-amber-200">Đấu 5v5</h2>
          <span className="rounded-full bg-rose-500/20 px-2.5 py-1 text-xs font-black text-rose-200 ring-1 ring-rose-300/40">Cả đội ra sân · thời gian thực</span>
        </div>
        <p className="mb-3 rounded-xl bg-black/45 px-3 py-2 text-xs leading-relaxed text-white/85">
          Hai đội đứng hai bên đối đầu: Tanker chắn hàng đầu, Hồi sức/sát thương tầm trung ở giữa, dame chính/pháp sư phía sau.
          Tem tự đánh theo tốc độ đánh, đủ năng lượng thì bấm icon chiêu — chiêu rặn lâu bị khống chế là mất chiêu, trận pháp gọi ra thì tự hoạt động.
        </p>
        {teamSlots.length === 0 ? (
          <p className="mb-3 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200">Đội đang chọn chưa có tem — vào Ghép đội xếp đội trước.</p>
        ) : null}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-white/75" htmlFor="b5-stage">Đối thủ theo màn</label>
          <select id="b5-stage" data-testid="b5-stage" value={stageId} onChange={(e) => setStageId(Number(e.target.value))}
            className="rounded-lg bg-[#1c0f3d] px-2 py-1.5 text-xs font-bold text-amber-100 ring-1 ring-amber-300/40">
            {stageOptions.map((s) => <option key={s.id} value={s.id}>Màn {s.id} · {s.name}</option>)}
          </select>
          <span className="text-xs font-bold text-amber-200">Thắng +{rewardCoins} xu</span>
          <button data-testid="b5-auto-row" onClick={() => { playClick(); setRows(teamSlots.map((s) => roleRow(defsMap[s.key]?.role ?? 'human'))) }}
            className="nft-btn btn-ghost btn-sm ml-auto">Xếp tự động theo lớp</button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {teamSlots.map((slot, i) => {
            const def = defsMap[slot.key]
            if (!def) return null
            return (
              <article key={`${slot.key}-${i}`} data-testid={`b5-setup-${i}`} className="flex items-center gap-2 rounded-2xl bg-black/50 p-2 ring-1 ring-white/20 backdrop-blur-[2px]">
                <span className={`relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-gradient-to-b ${def.gradient} ring-2 ${RARITY_RING[def.rarity]}`}>
                  {def.art ? <StampArtImg src={def.art} fallback={def.artFallback} alt={def.name} className="h-full w-full object-cover object-top" /> : <span className="flex h-full items-center justify-center text-xl">{def.emoji}</span>}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-black text-white">{def.name}</span>
                  <span className="flex items-center gap-1 text-[11px] font-bold text-white/65">
                    <ElementIcon element={def.element} size={13} /> {ELEMENT_LABEL[def.element]} · {ROLE_LABEL[def.role]} · {ROW_LABEL[rows[i] ?? 1]}
                  </span>
                  <span className="mt-1 flex gap-1">
                    {([0, 1, 2] as Row5[]).map((r) => (
                      <button key={r} data-testid={`b5-row-${i}-${r}`} onClick={() => { playClick(); setRows((prev) => prev.map((x, j) => (j === i ? r : x))) }}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-black ring-1 transition ${rows[i] === r ? 'bg-amber-400 text-slate-950 ring-amber-200' : 'bg-white/10 text-white/70 ring-white/20 hover:bg-white/20'}`}>
                        {r === 0 ? 'Đầu' : r === 1 ? 'Giữa' : 'Sau'}
                      </button>
                    ))}
                  </span>
                </span>
              </article>
            )
          })}
        </div>
        <button data-testid="b5-start" disabled={teamSlots.length === 0 || !stage} onClick={() => { playClick(); start() }}
          className="nft-btn btn-gold mt-4 w-full py-3 text-base font-black disabled:opacity-50">
          <Swords size={18} /> Vào trận 5v5
        </button>
      </section>
    )
  }

  const playerUnits = battle.units.filter((u) => u.unit.side === 'player')
  const winner = battle.winner
  return (
    <section data-testid="battle5v5-field" className="relative overflow-hidden rounded-2xl ring-1 ring-amber-300/30"
      style={FIELD_BG}>
      <style>{`@keyframes b5float{0%{opacity:0;transform:translate(-50%,0)}15%{opacity:1}100%{opacity:0;transform:translate(-50%,-34px)}}@keyframes b5bob{0%,100%{transform:translate(-50%,-50%)}50%{transform:translate(-50%,calc(-50% - 2px))}}@keyframes b5shot{0%{left:var(--x1);top:var(--y1);opacity:0;transform:translate(-50%,-50%) scale(.6)}16%{opacity:1}84%{opacity:1}100%{left:var(--x2);top:var(--y2);opacity:0;transform:translate(-50%,-50%) scale(1.2)}}`}</style>
      <div className="relative h-[64vh] min-h-[420px] w-full sm:min-h-[480px]">
        <div className="absolute left-1/2 top-2 z-30 -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-xs font-black text-amber-100 ring-1 ring-amber-300/40">
          {Math.floor(battle.time)}s · {playerUnits.filter((u) => u.unit.hp > 0).length}v{battle.units.filter((u) => u.unit.side === 'enemy' && u.unit.hp > 0).length}
        </div>
        {/* Quầng sáng giữa sân trên vòng phép của nền, thay vạch chia cũ. */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[58%] h-[46%] w-[56%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-violet-400/10 blur-2xl" />
        {battle.zones.map((z) => {
          const caster = battle.units.find((u) => u.unit.uid === z.casterUid)
          const p = caster ? pos.get(caster.unit.uid) : undefined
          if (!p) return null
          const x = z.side === 'player' ? 72 : 28
          return (
            <div key={z.id} data-testid="b5-zone" className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${x}%`, top: `${p.y}%` }}>
              <span className="h-16 w-16 animate-pulse rounded-full bg-fuchsia-500/25 ring-2 ring-fuchsia-300/70 sm:h-24 sm:w-24" />
              <span className="-mt-3 rounded bg-black/60 px-1 text-[9px] font-black text-fuchsia-200">{z.skillName} · {z.hitsLeft} đợt</span>
            </div>
          )
        })}
        {battle.units.map((u) => {
          const p = pos.get(u.unit.uid) ?? { x: 50, y: 50 }
          const lg = lunges[u.unit.uid]
          const lunging = lg && performance.now() - lg.born < 260 && u.unit.hp > 0
          const dead = u.unit.hp <= 0
          const stunned = battle.time < u.stunUntil
          const castPct = u.casting ? Math.max(0, Math.min(100, (1 - (u.casting.endsAt - battle.time) / u.casting.castTime) * 100)) : 0
          // v134: tem GIF 5v5 không viền, idle/attack/skill theo hành động.
          const animated = hasAnimatedArt(u.unit.key)
          return (
            <div key={u.unit.uid} data-testid={`b5-unit-${u.unit.uid}`} data-row={u.row}
              className="absolute min-w-[38px] max-w-[76px]"
              style={{
                left: `${p.x + (lunging ? lg.dx : 0)}%`, top: `${p.y + (lunging ? lg.dy : 0)}%`,
                // Sâu sân: tem thấp hơn gần người xem hơn nên to hơn, vẽ trên.
                width: `${9.8 + p.y * 0.014}%`, zIndex: 20 + Math.round(p.y / 8),
                transition: 'left .16s ease-out, top .16s ease-out',
                animation: dead ? undefined : 'b5bob 2.2s ease-in-out infinite', transform: 'translate(-50%,-50%)',
              }}>
              {/* Bóng/vòng chân nhẹ: tem đứng trên nền cảnh như chiến trường thật. */}
              <span aria-hidden className="pointer-events-none absolute -bottom-1 left-1/2 h-[16%] w-[118%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-[3px]" />
              <span aria-hidden className={`pointer-events-none absolute -bottom-1 left-1/2 h-[16%] w-[118%] -translate-x-1/2 rounded-[50%] ring-1 ${u.unit.side === 'player' ? 'ring-sky-300/50' : 'ring-rose-300/50'}`} />
              {/* v142: tem GIF tên + thanh máu kèm số máu ngay trên đầu
                  nhân vật, không còn tên/số máu dưới chân. */}
              {animated ? (
                <p data-testid={`b5-name-above-${u.unit.uid}`} className="relative mb-0.5 truncate rounded bg-black/50 px-0.5 text-center text-[9px] font-black leading-tight text-white sm:text-[10px]">{u.unit.name.replace(/ ✦$/, '')}</p>
              ) : null}
              <div data-testid={`b5-hp-bar-${u.unit.uid}`} data-hp-position={animated ? 'above-head' : 'above-card'}
                className={`relative mb-0.5 overflow-hidden rounded-full bg-black/60 ring-1 ring-white/25 ${animated ? 'h-3.5' : 'h-1.5'}`}>
                <div className="h-full bg-rose-500 transition-all duration-150" style={{ width: `${(u.unit.hp / u.unit.maxHp) * 100}%` }} />
                {animated ? (
                  <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black leading-none text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,.9)' }}>{u.unit.hp}/{u.unit.maxHp}</span>
                ) : null}
              </div>
              <div className="mb-0.5 h-1 overflow-hidden rounded-full bg-black/60">
                <div className="h-full bg-amber-300 transition-all duration-150" style={{ width: `${(u.unit.energy / u.unit.maxEnergy) * 100}%` }} />
              </div>
              <div data-animated-frameless={animated || undefined} className={`relative ${animated ? 'aspect-[4/5]' : `aspect-[3/4] overflow-hidden rounded-lg bg-gradient-to-b ${u.unit.gradient} ring-2 ${RARITY_RING[u.unit.rarity]}`} ${dead ? 'opacity-35 grayscale' : ''} ${u.casting && !animated ? 'shadow-[0_0_18px_rgba(251,191,36,.85)]' : ''}`}>
                {animated ? (
                  <AnimatedStampArt stampKey={u.unit.key} rarity={u.unit.rarity} kind={u.casting || u.channel ? 'skill' : attackFx[u.unit.uid] && performance.now() - attackFx[u.unit.uid] < 950 ? 'attack' : 'idle'} fallback={u.unit.art} alt={u.unit.name} className="h-full w-full object-contain" />
                ) : u.unit.art ? (
                  <StampArtImg src={u.unit.art} fallback={u.unit.artFallback} alt={u.unit.name} className="h-full w-full object-cover object-top" />
                ) : (
                  <span className="flex h-full items-center justify-center text-2xl">{u.unit.evolvedEmoji ?? u.unit.emoji}</span>
                )}
                {animated ? null : <span className="absolute left-0.5 top-0.5"><ElementIcon element={u.unit.element} size={14} /></span>}
                {stunned && !dead ? <span className="absolute right-0.5 top-0.5 rounded bg-sky-500/85 px-1 text-[9px] font-black text-white">CHOÁNG</span> : null}
                {u.channel ? <span className="absolute bottom-0.5 right-0.5 rounded bg-fuchsia-600/85 px-1 text-[9px] font-black text-white">{u.channel.hitsLeft} đợt</span> : null}
                {dead ? <span className="absolute inset-0 flex items-center justify-center text-xl font-black text-white/85">✕</span> : null}
              </div>
              {u.casting ? (
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-black/65 ring-1 ring-amber-200/50">
                  <div className="h-full bg-amber-300" style={{ width: `${castPct}%` }} />
                </div>
              ) : null}
              {animated ? null : <>
                <p className="relative mt-0.5 truncate rounded bg-black/50 px-0.5 text-center text-[9px] font-black leading-tight text-white sm:text-[10px]">{u.unit.name.replace(/ ✦$/, '')}</p>
                <p className="relative text-center text-[8px] font-bold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,.9)]">{u.unit.hp}/{u.unit.maxHp}</p>
              </>}
            </div>
          )
        })}
        {shots.map((sh) => (
          <span key={sh.id} data-testid="b5-shot" aria-hidden
            className={`pointer-events-none absolute z-[35] rounded-full ${sh.crit ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} ${
              sh.element === 'fire' ? 'bg-orange-300 shadow-[0_0_12px_4px_rgba(249,115,22,.75)]'
                : sh.element === 'water' ? 'bg-cyan-300 shadow-[0_0_12px_4px_rgba(34,211,238,.75)]'
                  : 'bg-yellow-200 shadow-[0_0_12px_4px_rgba(250,204,21,.8)]'}`}
            style={{
              ['--x1' as string]: `${sh.x1}%`, ['--y1' as string]: `${sh.y1}%`,
              ['--x2' as string]: `${sh.x2}%`, ['--y2' as string]: `${sh.y2}%`,
              left: `${sh.x1}%`, top: `${sh.y1}%`,
              animation: `b5shot ${speed === 2 ? 190 : 340}ms ease-in forwards`,
            }} />
        ))}
        {pixFx.map((f) => (
          <PixelfxCanvas key={f.id} kind={f.kind} leader={false} scale={f.scale} speed={speed} tx={f.tx}
            targetSide={f.side} compact={typeof window !== 'undefined' && window.innerWidth <= 640}
            fxId={f.id} stampKey={f.stampKey} skillIndex={f.skillIndex} normal={f.normal} />
        ))}
        {floats.map((f) => {
          const p = pos.get(f.uid)
          if (!p) return null
          return (
            <span key={f.id} data-testid="b5-float" className={`pointer-events-none absolute z-40 whitespace-nowrap text-sm font-black drop-shadow ${f.cls}`}
              style={{ left: `${p.x}%`, top: `${Math.max(4, p.y - 9)}%`, animation: 'b5float 1s ease-out forwards' }}>
              {f.text}
            </span>
          )
        })}
        {banner ? (
          <div data-testid="b5-banner" className="absolute inset-x-0 top-[38%] z-50 flex flex-col items-center bg-gradient-to-r from-transparent via-black/70 to-transparent px-4 py-2 text-center">
            <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-amber-200">
              <ElementIcon element={banner.element} size={13} /> {ELEMENT_LABEL[banner.element]}
            </span>
            <span className="text-xl font-black italic text-white drop-shadow sm:text-3xl">“{banner.quote}”</span>
            <span className="text-[11px] font-bold text-white/75">{banner.skillName}</span>
          </div>
        ) : null}
        {winner ? (
          <div data-testid="b5-result" className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-black/65 p-4 text-center">
            <Trophy size={44} className={winner === 'player' ? 'text-amber-300' : 'text-slate-400'} />
            <p className="text-2xl font-black text-white">{winner === 'player' ? 'Thắng 5v5!' : 'Thua 5v5'}</p>
            <p className="text-sm font-bold text-amber-200">+{winner === 'player' ? rewardCoins : 10} xu</p>
            <div className="flex gap-2">
              <button data-testid="b5-rematch" onClick={() => { playClick(); start() }} className="nft-btn btn-gold"><RotateCcw size={15} /> Đánh lại</button>
              <button data-testid="b5-exit" onClick={() => { playClick(); onExit() }} className="nft-btn btn-ghost"><DoorOpen size={15} /> Thoát</button>
            </div>
          </div>
        ) : null}
      </div>
      <div className="relative z-40 flex items-center gap-2 border-t border-white/10 bg-black/45 px-2 py-2">
        <button data-testid="b5-quit" title="Thoát trận" onClick={() => { playClick(); onExit() }} className="nft-btn btn-ghost btn-icon shrink-0"><DoorOpen size={17} /></button>
        <button data-testid="b5-speed" title="Tốc độ trận" onClick={() => { playClick(); setSpeed((s) => (s === 2 ? 1 : 2)) }}
          className={`nft-btn btn-icon shrink-0 ${speed === 2 ? 'bg-sky-500 text-white' : 'btn-ghost'}`}><FastForward size={16} /><span className="text-[10px] font-black">{speed}x</span></button>
        <button data-testid="b5-auto" title="Tự động tung chiêu" aria-pressed={auto} onClick={() => { playClick(); setAuto((a) => !a) }}
          className={`nft-btn btn-icon shrink-0 ${auto ? 'bg-emerald-500 text-white' : 'btn-ghost'}`}><Bot size={17} /></button>
        <div className="flex min-w-0 flex-1 items-end justify-start gap-1.5 overflow-x-auto pb-0.5 sm:justify-center">
          {playerUnits.map((u) => (
            <div key={u.unit.uid} className="flex shrink-0 flex-col items-center gap-0.5">
              <div className="flex gap-1">
                {([1, 2] as const).filter((idx) => idx === 1 || u.unit.skill2).map((idx) => {
                  const sk = idx === 2 ? u.unit.skill2! : null
                  const name = sk ? sk.name : u.unit.skillName
                  const cost = sk ? sk.energyCost : u.unit.skillEnergyCost
                  const ready = canCast5(battle, u.unit.uid, idx)
                  return (
                    <button key={idx} data-testid={`b5-cast-${u.unit.uid}-${idx}`} title={`${u.unit.name} · ${name} · ${cost}⚡`}
                      disabled={!ready || auto}
                      onClick={() => { playClick(); commandsRef.current.push({ type: 'cast', uid: u.unit.uid, skillIndex: idx }) }}
                      className={`relative flex h-11 w-11 items-center justify-center rounded-xl ring-2 transition sm:h-12 sm:w-12 ${ready ? 'bg-amber-400/90 ring-amber-200 shadow-[0_0_14px_rgba(251,191,36,.8)]' : 'bg-white/10 opacity-55 ring-white/20'}`}>
                      <SkillIcon src={skillIconSrc(u.unit.key, sk ? sk.element : u.unit.element, sk ? sk.effect : u.unit.skillEffect)} fallback="✦" size={26} />
                      <span className="absolute -bottom-1 -right-1 rounded-full bg-slate-950 px-1 text-[9px] font-black text-amber-200 ring-1 ring-amber-300/60">{cost}⚡</span>
                    </button>
                  )
                })}
              </div>
              <span className="max-w-[64px] truncate text-[8px] font-bold text-white/65">{u.unit.name.replace(/ ✦$/, '')}</span>
            </div>
          ))}
        </div>
      </div>
      <p data-testid="b5-log" className="truncate bg-black/35 px-3 py-1 text-[11px] font-semibold text-white/70">{battle.log[battle.log.length - 1] ?? ''}</p>
    </section>
  )
}
