import bgIslandImg from '../../assets/bg-island.webp'
import { ParticleBurst } from '../ParticleBurst'
import { SoloUnit } from './SoloUnit'
import { SkillFxLayer } from './NftFx'
import { skillFxShake } from './MobaSkillFx'
import { PixelfxCanvas } from './PixelfxCanvas'
import { KoOverlay } from './KoOverlay'
import { TeamRoster } from './TeamRoster'
import { skillImpactMs } from './types'
import type { BattleState, SkillFx } from './types'
import { ELEMENT_COLOR, ELEMENT_ICON, LEADER_SKILLS, STAGES } from '../../data/stamps'
import { aiChoose, aiShouldUseLeaderSkill } from '../../game/engine'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { BattleUnit } from '../../game/types'
import { activeUnit } from '../../game/types'
import { ArrowLeftRight, Bot, FastForward, Trophy, Swords } from 'lucide-react'
import { SkillIcon } from '../SkillIcon'
import { leaderSkillIconSrc, skillIconSrc } from '../../data/skillAssets'

export function BattleView({ battle, currentActor, fx, skillFx, speed, onToggleSpeed, quoteFxOn, onToggleQuoteFx, onAct, onSwap, onLeaderSkill, onExit, onRematch, onDetail }: {
  battle: BattleState; currentActor: BattleUnit | null; fx: { uid: string; text: string; id: number } | null; skillFx: SkillFx;
  /** Tốc độ trận (v40): 1 = thường, 2 = nhanh gấp đôi nhịp đánh + animation. */
  speed: 1 | 2; onToggleSpeed: () => void;
  /** v51: hiệu ứng câu nói (banner + giọng đọc) bật/tắt ngay trong trận, kế nút x2;
      dùng chung lựa chọn với công tắc trong modal tài khoản. */
  quoteFxOn: boolean; onToggleQuoteFx: () => void;
  onAct: (useSkill: boolean, skillIndex?: 1 | 2) => void; onSwap: (uid: string) => void; onLeaderSkill: () => void; onExit: () => void; onRematch: () => void; onDetail: (u: BattleUnit) => void
}) {
  const player = activeUnit(battle.units, 'player') ?? battle.units.find((u) => u.side === 'player')!
  const enemy = activeUnit(battle.units, 'enemy') ?? battle.units.find((u) => u.side === 'enemy')!
  const isPlayerTurn = !!currentActor && currentActor.side === 'player'
  /** Chiêu sẵn sàng = năng lượng đã đầy đúng chi phí của tem đang đánh. */
  const skillReady = isPlayerTurn && player.energy >= player.skillEnergyCost
  const skill2Ready = isPlayerTurn && !!player.skill2 && player.energy >= player.skill2.energyCost
  /** Đánh tự động: bật thì tới lượt bạn sẽ tự đánh sau 1 nhịp (700ms) —
      có chiêu thì ưu tiên chiêu, chưa đủ năng lượng thì đánh thường.
      Bật/tắt được bất cứ lúc nào trong trận; đang bật thì 2 nút đánh
      thường/tung chiêu bị khóa. onActRef tránh stale closure vì onAct
      là prop function tạo mới mỗi lần render. */
  const [auto, setAuto] = useState(false)
  const onActRef = useRef(onAct)
  onActRef.current = onAct
  const onLeaderRef = useRef(onLeaderSkill)
  onLeaderRef.current = onLeaderSkill
  const autoGuardRef = useRef({ auto, isPlayerTurn, winner: battle.winner, skillFx })
  autoGuardRef.current = { auto, isPlayerTurn, winner: battle.winner, skillFx }
  const leaderInfo = battle.leaderSkill.player
  const leaderUsed = battle.leaderSkillUsed.player
  useEffect(() => {
    if (!auto || !isPlayerTurn || battle.winner) return
    let t: number
    const act = () => {
      const g = autoGuardRef.current
      if (!g.auto || !g.isPlayerTurn || g.winner) return
      // v43: chờ banner câu nói + hiệu ứng của chiêu trước chạy xong.
      if (g.skillFx) { t = window.setTimeout(act, 950 / speed); return }
      // v41: tự động cũng dùng kỹ năng thủ lĩnh khi hợp lý (cùng luật AI địch),
      // dùng xong effect chạy lại rồi mới đánh thường/chiêu.
      if (leaderInfo && !leaderUsed && aiShouldUseLeaderSkill(battle.units, 'player', leaderInfo.element)) {
        onLeaderRef.current()
        return
      }
      const choice = aiChoose(battle.units, player.uid); onActRef.current(choice.useSkill, choice.skillIndex)
    }
    t = window.setTimeout(act, 700 / speed)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, isPlayerTurn, battle.winner, battle.round, player.uid, player.energy, player.maxEnergy, speed, leaderUsed])
  const skillIcon = skillFx ? (skillFx.effect === 'heal' ? '💚' : skillFx.effect === 'shield' ? '🛡️' : skillFx.effect === 'stun' ? '💫' : skillFx.effect === 'burn' ? '🔥' : skillFx.effect === 'drain' ? '🩸' : ELEMENT_ICON[skillFx.element]) : ''
  const skillTarget = skillFx ? battle.units.find((u) => u.uid === skillFx.targetUid) ?? battle.units.find((u) => u.uid === skillFx.actorUid) : null
  const skillActor = skillFx ? battle.units.find((u) => u.uid === skillFx.actorUid) : undefined
  const fxTarget = fx ? battle.units.find((u) => u.uid === fx.uid) : null
  /** Rung sân theo quy mô chiêu v42: N/R không rung, SR nhẹ, SSR/UR/thủ lĩnh mạnh dần. */
  const shake = skillFx ? skillFxShake(skillFx, skillActor) : 0
  /** Đòn thường gây sát thương (không phải hồi máu, không phải lúc tung chiêu): hiện đường tốc độ + lao tới + nhát chém. */
  const isHitFx = !!fx && !skillFx && fx.text.startsWith('-')
  return (
    <section className="battle-shell flex min-h-0 flex-1 flex-col">
      <div className="battle-topbar mb-2 flex items-center justify-between gap-2">
        <h2 className="battle-title min-w-0 font-black">Vòng {battle.round} · {battle.arena ? `Đấu trường · ${battle.arena.rivalName}` : STAGES.find((s) => s.id === battle.stageId)?.name} · 5 đấu 5 tuần tự</h2>
        {/* v66: nút rời trận chuyển xuống thanh điều khiển dưới dạng icon out. */}
      </div>

      {/* Thông tin 5 thành viên mỗi đội, 2 bên ở trên — như ảnh mẫu. Bấm tem dự bị để đổi tem (tốn 1 lượt). */}
      <div className="battle-rosters mb-2 flex items-start justify-between gap-3">
        <TeamRoster units={battle.units.filter((u) => u.side === 'player')} activeUid={player.uid} currentUid={currentActor?.uid} label="ĐỘI BẠN" side="player"
          canSwap={isPlayerTurn && !battle.winner && !skillFx} onSwap={onSwap} />
        <TeamRoster units={battle.units.filter((u) => u.side === 'enemy')} activeUid={enemy.uid} currentUid={currentActor?.uid} label="ĐỘI ĐỊCH" side="enemy" />
      </div>

      <motion.div className="battle-field nft-field relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl p-3 ring-2 ring-amber-300/60 sm:p-4"
        animate={skillFx ? { x: [0, -shake, shake, -shake * 0.66, shake * 0.66, 0], y: [0, shake * 0.34, -shake * 0.34, shake * 0.22, 0] } : fx ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0, y: 0 }}
        transition={{ duration: 0.45 / speed, delay: skillFx ? skillImpactMs() / 1000 / speed : 0 }}
        style={{ backgroundImage: `url(${bgIslandImg})`, backgroundSize: 'cover', backgroundPosition: 'center 42%' }}>
        <div className="nft-field-shade" aria-hidden />
        <div className="nft-field-fx" aria-hidden>
          <div className="nft-field-dots nft-field-dots--a" aria-hidden />
          <div className="nft-field-dots nft-field-dots--b" aria-hidden />
        </div>
        {fx ? <ParticleBurst key={`hit-${fx.id}`} triggerId={fx.id} color={ELEMENT_COLOR[battle.units.find((u) => u.uid === fx.uid)?.element ?? 'water']} originX={battle.units.find((u) => u.uid === fx.uid)?.side === 'enemy' ? 78 : 22} originY={battle.units.find((u) => u.uid === fx.uid)?.side === 'enemy' ? 30 : 68} count={30} /> : null}
        {isHitFx && fx ? <div key={`sp-${fx.id}`} className="nft-speed" aria-hidden
          style={{ '--x': fxTarget?.side === 'enemy' ? '78%' : '22%', '--y': fxTarget?.side === 'enemy' ? '30%' : '68%', '--c': ELEMENT_COLOR[fxTarget?.element ?? 'water'] } as CSSProperties} /> : null}
        {/* v66: bỏ pill "Lượt của..." — lượt nhận biết qua nút đánh sáng/tắt
            + viền roster; thắng/thua có KoOverlay riêng. */}
        {/* So le như ảnh mẫu: địch (phải) nằm trên, bạn (trái) nằm dưới. */}
        <div className="battle-units relative z-10 min-h-0 flex-1">
          <div className="battle-unit-slot battle-unit-slot--enemy absolute right-0 top-0 w-[46%]">
            <SoloUnit unit={enemy} fx={fx} variant="enemy" speed={speed} isCurrent={currentActor?.uid === enemy.uid} skillActive={skillFx?.actorUid === enemy.uid} attacking={isHitFx && fx?.uid !== enemy.uid} skillOn={!!skillFx} />
          </div>
          <div className="battle-unit-slot battle-unit-slot--player absolute bottom-0 left-0 w-[46%]">
            <SoloUnit unit={player} fx={fx} variant="player" speed={speed} isCurrent={currentActor?.uid === player.uid} skillActive={skillFx?.actorUid === player.uid} attacking={isHitFx && fx?.uid !== player.uid} skillOn={!!skillFx} />
          </div>
          <span className="battle-vs absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2" aria-hidden><span className="nft-vs">VS</span></span>
        </div>
        <KoOverlay winner={battle.winner} />
        <p className="battle-hint relative z-10 mx-auto mt-2 w-fit max-w-full rounded-full bg-black/35 px-3 py-0.5 text-center text-xs font-bold text-white">Nước khắc Lửa · Lửa khắc Sét · Sét khắc Nước · Hệ khắc gây 1.3x, hệ bị khắc chỉ 0.8x</p>
        {isHitFx && fxTarget ? <PixelfxCanvas key={fx.id} kind={fxTarget.side === 'enemy' ? (player.element === 'fire' ? 'meteor' : player.element === 'water' ? 'wave' : 'lightning') : (enemy.element === 'fire' ? 'meteor' : enemy.element === 'water' ? 'wave' : 'lightning')} leader={false} scale={1} speed={speed} tx={fxTarget.side === 'enemy' ? 77 : 23} targetSide={fxTarget.side} compact={typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches} fxId={fx.id} stampKey={fxTarget.side === 'enemy' ? player.key : enemy.key} normal /> : null}
            {skillFx ? <SkillFxLayer key={skillFx.id} fx={skillFx} target={skillTarget} actor={skillActor} icon={skillIcon} speed={speed} /> : null}
      </motion.div>

      {/* v34: min-w-0 + w-full — hộp log là flex-item có mx-auto nên
          align-self: stretch không còn tác dụng, hộp phình theo dòng log
          nowrap (390px, lòi 8px khỏi màn hình); w-full ép nó bằng khung. */}
      <div className="battle-log mx-auto mt-2 min-w-0 w-full max-w-xl nft-inner text-xs leading-relaxed ring-1 ring-amber-300/25">
        <div className="max-h-12 overflow-hidden">
          {battle.log.slice(-2).reverse().map((line, i) => <p key={i} className="truncate text-white/80">{line}</p>)}
        </div>
      </div>

      {/* Thanh kỹ năng ở dưới cùng — như ảnh mẫu. (v34: bỏ backdrop-blur:
          nền đã 90% đục nên mờ gần như không thấy, chỉ tốn vẽ lại.) */}
      <motion.div className="battle-actionbar nft-actionbar mt-2 rounded-3xl bg-slate-950/90 p-2">
        <div className="battle-actionbar-row flex flex-wrap items-center gap-3">
          <div className="battle-player-info flex items-center gap-2">
            <motion.div animate={isPlayerTurn ? { scale: [1, 1.06, 1] } : {}} transition={{ duration: 1.4, repeat: Infinity }}
              className="battle-player-avatar flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 p-0 ring-2 ring-amber-300 sm:h-14 sm:w-14">
              {player.art ? <img src={player.art} alt={player.name} className="h-full w-full object-cover object-top" /> : <span className="text-3xl">{player.emoji}</span>}
            </motion.div>
            <div className="battle-player-meta leading-tight">
              <p className="battle-player-name flex items-center gap-1 text-sm font-black">{player.isLeader ? '👑 ' : ''}{player.name} · Cấp {player.grade}{player.evolved ? ' ✦' : ''}<button data-testid="battle-detail" title="Xem chi tiết tem đang đánh" onClick={() => onDetail(player)} className="ml-0.5 flex h-5 w-5 items-center justify-center nft-chip">ⓘ</button></p>
              <div className="battle-energy-row mt-1.5 flex items-center gap-1.5">
                <span className="text-[11px] font-black leading-none text-amber-300">⚡</span>
                <div className="battle-energy-track h-[6px] w-28 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/25 sm:w-36">
                  <motion.div data-testid="player-energy-fill" className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400"
                    animate={{ width: `${(player.energy / player.maxEnergy) * 100}%` }} transition={{ type: 'spring', stiffness: 110, damping: 22 }} />
                </div>
                <span data-testid="player-energy-text" className="text-xs font-black text-white/85">{player.energy}/{player.maxEnergy}</span>
                {player.shield > 0 ? <span className="text-xs text-white/70">· 🛡️ {player.shield}</span> : null}
                {player.burn > 0 ? <span className="text-xs text-white/70">· 🔥 {player.burn}</span> : null}
              </div>
            </div>
          </div>
          <div className="battle-controls flex flex-wrap items-center justify-center gap-2">
            <motion.button whileTap={{ scale: 0.96 }} data-testid="battle-exit-icon" title="Rời trận" aria-label="Rời trận" onClick={onExit} className="battle-control battle-control--exit flex items-center justify-center rounded-xl bg-gradient-to-b from-slate-600 to-slate-800 px-2.5 py-2 text-[13px] font-black text-white/80 shadow-lg ring-1 ring-white/20 transition hover:from-rose-500 hover:to-rose-700 hover:text-white"><span aria-hidden className="text-base leading-none">🚪</span></motion.button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid="battle-speed" title="Tốc độ trận: bấm để đổi 1x / 2x" onClick={onToggleSpeed} className={`battle-control battle-control--speed flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-[13px] font-black shadow-lg transition ${speed === 2 ? 'bg-gradient-to-b from-sky-300 to-sky-500 text-slate-900 ring-2 ring-sky-200' : 'bg-gradient-to-b from-slate-600 to-slate-800 text-white/70 ring-1 ring-white/20'}`}><FastForward className="h-3.5 w-3.5" /><span className="battle-control-label">{speed}x</span></motion.button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid="toggle-quote-fx-battle" aria-pressed={quoteFxOn} title={`Hiệu ứng câu nói: ${quoteFxOn ? 'Bật' : 'Tắt'} — bấm để ${quoteFxOn ? 'tắt' : 'bật'}`} onClick={onToggleQuoteFx} className={`battle-control battle-control--quote relative flex items-center justify-center rounded-xl px-2.5 py-2 text-[13px] font-black shadow-lg transition ${quoteFxOn ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-slate-900 ring-2 ring-emerald-200' : 'bg-gradient-to-b from-slate-600 to-slate-800 text-white/70 ring-1 ring-white/20'}`}><span aria-hidden className={`text-base leading-none ${quoteFxOn ? '' : 'opacity-50 grayscale'}`}>💬</span>{!quoteFxOn ? <span aria-hidden className="battle-quote-slash" /> : null}</motion.button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid="auto-battle" disabled={!!battle.winner} onClick={() => setAuto((v) => !v)} className={`battle-control battle-control--auto flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-black shadow-lg transition ${auto ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-slate-900 ring-2 ring-emerald-200' : 'bg-gradient-to-b from-slate-600 to-slate-800 text-white/70 ring-1 ring-white/20'}`}><Bot className="h-3.5 w-3.5" /><span className="battle-control-label">{auto ? 'Đang tự động' : 'Tự động'}</span></motion.button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid="attack" disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx} onClick={() => onAct(false)} className="battle-control battle-control--attack flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-rose-500 to-rose-700 px-3 py-2 text-[13px] font-black text-white shadow-lg ring-1 ring-rose-300/60 transition hover:brightness-110 disabled:opacity-50"><Swords className="h-3.5 w-3.5" /><span className="battle-control-label">Đánh thường</span><span className="battle-control-bonus rounded-full bg-black/30 px-1.5 py-0.5 text-[11px] font-black">+1⚡</span></motion.button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid="use-skill" disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx || player.energy < player.skillEnergyCost} onClick={() => onAct(true, 1)} className={`battle-control battle-control--skill flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-black shadow-lg transition ${skillReady ? 'skill-ready bg-gradient-to-b from-amber-300 to-yellow-500 text-slate-900 ring-2 ring-amber-200' : 'bg-gradient-to-b from-slate-600 to-slate-800 text-white/60 ring-1 ring-white/20'}`}><SkillIcon testId="skill-button-icon" src={skillIconSrc(player.key, player.element, player.skillEffect)} fallback="⚡" size={22} /><span className="battle-skill-label">{player.skillName} · {player.skillEnergyCost}⚡</span>{skillReady && !player.skill2 ? <span className="battle-skill-ready"> · SẴN SÀNG!</span> : null}</motion.button>
            {player.skill2 ? <motion.button whileTap={{ scale: 0.96 }} data-testid="use-skill-2" disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx || player.energy < player.skill2.energyCost} onClick={() => onAct(true, 2)} className={`battle-control battle-control--skill flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-black shadow-lg transition ${skill2Ready ? 'skill-ready bg-gradient-to-b from-fuchsia-400 to-violet-600 text-white ring-2 ring-fuchsia-200' : 'bg-gradient-to-b from-slate-600 to-slate-800 text-white/60 ring-1 ring-white/20'}`}><SkillIcon testId="skill2-button-icon" src={skillIconSrc(undefined, player.skill2.element, player.skill2.effect)} fallback="✨" size={22} /><span className="battle-skill-label">{player.skill2.name} · {player.skill2.energyCost}⚡</span></motion.button> : null}
            {leaderInfo ? (
              <motion.button whileTap={{ scale: 0.96 }} data-testid="leader-skill"
                title={leaderUsed ? 'Kỹ năng thủ lĩnh đã dùng trong trận này' : `Kỹ năng thủ lĩnh ${leaderInfo.name}: ${LEADER_SKILLS[leaderInfo.element].desc} Dùng 1 lần/trận, không tốn lượt.`}
                disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx || leaderUsed} onClick={onLeaderSkill}
                className={`battle-control battle-control--leader flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-black shadow-lg transition ${!leaderUsed && isPlayerTurn ? 'bg-gradient-to-b from-violet-400 to-purple-600 text-white ring-2 ring-violet-300/70 hover:brightness-110' : 'bg-gradient-to-b from-slate-600 to-slate-800 text-white/50 ring-1 ring-white/20'} disabled:opacity-60`}>
                <SkillIcon testId="leader-button-icon" src={leaderSkillIconSrc(leaderInfo.element)} fallback="👑" size={22} /><span className="battle-control-label battle-leader-label">{leaderUsed ? 'Đã dùng' : LEADER_SKILLS[leaderInfo.element].name}</span>
              </motion.button>
            ) : null}
          </div>
          <div className="battle-skill-icons flex gap-1.5">
            {battle.units.filter((u) => u.side === 'player').map((u) => (
              <span key={u.uid} title={`${u.name}: ${u.skillName}`} className={`flex h-9 w-9 items-center justify-center rounded-lg text-base ring-1 ${u.uid === player.uid ? 'bg-amber-400 text-slate-900 ring-amber-200' : u.hp <= 0 ? 'bg-slate-800 text-white/30 ring-white/10 grayscale' : 'bg-white/10 text-white ring-white/20'}`}>
                <SkillIcon src={skillIconSrc(u.key, u.element, u.skillEffect)} size={26} fallback={u.skillEffect === 'heal' ? '💚' : u.skillEffect === 'shield' ? '🛡️' : u.skillEffect === 'stun' ? '💫' : u.skillEffect === 'burn' ? '🔥' : u.skillEffect === 'drain' ? '🩸' : ELEMENT_ICON[u.element]} />
              </span>
            ))}
          </div>
        </div>
        <p className="battle-skill-desc mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-white/60">
          <ArrowLeftRight className="h-3.5 w-3.5" />{player.skillName}: {player.skillDesc}
        </p>
      </motion.div>

      {battle.winner ? (
        <div className="battle-result-actions mt-2 flex justify-center gap-2">
          <button data-testid="rematch" onClick={onRematch} className="flex items-center gap-2 nft-btn btn-primary"><Trophy className="h-4 w-4" />Đánh lại</button>
          <button data-testid="back-to-map" onClick={onExit} className="nft-btn btn-ghost">Về bản đồ</button>
        </div>
      ) : null}
    </section>
  )
}
