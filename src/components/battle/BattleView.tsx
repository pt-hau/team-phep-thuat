import bgIslandImg from '../../assets/bg-island.webp'
import { SoloUnit } from './SoloUnit'
import { SkillFxLayer } from './NftFx'
import { skillFxShake } from './SkillFx'
import { PixelfxCanvas } from './PixelfxCanvas'
import { KoOverlay } from './KoOverlay'
import { TeamRoster } from './TeamRoster'
import { skillImpactMs } from './types'
import type { AttackFx, BattleFx, BattleState, SkillFx } from './types'
import { ELEMENT_ICON, LEADER_SKILLS, STAGES } from '../../data/stamps'
import { aiChoose, aiShouldUseLeaderSkill } from '../../game/engine'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { BattleUnit } from '../../game/types'
import { activeUnit } from '../../game/types'
import { Bot, DoorOpen, FastForward, MessageCircle, Trophy, Swords } from 'lucide-react'
import { SkillIcon } from '../SkillIcon'
import { leaderSkillIconSrc, skillIconSrc } from '../../data/skillAssets'

export function BattleView({ battle, currentActor, fx, skillFx, attackFx, speed, onToggleSpeed, quoteFxOn, onToggleQuoteFx, onAct, onSwap, onLeaderSkill, onExit, onRematch }: {
  battle: BattleState; currentActor: BattleUnit | null; fx: BattleFx; skillFx: SkillFx;
  /** v136: đòn thường đang chạy hoạt ảnh (chưa chạm/chưa hết) — tem đánh
      hiện GIF attack/lao tới, nút khóa như lúc tung chiêu. */
  attackFx: AttackFx;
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
  const autoGuardRef = useRef({ auto, isPlayerTurn, winner: battle.winner, skillFx, attackFx })
  autoGuardRef.current = { auto, isPlayerTurn, winner: battle.winner, skillFx, attackFx }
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
      // v136: chờ hoạt ảnh đòn thường chạy hết mới đánh tiếp.
      if (g.attackFx) { t = window.setTimeout(act, 200 / speed); return }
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
  /** Đòn thường trúng (kể cả chí mạng, không phải hồi máu/trượt/chiêu): hiện hiệu ứng + lao tới. */
  const isHitFx = !!fx && !skillFx && (fx.kind === 'hit' || fx.kind === 'crit')
  const isCritFx = fx?.kind === 'crit'
  /** v136: tem đang đánh thường suy từ attackFx (bắt đầu ngay khi ra đòn,
      trước cả lúc sát thương chạm — fx chỉ xuất hiện ở mốc chạm). */
  const attackingUid = attackFx?.actorUid
  return (
    <section className="battle-shell flex min-h-0 flex-1 flex-col">
      <div className="battle-topbar mb-2 flex items-center justify-between gap-2">
        <h2 className="battle-title min-w-0 font-black">Vòng {battle.round} · {battle.forest ? `Rừng huyền bí · ${battle.forest.floorName}` : battle.arena ? `Đấu trường · ${battle.arena.rivalName}` : STAGES.find((s) => s.id === battle.stageId)?.name} · 5 đấu 5 tuần tự</h2>
        {/* v66: nút rời trận chuyển xuống thanh điều khiển dưới dạng icon out. */}
      </div>

      {/* Thông tin 5 thành viên mỗi đội, 2 bên ở trên — như ảnh mẫu. Bấm tem dự bị để đổi tem (tốn 1 lượt). */}
      <div className="battle-rosters mb-2 flex items-start justify-between gap-3">
        <TeamRoster units={battle.units.filter((u) => u.side === 'player')} activeUid={player.uid} currentUid={currentActor?.uid} label="ĐỘI BẠN" side="player"
          canSwap={isPlayerTurn && !battle.winner && !skillFx && !attackFx} onSwap={onSwap} />
        <TeamRoster units={battle.units.filter((u) => u.side === 'enemy')} activeUid={enemy.uid} currentUid={currentActor?.uid} label="ĐỘI ĐỊCH" side="enemy" />
      </div>

      <motion.div className="battle-field nft-field relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl p-3 ring-2 ring-amber-300/60 sm:p-4"
        animate={skillFx ? { x: [0, -shake, shake, -shake * 0.66, shake * 0.66, 0], y: [0, shake * 0.34, -shake * 0.34, shake * 0.22, 0] } : isCritFx ? { x: [0, -11, 11, -7, 7, 0], y: [0, 4, -4, 2, 0] } : fx && fx.kind !== 'miss' ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0, y: 0 }}
        transition={{ duration: 0.45 / speed, delay: skillFx ? skillImpactMs() / 1000 / speed : 0 }}
        style={{ backgroundImage: `url(${bgIslandImg})`, backgroundSize: 'cover', backgroundPosition: 'center 42%' }}>
        <div className="nft-field-shade" aria-hidden />
        <div className="nft-field-fx" aria-hidden>
          <div className="nft-field-dots nft-field-dots--a" aria-hidden />
          <div className="nft-field-dots nft-field-dots--b" aria-hidden />
        </div>
        {/* v66: bỏ pill "Lượt của..." — lượt nhận biết qua nút đánh sáng/tắt
            + viền roster; thắng/thua có KoOverlay riêng. */}
        {/* So le như ảnh mẫu: địch (phải) nằm trên, bạn (trái) nằm dưới. */}
        <div className="battle-units relative z-10 min-h-0 flex-1">
          <div className="battle-unit-slot battle-unit-slot--enemy absolute right-0 top-0 w-[46%]">
            <SoloUnit unit={enemy} fx={fx} variant="enemy" speed={speed} isCurrent={currentActor?.uid === enemy.uid} skillActive={skillFx?.actorUid === enemy.uid} attacking={attackingUid === enemy.uid} skillOn={!!skillFx} />
          </div>
          <div className="battle-unit-slot battle-unit-slot--player absolute bottom-0 left-0 w-[46%]">
            <SoloUnit unit={player} fx={fx} variant="player" speed={speed} isCurrent={currentActor?.uid === player.uid} skillActive={skillFx?.actorUid === player.uid} attacking={attackingUid === player.uid} skillOn={!!skillFx} />
          </div>
          <span className="battle-vs absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2" aria-hidden><span className="nft-vs">VS</span></span>
        </div>
        <KoOverlay winner={battle.winner} />
        <p className="battle-hint relative z-10 mx-auto mt-2 w-fit max-w-full rounded-full bg-black/35 px-3 py-0.5 text-center text-xs font-bold text-white">Nước khắc Lửa · Lửa khắc Sét · Sét khắc Nước · Hệ khắc gây 1.3x, hệ bị khắc chỉ 0.8x</p>
        {isHitFx && fxTarget ? <PixelfxCanvas key={fx.id} kind={fxTarget.side === 'enemy' ? (player.element === 'fire' ? 'meteor' : player.element === 'water' ? 'wave' : 'lightning') : (enemy.element === 'fire' ? 'meteor' : enemy.element === 'water' ? 'wave' : 'lightning')} leader={false} scale={isCritFx ? 1.4 : 1} speed={speed} tx={fxTarget.side === 'enemy' ? 77 : 23} targetSide={fxTarget.side} compact={typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches} fxId={fx.id} stampKey={fxTarget.side === 'enemy' ? player.key : enemy.key} normal /> : null}
            {skillFx ? <SkillFxLayer key={skillFx.id} fx={skillFx} target={skillTarget} actor={skillActor} icon={skillIcon} speed={speed} /> : null}
        {/* v83: số sát thương/hồi máu lớp TRÊN CÙNG (z-30), trên cả canvas
            pixelfx z-20 phủ thẻ — trước đây nằm trong SoloUnit (cụm thẻ
            z-10) nên bị hiệu ứng/thẻ che. */}
        <AnimatePresence>
          {fx && fxTarget ? (
            <motion.span key={fx.id} data-testid="battle-dmg"
              initial={{ opacity: 0, y: 6, scale: 0.6 }} animate={{ opacity: 1, y: fx.kind === 'crit' || fx.kind === 'miss' ? -48 : -30, scale: fx.kind === 'crit' ? 1.45 : 1.15 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.85 / speed, ease: 'easeOut' }}
              className={`nft-dmg battle-dmg-overlay battle-dmg-overlay--${fxTarget.side} ${fx.kind === 'heal' ? 'nft-dmg--heal' : fx.kind === 'crit' ? 'nft-dmg--crit' : fx.kind === 'miss' ? 'nft-dmg--miss' : ''}`}>
              {fx.text}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.div>

      {/* v34: min-w-0 + w-full — hộp log là flex-item có mx-auto nên
          align-self: stretch không còn tác dụng, hộp phình theo dòng log
          nowrap (390px, lòi 8px khỏi màn hình); w-full ép nó bằng khung. */}
      <div className="battle-log mx-auto mt-2 min-w-0 w-full max-w-xl nft-inner text-xs leading-relaxed ring-1 ring-amber-300/25">
        <div className="max-h-12 overflow-hidden">
          {battle.log.slice(-2).reverse().map((line, i) => <p key={i} className="truncate text-white/80">{line}</p>)}
        </div>
      </div>

      {/* v96: 4 nút hệ thống (thoát / tốc độ / câu nói / tự động) thành
          cụm icon dọc bên trái sân; thanh dưới chỉ còn icon đánh thường +
          chiêu + thủ lĩnh, không chữ, không avatar nhân vật. */}
      <div className="battle-side-controls" role="group" aria-label="Điều khiển trận">
        <motion.button whileTap={{ scale: 0.94 }} data-testid="battle-exit-icon" title="Rời trận" aria-label="Rời trận" onClick={onExit} className="battle-side-btn battle-side-btn--exit"><DoorOpen /></motion.button>
        <motion.button whileTap={{ scale: 0.94 }} data-testid="battle-speed" title={`Tốc độ trận ${speed}x — bấm để đổi ${speed === 1 ? '2x' : '1x'}`} aria-label={`Tốc độ trận ${speed}x, bấm để đổi`} aria-pressed={speed === 2} onClick={onToggleSpeed} className={`battle-side-btn battle-side-btn--speed ${speed === 2 ? 'is-on' : ''}`}><FastForward /><span className="battle-side-btn-state">{speed}x</span></motion.button>
        <motion.button whileTap={{ scale: 0.94 }} data-testid="toggle-quote-fx-battle" aria-pressed={quoteFxOn} title={`Hiệu ứng câu nói: ${quoteFxOn ? 'Bật' : 'Tắt'} — bấm để ${quoteFxOn ? 'tắt' : 'bật'}`} aria-label={`Hiệu ứng câu nói ${quoteFxOn ? 'đang bật' : 'đang tắt'}, bấm để ${quoteFxOn ? 'tắt' : 'bật'}`} onClick={onToggleQuoteFx} className={`battle-side-btn battle-side-btn--quote ${quoteFxOn ? 'is-on' : ''}`}><MessageCircle className={quoteFxOn ? '' : 'opacity-50'} />{!quoteFxOn ? <span aria-hidden className="battle-quote-slash" /> : null}</motion.button>
        <motion.button whileTap={{ scale: 0.94 }} data-testid="auto-battle" disabled={!!battle.winner} title={auto ? 'Đang đánh tự động — bấm để tắt' : 'Đánh tự động'} aria-label={auto ? 'Đang đánh tự động, bấm để tắt' : 'Bật đánh tự động'} aria-pressed={auto} onClick={() => setAuto((v) => !v)} className={`battle-side-btn battle-side-btn--auto ${auto ? 'is-on' : ''}`}><Bot /></motion.button>
      </div>

      <motion.div className="battle-actionbar nft-actionbar mt-2 rounded-3xl bg-slate-950/90 p-2">
        <div className="battle-controls flex flex-wrap items-center justify-center gap-2">
          <motion.button whileTap={{ scale: 0.94 }} data-testid="attack" title="Đánh thường · +1⚡" aria-label="Đánh thường, cộng 1 năng lượng" disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx || !!attackFx} onClick={() => onAct(false)} className="battle-icon-btn battle-icon-btn--attack"><Swords /><span className="battle-icon-btn-badge">+1⚡</span></motion.button>
          <motion.button whileTap={{ scale: 0.94 }} data-testid="use-skill" title={`${player.skillName} · tốn ${player.skillEnergyCost}⚡ (đang có ${player.energy}⚡)`} aria-label={`Tung chiêu ${player.skillName}, tốn ${player.skillEnergyCost} năng lượng`} disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx || !!attackFx || player.energy < player.skillEnergyCost} onClick={() => onAct(true, 1)} className={`battle-icon-btn battle-icon-btn--skill ${skillReady ? 'skill-ready is-ready' : ''}`}><SkillIcon testId="skill-button-icon" src={skillIconSrc(player.key, player.element, player.skillEffect)} fallback="⚡" size={34} /><span className="battle-icon-btn-badge">{player.skillEnergyCost}⚡</span></motion.button>
          {player.skill2 ? <motion.button whileTap={{ scale: 0.94 }} data-testid="use-skill-2" title={`${player.skill2.name} · tốn ${player.skill2.energyCost}⚡ (đang có ${player.energy}⚡)`} aria-label={`Tung chiêu ${player.skill2.name}, tốn ${player.skill2.energyCost} năng lượng`} disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx || !!attackFx || player.energy < player.skill2.energyCost} onClick={() => onAct(true, 2)} className={`battle-icon-btn battle-icon-btn--skill2 ${skill2Ready ? 'skill-ready is-ready' : ''}`}><SkillIcon testId="skill2-button-icon" src={skillIconSrc(undefined, player.skill2.element, player.skill2.effect)} fallback="✨" size={34} /><span className="battle-icon-btn-badge">{player.skill2.energyCost}⚡</span></motion.button> : null}
          {leaderInfo ? (
            <motion.button whileTap={{ scale: 0.94 }} data-testid="leader-skill"
              title={leaderUsed ? 'Kỹ năng thủ lĩnh đã dùng trong trận này' : `Kỹ năng thủ lĩnh ${LEADER_SKILLS[leaderInfo.element].name}: ${LEADER_SKILLS[leaderInfo.element].desc} Dùng 1 lần/trận, không tốn lượt.`}
              aria-label={leaderUsed ? 'Kỹ năng thủ lĩnh đã dùng' : `Dùng kỹ năng thủ lĩnh ${LEADER_SKILLS[leaderInfo.element].name}`}
              disabled={auto || !isPlayerTurn || !!battle.winner || !!skillFx || !!attackFx || leaderUsed} onClick={onLeaderSkill}
              className={`battle-icon-btn battle-icon-btn--leader ${!leaderUsed && isPlayerTurn ? 'is-ready' : ''}`}>
              <SkillIcon testId="leader-button-icon" src={leaderSkillIconSrc(leaderInfo.element)} fallback="👑" size={30} />
            </motion.button>
          ) : null}
        </div>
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
