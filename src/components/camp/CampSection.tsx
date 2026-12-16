import { useState } from 'react'
import { CalendarCheck, Castle, Gift, Trophy } from 'lucide-react'
import { BUILDINGS, BUILDING_MAX_LEVEL, ACHIEVEMENTS, WEEKLY_MISSIONS, buildingPending, buildingRate, buildingUpgradeCost } from '../../data/stamps'
import { achievementDone, todayKey, weekKey } from '../../game/engine'
import { playCoin } from '../../game/sound'
import type { GameState } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { SceneFx } from '../SceneFx'
import { PAGE_BG } from '../shared'

/** Tab Quân trại: xây/nâng cấp công trình tích tài nguyên theo thời gian + rương ngày. */
export function CampSection({ state, g, nowTick }: { state: GameState; g: GameApi; nowTick: number }) {
  const chestClaimed = state.dailyChestDate === todayKey()
  // v87: quân trại chia 3 tab gọn kiểu đấu trường, mặc định Công trình.
  const [tab, setTab] = useState<'buildings' | 'missions' | 'achievements'>('buildings')
  const tabs = [
    { id: 'buildings' as const, icon: Castle, label: 'Công trình' },
    { id: 'missions' as const, icon: CalendarCheck, label: 'Nhiệm vụ' },
    { id: 'achievements' as const, icon: Trophy, label: 'Thành tích' },
  ]
  return (
    <section className="nft-panel relative p-3">
      <div className="mb-1 flex items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><Castle size={19} /></span>
        <h2 className="wizard-title text-lg font-black text-amber-200">Quân trại</h2>
      </div>
      <p className="mb-3 mt-1 text-sm text-white/70">Công trình tích tài nguyên theo thời gian, kể cả khi tắt game (tối đa 8 giờ, tem NL tối đa 3).</p>

      <div data-testid="camp-tabs" className="mb-3 flex gap-1.5 rounded-2xl bg-[#160a30]/70 p-1.5 ring-1 ring-amber-300/25">
        {tabs.map((t) => (
          <button key={t.id} data-testid={`camp-tab-${t.id}`} onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-black transition sm:text-sm ${tab === t.id ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-900 shadow' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
            <t.icon size={16} />{t.label}
          </button>
        ))}
      </div>

      {tab === 'buildings' ? (
      <div data-testid="camp-buildings" className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {BUILDINGS.map((def) => {
          const b = state.camp[def.key]
          const pending = buildingPending(def.key, b.level, b.lastCollected, nowTick)
          const rate = buildingRate(def.key, b.level)
          const upCost = b.level > 0 && b.level < BUILDING_MAX_LEVEL ? buildingUpgradeCost(b.level + 1) : null
          const unit = def.produces === 'coins' ? 'xu' : def.produces === 'gems' ? 'ngọc' : 'tem NL'
          const bg = def.key === 'tower' ? PAGE_BG.arena : def.key === 'mine' ? PAGE_BG.upgrade : PAGE_BG.camp
          return (
            // v89: thẻ công trình nền cảnh như 3 thẻ sảnh, hiệu ứng to
            // hơn và nằm gọn trong card (overflow-hidden bo góc card).
            <div key={def.key} data-testid={`building-card-${def.key}`} className="relative overflow-hidden rounded-2xl ring-1 ring-amber-300/40 [container-type:inline-size]">
              <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: bg ? `url(${bg})` : undefined }} aria-hidden />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" aria-hidden />
              <div className="relative flex h-full flex-col p-3">
              {/* v90: hiệu ứng co giãn theo bề rộng thẻ như thẻ sảnh. */}
              <div className="flex h-[42cqw] max-h-[150px] min-h-[104px] items-center justify-center overflow-hidden" aria-hidden>
                <SceneFx variant={def.key === 'tower' ? 'building-tower' : def.key === 'mine' ? 'building-mine' : 'building-camp'} size={158} bleed={0.06} fluidWidth="clamp(96px, 44cqw, 158px)" />
              </div>
              <p className="relative z-10 mt-1 w-fit rounded-lg bg-[#160a30]/55 px-2 py-0.5 font-black">{def.name} {b.level > 0 ? `· Cấp ${b.level}/${BUILDING_MAX_LEVEL}` : '· Chưa xây'}</p>
              <p className="relative z-10 mt-1 w-fit rounded-lg bg-[#160a30]/45 px-2 py-0.5 text-xs text-white/80">{def.desc}</p>
              {b.level > 0 ? (
                <>
                  <p className="relative z-10 mt-2 w-fit rounded-lg bg-[#160a30]/55 px-2 py-0.5 text-sm font-bold text-emerald-300">Đang chờ: {Math.floor(pending)} {unit} · +{rate.toFixed(1)} {unit}/giờ</p>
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
            </div>
          )
        })}
      </div>

      ) : null}

      {tab === 'missions' ? (
      <>
      <div className="mb-4 rounded-2xl bg-amber-400/15 p-3 ring-1 ring-amber-300/40">
        <p className="flex items-center gap-1.5 font-black"><Gift size={17} className="text-amber-300" />Rương hằng ngày</p>
        <p className="text-xs text-white/70">Mỗi ngày 1 rương: 100–300 xu, 1–3 ngọc, 1 tem Nguyên liệu.</p>
        <button data-testid="daily-chest" disabled={chestClaimed} onClick={() => { g.claimDailyChest(); playCoin() }}
          className="mt-2 nft-btn btn-gold disabled:opacity-40">
          {chestClaimed ? 'Đã nhận rương hôm nay · Mai quay lại!' : 'Mở rương ngày'}
        </button>
      </div>

      <div data-testid="weekly-missions" className="mb-4 rounded-2xl bg-sky-400/15 p-3 ring-1 ring-sky-300/40">
        <p className="flex items-center gap-1.5 font-black"><CalendarCheck size={17} className="text-amber-300" />Nhiệm vụ tuần <span className="text-xs font-bold text-white/60">(reset thứ Hai · tuần {weekKey()})</span></p>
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

      </>
      ) : null}

      {tab === 'achievements' ? (
      <div data-testid="achievements" className="mb-4 rounded-2xl bg-amber-400/10 p-3 ring-1 ring-amber-300/30">
        <p className="flex items-center gap-1.5 font-black"><Trophy size={17} className="text-amber-300" />Thành tích <span className="text-xs font-bold text-white/60">(mỗi thành tích nhận 1 lần)</span></p>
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
      ) : null}
    </section>
  )
}
