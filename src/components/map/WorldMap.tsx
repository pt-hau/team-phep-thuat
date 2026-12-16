import { HONOUR_TO_UNLOCK_STAGE8, STAMP_MAP, STAGES, chapterOf } from '../../data/stamps'
import { PAGE_BG } from '../shared'
import { SceneFx } from '../SceneFx'

/**
 * v85 — bản đồ đảo phép đồng bộ theme phù thủy tím-vàng (bỏ đảo xanh lá
 * + emoji lâu đài/núi lửa phong cách cũ): nền cảnh đấu trường phủ tím,
 * đường đi phát sáng, nút màn rõ trạng thái, cổng chiến trường pixelfx
 * tại màn hiện tại (hoặc boss của chương). Logic mở màn giữ nguyên.
 */
export function WorldMap({ chapter, teamReady, unlockedStage, clearedStage, eventClearedToday, honour, onSelect }: {
  chapter: number; teamReady: boolean; unlockedStage: number; clearedStage: number; eventClearedToday: boolean; honour: number; onSelect: (id: number) => void
}) {
  const stages = STAGES.filter((stage) => stage.event === 'siege' || chapterOf(stage.id) === chapter)
  const current = stages.find((s) => !s.event && s.id === unlockedStage && s.id > clearedStage)
  const portalStage = current ?? stages.find((s) => s.boss && !s.event) ?? stages[stages.length - 1]
  return (
    <div className="world-map relative aspect-[4/3] w-full overflow-hidden rounded-3xl ring-2 ring-amber-300/40 sm:aspect-[16/8]">
      {PAGE_BG.arena ? (
        <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${PAGE_BG.arena})` }} aria-hidden />
      ) : null}
      <span className="absolute inset-0 bg-gradient-to-b from-[#1b0b38]/55 via-[#2a1060]/35 to-[#120826]/75" aria-hidden />
      {/* Đường đi phát sáng nối các nút màn */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d="M18,72 C28,60 30,52 38,52 C48,52 50,68 58,62 C66,56 68,44 74,38 C80,32 82,48 86,58" fill="none" stroke="#a855f7" strokeWidth="2.6" strokeDasharray="2.2 2" strokeLinecap="round" opacity="0.45" />
        <path d="M18,72 C28,60 30,52 38,52 C48,52 50,68 58,62 C66,56 68,44 74,38 C80,32 82,48 86,58" fill="none" stroke="#fde68a" strokeWidth="1.1" strokeDasharray="2.2 2" strokeLinecap="round" opacity="0.95" />
      </svg>
      {/* Cổng chiến trường tại màn hiện tại/boss — to rõ, đệm trong suốt
          của SceneFx (v84) nên không bị cắt ở cạnh. */}
      {portalStage ? (
        <div className="pointer-events-none absolute z-[1] w-[150px] max-w-[42vw] -translate-x-1/2 -translate-y-[68%]" style={{ left: `${portalStage.map.x}%`, top: `${portalStage.map.y}%` }} aria-hidden>
          <SceneFx variant="map" size={150} />
        </div>
      ) : null}

      {/* v86: màn đặc biệt (boss) có hiệu ứng riêng nổi bật, màn thường gọn */}
      {stages.filter((st) => st.boss && !st.event && st.id !== portalStage?.id).map((st) => (
        <div key={`bossfx-${st.id}`} className="pointer-events-none absolute z-[1] w-[104px] max-w-[30vw] -translate-x-1/2 -translate-y-[68%]" style={{ left: `${st.map.x}%`, top: `${st.map.y}%` }} aria-hidden>
          <SceneFx variant="arena" size={104} />
        </div>
      ))}

      {stages.map((stage) => {
        const isEvent = stage.event === 'siege'
        const honourLocked = stage.id === 8 && honour < HONOUR_TO_UNLOCK_STAGE8 && clearedStage < 8
        const locked = isEvent ? clearedStage < 7 : honourLocked || stage.id > unlockedStage
        const cleared = isEvent ? eventClearedToday : stage.id <= clearedStage
        const isCurrent = !isEvent && stage.id === unlockedStage && !cleared
        const enemy = STAMP_MAP[stage.team[0].key]
        // v34: nhãn absolute để nút nằm đúng tọa độ, nút gần mép dồn nhãn vào trong.
        const labelAlign = stage.map.x < 20 ? 'left-0' : stage.map.x > 78 ? 'right-0' : 'left-1/2 -translate-x-1/2'
        return (
          <div key={stage.id} className="absolute z-10 -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${stage.map.x}%`, top: `${stage.map.y}%` }}>
            <button data-testid={`map-stage-${stage.id}`} disabled={locked || !teamReady || (isEvent && eventClearedToday)} onClick={() => onSelect(stage.id)}
              className={`map-node-button relative flex items-center justify-center rounded-full font-black shadow-lg ring-4 transition disabled:cursor-not-allowed ${stage.boss ? 'h-14 w-14 text-xl' : 'h-11 w-11 text-lg'} ${
                isEvent ? 'animate-pulse bg-amber-400 text-slate-900 ring-yellow-200'
                : cleared ? 'bg-amber-300 text-slate-900 ring-amber-100/80'
                : isCurrent ? 'map-node-current bg-violet-500 text-white ring-amber-300'
                : locked ? `bg-slate-800/85 text-slate-400 ${stage.boss ? 'ring-rose-400/80' : 'ring-slate-600/70'}`
                : 'bg-violet-700 text-white ring-violet-300/70'}`}
              aria-label={stage.name}>
              {isEvent && !locked ? '🎁' : cleared ? '✓' : locked ? '🔒' : stage.id}
              {stage.boss && !isEvent ? <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-base drop-shadow" aria-hidden>👑</span> : null}
            </button>
            <span className={`absolute top-full mt-1 whitespace-nowrap rounded-full bg-[#160a30]/80 px-2 py-0.5 text-[11px] font-bold text-amber-100 ring-1 ring-amber-300/25 ${labelAlign}`}>{isEvent ? '🎁 Chinh Phạt' : enemy.name}</span>
          </div>
        )
      })}
      <span className="absolute bottom-2 left-2 z-10 rounded-full bg-[#160a30]/75 px-2.5 py-1 text-[11px] font-bold text-amber-100 ring-1 ring-amber-300/25">Bấm nút màn để đấu 5v5 · Thắng để mở màn tiếp</span>
    </div>
  )
}
