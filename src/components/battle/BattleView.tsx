import bgIslandImg from '../../assets/bg-island.webp'
import { ParticleBurst } from '../ParticleBurst'
import { SoloUnit } from './SoloUnit'
import { SkillFxLayer } from './NftFx'
import { KoOverlay } from './KoOverlay'
import { TeamRoster } from './TeamRoster'
import type { BattleState, SkillFx } from './types'
import { ELEMENT_COLOR, ELEMENT_ICON, STAGES } from '../../data/stamps'
import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import type { BattleUnit } from '../../game/types'
import { activeUnit } from '../../game/types'
import { ArrowLeftRight, Trophy, Zap, Swords } from 'lucide-react'

export function BattleView({ battle, currentActor, fx, skillFx, onAct, onSwap, onExit, onRematch, onDetail }: {
  battle: BattleState; currentActor: BattleUnit | null; fx: { uid: string; text: string; id: number } | null; skillFx: SkillFx;
  onAct: (useSkill: boolean) => void; onSwap: (uid: string) => void; onExit: () => void; onRematch: () => void; onDetail: (u: BattleUnit) => void
}) {
  const player = activeUnit(battle.units, 'player') ?? battle.units.find((u) => u.side === 'player')!
  const enemy = activeUnit(battle.units, 'enemy') ?? battle.units.find((u) => u.side === 'enemy')!
  const isPlayerTurn = !!currentActor && currentActor.side === 'player'
  const skillIcon = skillFx ? (skillFx.effect === 'heal' ? '💚' : skillFx.effect === 'shield' ? '🛡️' : skillFx.effect === 'stun' ? '💫' : skillFx.effect === 'burn' ? '🔥' : skillFx.effect === 'drain' ? '🩸' : ELEMENT_ICON[skillFx.element]) : ''
  const skillTarget = skillFx ? battle.units.find((u) => u.uid === skillFx.targetUid) ?? battle.units.find((u) => u.uid === skillFx.actorUid) : null
  const skillActor = skillFx ? battle.units.find((u) => u.uid === skillFx.actorUid) : undefined
  const fxTarget = fx ? battle.units.find((u) => u.uid === fx.uid) : null
  /** Đòn thường gây sát thương (không phải hồi máu, không phải lúc tung chiêu): hiện đường tốc độ + lao tới + nhát chém. */
  const isHitFx = !!fx && !skillFx && fx.text.startsWith('-')
  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-black">Vòng {battle.round} · {battle.arena ? `Đấu trường · ${battle.arena.rivalName}` : STAGES.find((s) => s.id === battle.stageId)?.name} · 5 đấu 5 tuần tự</h2>
        <button onClick={onExit} className="nft-btn btn-ghost">Rời trận</button>
      </div>

      {/* Thông tin 5 thành viên mỗi đội, 2 bên ở trên — như ảnh mẫu. Bấm tem dự bị để đổi tem (tốn 1 lượt). */}
      <div className="mb-2 flex items-start justify-between gap-3">
        <TeamRoster units={battle.units.filter((u) => u.side === 'player')} activeUid={player.uid} currentUid={currentActor?.uid} label="ĐỘI BẠN" side="player"
          canSwap={isPlayerTurn && !battle.winner} onSwap={onSwap} />
        <TeamRoster units={battle.units.filter((u) => u.side === 'enemy')} activeUid={enemy.uid} currentUid={currentActor?.uid} label="ĐỘI ĐỊCH" side="enemy" />
      </div>

      <motion.div className="battle-field nft-field relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl p-3 ring-2 ring-amber-300/60 sm:p-4"
        animate={skillFx ? { x: [0, -9, 9, -6, 6, 0], y: [0, 3, -3, 2, 0] } : fx ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0, y: 0 }}
        transition={{ duration: 0.45 }}
        style={{ backgroundImage: `url(${bgIslandImg})`, backgroundSize: 'cover', backgroundPosition: 'center 42%' }}>
        <div className="nft-field-fx" aria-hidden />
        {fx ? <ParticleBurst key={`hit-${fx.id}`} triggerId={fx.id} color={ELEMENT_COLOR[battle.units.find((u) => u.uid === fx.uid)?.element ?? 'water']} originX={battle.units.find((u) => u.uid === fx.uid)?.side === 'enemy' ? 78 : 22} originY={battle.units.find((u) => u.uid === fx.uid)?.side === 'enemy' ? 30 : 68} count={30} /> : null}
        {skillFx ? <ParticleBurst key={`skill-${skillFx.id}`} triggerId={skillFx.id} color={ELEMENT_COLOR[skillFx.element]} originX={skillTarget?.side === 'enemy' ? 78 : 22} originY={skillTarget?.side === 'enemy' ? 30 : 68} count={60} /> : null}
        {isHitFx && fx ? <div key={`sp-${fx.id}`} className="nft-speed" aria-hidden
          style={{ '--x': fxTarget?.side === 'enemy' ? '78%' : '22%', '--y': fxTarget?.side === 'enemy' ? '30%' : '68%', '--c': ELEMENT_COLOR[fxTarget?.element ?? 'water'] } as CSSProperties} /> : null}
        <motion.p key={battle.winner ?? currentActor?.uid ?? 'prep'} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="relative z-10 mx-auto mb-2 w-fit rounded-full bg-black/45 px-3 py-1 text-center text-sm font-bold text-white">
          {battle.winner ? (battle.winner === 'player' ? '🏆 Bạn thắng!' : '💥 Bạn thua trận.') : currentActor ? `Lượt của: ${currentActor.name} (${currentActor.side === 'player' ? 'bên bạn' : 'bên địch'})` : 'Chuẩn bị vòng mới…'}
        </motion.p>
        {/* So le như ảnh mẫu: địch (phải) nằm trên, bạn (trái) nằm dưới. */}
        <div className="relative z-10 min-h-0 flex-1">
          <div className="absolute right-0 top-0 w-[46%]">
            <SoloUnit unit={enemy} fx={fx} variant="enemy" isCurrent={currentActor?.uid === enemy.uid} skillActive={skillFx?.actorUid === enemy.uid} attacking={isHitFx && fx?.uid !== enemy.uid} skillOn={!!skillFx} />
          </div>
          <div className="absolute bottom-0 left-0 w-[46%]">
            <SoloUnit unit={player} fx={fx} variant="player" isCurrent={currentActor?.uid === player.uid} skillActive={skillFx?.actorUid === player.uid} attacking={isHitFx && fx?.uid !== player.uid} skillOn={!!skillFx} />
          </div>
          <span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2" aria-hidden><span className="nft-vs">VS</span></span>
        </div>
        <KoOverlay winner={battle.winner} />
        <p className="relative z-10 mx-auto mt-2 w-fit rounded-full bg-black/35 px-3 py-0.5 text-center text-xs font-bold text-white">Nước khắc Lửa · Lửa khắc Sét · Sét khắc Nước · Hệ khắc gây 1.4x, hệ bị khắc chỉ 0.7x</p>
        {skillFx ? <SkillFxLayer key={skillFx.id} fx={skillFx} target={skillTarget} actor={skillActor} icon={skillIcon} /> : null}
      </motion.div>

      <div className="mx-auto mt-2 max-w-xl nft-inner text-xs leading-relaxed ring-1 ring-amber-300/25">
        <div className="max-h-12 overflow-hidden">
          {battle.log.slice(-2).reverse().map((line, i) => <p key={i} className="truncate text-white/80">{line}</p>)}
        </div>
      </div>

      {/* Thanh kỹ năng ở dưới cùng — như ảnh mẫu. */}
      <motion.div className="nft-actionbar mt-2 rounded-3xl bg-slate-950/90 p-2 backdrop-blur">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <motion.div animate={isPlayerTurn ? { scale: [1, 1.06, 1] } : {}} transition={{ duration: 1.4, repeat: Infinity }}
              className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 p-0 ring-2 ring-amber-300 sm:h-14 sm:w-14">
              {player.art ? <img src={player.art} alt={player.name} className="h-full w-full object-cover object-top" /> : <span className="text-3xl">{player.emoji}</span>}
            </motion.div>
            <div className="leading-tight">
              <p className="flex items-center gap-1 text-sm font-black">{player.isLeader ? '👑 ' : ''}{player.name} · Cấp {player.grade}{player.evolved ? ' ✦' : ''}<button data-testid="battle-detail" title="Xem chi tiết tem đang đánh" onClick={() => onDetail(player)} className="ml-0.5 flex h-5 w-5 items-center justify-center nft-chip">ⓘ</button></p>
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
            <motion.button whileTap={{ scale: 0.96 }} data-testid="attack" disabled={!isPlayerTurn || !!battle.winner} onClick={() => onAct(false)} className="flex flex-1 items-center justify-center gap-2 nft-btn btn-danger px-4 py-3"><Swords className="h-4 w-4" />Đánh thường</motion.button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid="use-skill" disabled={!isPlayerTurn || !!battle.winner || player.energy < 3} onClick={() => onAct(true)} className={`flex flex-1 items-center justify-center gap-2 nft-btn btn-gold px-4 py-3 ${isPlayerTurn && player.energy >= 3 ? 'skill-ready' : ''}`}><Zap className="h-4 w-4" />{player.skillName}{player.energy < 3 ? ` (${player.energy}/3)` : ' · SẴN SÀNG!'}</motion.button>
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
          <button data-testid="rematch" onClick={onRematch} className="flex items-center gap-2 nft-btn btn-primary"><Trophy className="h-4 w-4" />Đánh lại</button>
          <button data-testid="back-to-map" onClick={onExit} className="nft-btn btn-ghost">Về bản đồ</button>
        </div>
      ) : null}
    </section>
  )
}
