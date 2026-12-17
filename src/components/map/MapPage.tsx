import { WorldMap } from './WorldMap'
import { HONOUR_TO_UNLOCK_STAGE8, CHAPTERS, STAMP_MAP, STAGES, chapterOf, sweepCoins, sweepsLeftToday } from '../../data/stamps'
import { todayKey } from '../../game/engine'
import { playClick, playCoin } from '../../game/sound'
import type { GameState, TeamSlot } from '../../game/types'
import { Play, Map as MapIcon, Zap } from 'lucide-react'
import { ElementIcon } from '../ElementIcon'

export function MapPage({ state, teamSlotsOwned, mapChapter, onChapterChange, eventClearedToday, onSelect, onSweep }: {
  state: GameState; teamSlotsOwned: (TeamSlot | null)[]
  mapChapter: number; onChapterChange: (c: number) => void; eventClearedToday: boolean
  onSelect: (id: number) => void
  /** Quét nhanh màn đã qua (v40): nhận ngay 30% xu, trừ lượt quét/ngày. */
  onSweep: (stageId: number, times: number) => void
}) {
  const sweepsLeft = sweepsLeftToday(state.sweepDate, state.sweepUsed, todayKey())
  return (
    <section className="nft-panel relative p-3">
      <div className="mb-2 flex flex-wrap items-end gap-2">
        <h2 className="wizard-title flex items-center gap-2 text-lg font-black text-amber-200"><MapIcon className="h-5 w-5" />Bản đồ chiến đấu · 5 đấu 5 tuần tự</h2>
        <span className="nft-chip">Đội bạn: {teamSlotsOwned.length}/5 tem</span>
        <span data-testid="sweeps-left" className="nft-chip flex items-center gap-1" title="Quét nhanh màn đã qua: nhận ngay 30% xu, không cần đánh">
          <Zap className="h-3.5 w-3.5 text-amber-300" />Quét nhanh: còn {sweepsLeft} lượt hôm nay
        </span>
      </div>
      <p className="mb-3 text-sm text-white/70">Bấm nút màn để vào trận 5v5 · thắng để mở màn tiếp · màn đã qua quét nhanh nhận ngay 30% xu · Nước khắc Lửa, Lửa khắc Sét, Sét khắc Nước.</p>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {CHAPTERS.map((c) => (
          <button key={c.id} data-testid={`map-chapter-${c.id}`} onClick={() => { playClick(); onChapterChange(c.id) }}
            className={`compact-choice rounded-full px-3 py-1.5 text-xs font-black ring-1 ${mapChapter === c.id ? 'bg-violet-500 text-white ring-violet-300' : 'bg-white/10 text-white/80 ring-white/20 hover:bg-white/20'}`}>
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
        onSelect={onSelect}
      />

      {/* v34: grid-cols-1 (minmax(0,1fr)) — lưới không cột gốc dùng track
          implicit `auto` sẽ phình theo max-content của thẻ (hàng 5 địch
          ~510px) làm cả trang tràn ngang mobile; min-w-0 cho thẻ khỏi
          vượt track. */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {STAGES.filter((stage) => stage.event || chapterOf(stage.id) === mapChapter).map((stage) => {
          const isEvent = stage.event === 'siege'
          const honourLocked = stage.id === 8 && state.honour < HONOUR_TO_UNLOCK_STAGE8 && state.clearedStage < 8
          // v38: sự kiện khóa tới khi qua màn 7; màn đã qua cày lại chỉ 30% xu.
          const eventLocked = isEvent && state.clearedStage < 7
          const locked = isEvent ? eventLocked : honourLocked || stage.id > state.unlockedStage
          const cleared = isEvent ? eventClearedToday : stage.id <= state.clearedStage
          const replay = !isEvent && stage.id <= state.clearedStage
          return (
            <div key={stage.id} className={`nft-inner min-w-0 ring-1 ${isEvent ? 'ring-amber-300/60' : 'ring-white/10'}`}>
              <p className="font-black">{stage.icon} {stage.name} {cleared ? '✅' : locked ? '🔒' : ''}</p>
              {isEvent ? <p className="mt-1 text-xs font-bold text-amber-300">Sự kiện 1 lần/ngày · Thắng nhận 1 tem Triết Trùm Server + 4 tem Nguyên liệu{eventLocked ? ' · 🔒 Qua màn 7 để mở' : eventClearedToday ? ' · Đã nhận hôm nay, mai quay lại!' : ''}</p> : null}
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
              <p className="mb-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-white/70">{stage.boss ? 'BOSS x1.3 · ' : ''}{replay
                ? `Cày lại: ${Math.floor(stage.rewardCoins * 0.3)} xu (30%)`
                : <>Thưởng: {stage.rewardCoins} xu + {stage.rewardGems} ngọc{stage.materialReward ? Object.entries(stage.materialReward).map(([mk, mv]) => (
                    <span key={mk} className="inline-flex items-center gap-0.5">+ <ElementIcon element={mk as 'water' | 'fire' | 'lightning' | 'chaos'} size={15} />{mv}</span>
                  )) : null}</>}</p>
              <button data-testid={`stage-list-${stage.id}`} disabled={locked || teamSlotsOwned.length === 0 || (isEvent && eventClearedToday)}
                onClick={() => onSelect(stage.id)}
                className="flex w-full items-center justify-center gap-2 nft-btn btn-danger disabled:opacity-40">
                <Play className="h-4 w-4" />{honourLocked ? 'Cần danh vọng' : eventLocked ? 'Qua màn 7 để mở' : locked ? 'Chưa mở' : isEvent && eventClearedToday ? 'Đã nhận hôm nay' : 'Vào trận 5v5'}
              </button>
              {replay ? (
                <div className="mt-1.5 flex gap-1.5">
                  <button data-testid={`sweep-1-${stage.id}`} disabled={sweepsLeft <= 0}
                    onClick={() => { onSweep(stage.id, 1); playCoin() }}
                    className="flex flex-1 items-center justify-center gap-1 nft-btn btn-gold btn-sm disabled:opacity-40">
                    <Zap className="h-3.5 w-3.5" />Quét x1 · {sweepCoins(stage)} xu
                  </button>
                  <button data-testid={`sweep-5-${stage.id}`} disabled={sweepsLeft <= 0}
                    onClick={() => { onSweep(stage.id, 5); playCoin() }}
                    className="flex flex-1 items-center justify-center gap-1 nft-btn btn-gold btn-sm disabled:opacity-40">
                    <Zap className="h-3.5 w-3.5" />Quét x5 · {sweepCoins(stage) * Math.min(5, sweepsLeft)} xu
                  </button>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>

  )
}
