import { ENHANCE_BOTTLE_POINTS, FOREST_DAILY_LIMIT, FOREST_FLOORS, MATERIAL_STAMP_MAP, forestRunsLeft } from '../../data/stamps'
import { todayKey } from '../../game/engine'
import type { GameState, StampDef } from '../../game/types'
import { fmt } from '../shared'
import { MaterialIcon } from '../ElementIcon'
import { StampArtImg } from '../StampArt'
import { Coins, FlaskConical, Lock, Swords, TreePine } from 'lucide-react'

/**
 * Rừng huyền bí (v102, đợt 3): khu cày nguyên liệu riêng — 5 tầng độ khó
 * tăng dần mở theo màn đã qua, giới hạn lượt vào mỗi ngày. Thắng nhận
 * Ngọc nguyên liệu + bình cường hóa + xu. Đội hình dùng đội đang chọn,
 * trận dùng engine tuần tự hiện tại (App.startForestBattle).
 */
export function ForestPage({ state, defsMap, teamReady, onStart }: {
  state: GameState
  defsMap: Record<string, StampDef>
  teamReady: boolean
  onStart: (floorId: number) => void
}) {
  const runsLeft = forestRunsLeft(state.forestDate, state.forestUsed ?? 0, todayKey())
  return (
    <section data-testid="page-forest" className="nft-panel p-3">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-300/35"><TreePine size={19} /></span>
        <h2 className="wizard-title text-lg font-black text-amber-200">Rừng Huyền Bí</h2>
        <span data-testid="forest-runs" className="ml-auto rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-black text-emerald-200 ring-1 ring-emerald-300/40">
          Lượt vào hôm nay: {runsLeft}/{FOREST_DAILY_LIMIT}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-black text-white/85 ring-1 ring-white/20">
          <FlaskConical size={13} className="text-emerald-300" /> Bình cường hóa: x{state.enhanceBottles ?? 0}
        </span>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-white/70">
        Săn Ngọc nguyên liệu và bình cường hóa (+{ENHANCE_BOTTLE_POINTS} điểm ép tem mỗi bình) cho cường hóa ăn tem và tiến hóa lên bậc.
        Dùng đội đang chọn; thua chỉ mất lượt vào rừng.
      </p>
      {!teamReady ? <p className="mb-3 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200">Đội đang chọn chưa có tem — vào Ghép đội xếp đội trước khi vào rừng.</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {FOREST_FLOORS.map((floor) => {
          const unlocked = state.clearedStage >= floor.unlockStage
          const cleared = (state.forestCleared ?? 0) >= floor.id
          const canEnter = unlocked && runsLeft > 0 && teamReady
          return (
            <article key={floor.id} data-testid={`forest-floor-${floor.id}`}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-b from-emerald-950/80 via-[#14092e]/90 to-[#0b0618] p-3 ring-1 ${cleared ? 'ring-emerald-300/60' : 'ring-white/15'} ${unlocked ? '' : 'opacity-70'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-black text-emerald-100">{floor.name}</h3>
                  <p className="mt-0.5 text-xs text-white/65">{floor.desc}</p>
                </div>
                {cleared ? <span className="shrink-0 rounded bg-emerald-400 px-1.5 py-0.5 text-[11px] font-black text-emerald-950">Đã qua</span> : null}
              </div>
              <div className="mt-2.5 flex gap-1.5" aria-label="Đội quái rừng">
                {floor.team.map((s, i) => {
                  const def = defsMap[s.key]
                  return (
                    <span key={i} title={def ? `${def.name} · bậc sao ${s.grade}` : s.key}
                      className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br ring-1 ring-white/25 ${def?.gradient ?? ''}`}>
                      {def?.art ? <StampArtImg src={def.art} fallback={def.artFallback} alt={def.name} loading="lazy" className="h-full w-full object-cover object-top" />
                        : <span className="flex h-full items-center justify-center text-xl">{def?.emoji ?? '?'}</span>}
                      <span className="absolute bottom-0 right-0.5 text-[9px] font-black text-yellow-200" style={{ textShadow: '0 1px 3px rgba(0,0,0,.8)' }}>{'★'.repeat(s.grade)}</span>
                    </span>
                  )
                })}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-white/85">
                <span className="inline-flex items-center gap-1"><Coins size={13} className="text-amber-300" />{fmt(floor.rewardCoins)} xu</span>
                {Object.entries(floor.rewardMaterials).map(([mat, n]) => (
                  <span key={mat} className="inline-flex items-center gap-1">
                    <MaterialIcon element={MATERIAL_STAMP_MAP[mat].materialElement} size={18} className="mx-0" />
                    x{n} {MATERIAL_STAMP_MAP[mat].name}
                  </span>
                ))}
                <span className="inline-flex items-center gap-1"><FlaskConical size={13} className="text-emerald-300" />x{floor.rewardBottles} bình</span>
              </div>
              <button data-testid={`forest-enter-${floor.id}`} disabled={!canEnter} onClick={() => onStart(floor.id)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 nft-btn btn-jade disabled:opacity-40">
                {unlocked ? <><Swords size={15} />{runsLeft > 0 ? 'Vào rừng' : 'Hết lượt hôm nay'}</> : <><Lock size={15} />Qua màn {floor.unlockStage} để mở</>}
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
