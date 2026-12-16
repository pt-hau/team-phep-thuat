import { BUILDINGS, BUILDING_MAX_LEVEL, ACHIEVEMENTS, WEEKLY_MISSIONS, buildingPending, buildingRate, buildingUpgradeCost } from '../../data/stamps'
import { achievementDone, todayKey, weekKey } from '../../game/engine'
import { playCoin } from '../../game/sound'
import type { GameState } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { SceneFx } from '../SceneFx'

/** Tab Quân trại: xây/nâng cấp công trình tích tài nguyên theo thời gian + rương ngày. */
export function CampSection({ state, g, nowTick }: { state: GameState; g: GameApi; nowTick: number }) {
  const chestClaimed = state.dailyChestDate === todayKey()
  return (
    <section className="nft-panel relative p-3">
      <div className="mb-1 flex items-end gap-2">
        <SceneFx variant="camp" size={128} className="-mb-2" />
        <h2 className="pb-2 text-lg font-black">Quân trại</h2>
      </div>
      <p className="mb-3 text-sm text-white/70">Công trình tích tài nguyên theo thời gian, kể cả khi tắt game (tối đa 8 giờ, tem NL tối đa 3).</p>

      <div className="mb-4 rounded-2xl bg-amber-400/15 p-3 ring-1 ring-amber-300/40">
        <p className="font-black">🎁 Rương hằng ngày</p>
        <p className="text-xs text-white/70">Mỗi ngày 1 rương: 100–300 xu, 1–3 ngọc, 1 tem Nguyên liệu.</p>
        <button data-testid="daily-chest" disabled={chestClaimed} onClick={() => { g.claimDailyChest(); playCoin() }}
          className="mt-2 nft-btn btn-gold disabled:opacity-40">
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
                  className="nft-btn btn-sky btn-sm disabled:opacity-40">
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
                  className="nft-btn btn-gold btn-sm disabled:opacity-40">
                  {claimed ? 'Đã nhận' : done ? 'Nhận thưởng' : 'Chưa đạt'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {BUILDINGS.map((def) => {
          const b = state.camp[def.key]
          const pending = buildingPending(def.key, b.level, b.lastCollected, nowTick)
          const rate = buildingRate(def.key, b.level)
          const upCost = b.level > 0 && b.level < BUILDING_MAX_LEVEL ? buildingUpgradeCost(b.level + 1) : null
          const unit = def.produces === 'coins' ? 'xu' : def.produces === 'gems' ? 'ngọc' : 'tem NL'
          return (
            <div key={def.key} className="nft-inner">
              <p className="text-4xl">{def.emoji}</p>
              <p className="mt-1 font-black">{def.name} {b.level > 0 ? `· Cấp ${b.level}/${BUILDING_MAX_LEVEL}` : '· Chưa xây'}</p>
              <p className="text-xs text-white/60">{def.desc}</p>
              {b.level > 0 ? (
                <>
                  <p className="mt-2 text-sm font-bold text-emerald-300">Đang chờ: {Math.floor(pending)} {unit} · +{rate.toFixed(1)} {unit}/giờ</p>
                  <div className="mt-2 flex gap-1.5">
                    <button data-testid={`collect-${def.key}`} disabled={pending < 1} onClick={() => { g.collectBuilding(def.key); playCoin() }}
                      className="flex-1 nft-btn btn-jade btn-sm disabled:opacity-40">Thu hoạch</button>
                    {upCost ? (
                      <button data-testid={`upgrade-${def.key}`} disabled={state.coins < upCost.coins || state.gems < upCost.gems} onClick={() => g.upgradeBuilding(def.key)}
                        className="flex-1 nft-btn btn-primary btn-sm disabled:opacity-40">
                        Nâng cấp · {upCost.coins} xu{upCost.gems ? ` + ${upCost.gems} ngọc` : ''}
                      </button>
                    ) : <span className="flex-1 nft-btn btn-ghost btn-sm w-full">Tối đa</span>}
                  </div>
                </>
              ) : (
                <button data-testid={`build-${def.key}`} disabled={state.coins < def.buildCoins || state.gems < def.buildGems} onClick={() => g.buildBuilding(def.key)}
                  className="mt-2 w-full nft-btn btn-gold btn-sm disabled:opacity-40">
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
