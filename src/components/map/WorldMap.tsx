import { HONOUR_TO_UNLOCK_STAGE8, STAMP_MAP, STAGES, chapterOf } from '../../data/stamps'

/** Bản đồ như ảnh mẫu: đảo xanh, núi lửa bên phải, đường mòn chấm nối các nút màn. */
export function WorldMap({ chapter, teamReady, unlockedStage, clearedStage, eventClearedToday, honour, onSelect }: {
  chapter: number; teamReady: boolean; unlockedStage: number; clearedStage: number; eventClearedToday: boolean; honour: number; onSelect: (id: number) => void
}) {
  return (
    <div className="world-map relative aspect-[16/10] w-full overflow-hidden rounded-3xl ring-2 ring-white/25 sm:aspect-[16/8]">
      <span className="cloud-drift pointer-events-none absolute left-[10%] top-[4%] z-10 text-4xl" aria-hidden>☁️</span>
      <span className="cloud-drift pointer-events-none absolute left-[52%] top-[2%] z-10 text-3xl" style={{ animationDelay: '1.5s' }} aria-hidden>☁️</span>
      <span className="twinkle pointer-events-none absolute left-[30%] top-[10%] z-10 text-lg" aria-hidden>✨</span>
      <span className="floaty pointer-events-none absolute right-[28%] top-[12%] z-10 text-xl" aria-hidden>🦅</span>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d="M18,72 C28,60 30,52 38,52 C48,52 50,68 58,62 C66,56 68,44 74,38 C80,32 82,48 86,58" fill="none" stroke="#fff7cc" strokeWidth="1.4" strokeDasharray="2.2 2" strokeLinecap="round" opacity="0.85" />
      </svg>
      <span className="floaty absolute left-[6%] top-[8%] text-4xl drop-shadow-lg" aria-hidden>🏰</span>
      <span className="absolute left-[24%] top-[18%] text-2xl" aria-hidden>🌲</span>
      <span className="absolute left-[30%] top-[30%] text-2xl" aria-hidden>🌲</span>
      <span className="absolute left-[12%] top-[42%] text-2xl" aria-hidden>🌲</span>
      <span className="absolute left-[48%] top-[20%] text-2xl" aria-hidden>🏯</span>
      <span className="absolute right-[6%] top-[18%] text-5xl drop-shadow-lg" aria-hidden>🌋</span>
      <span className="absolute bottom-[6%] left-[42%] text-2xl" aria-hidden>🌊</span>
      <span className="absolute bottom-[10%] right-[22%] text-xl" aria-hidden>💎</span>
      <span className="absolute left-[4%] top-[62%] rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-bold">Rừng Sương</span>
      <span className="absolute right-[4%] top-[52%] rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-bold">Núi Lửa</span>

      {STAGES.filter((stage) => stage.event === 'siege' || chapterOf(stage.id) === chapter).map((stage) => {
        const isEvent = stage.event === 'siege'
        const honourLocked = stage.id === 8 && honour < HONOUR_TO_UNLOCK_STAGE8 && clearedStage < 8
        const locked = isEvent ? clearedStage < 7 : honourLocked || stage.id > unlockedStage
        const cleared = isEvent ? eventClearedToday : stage.id <= clearedStage
        const isCurrent = !isEvent && stage.id === unlockedStage && !cleared
        const enemy = STAMP_MAP[stage.team[0].key]
        // v34: nút PHẢI nằm đúng tọa độ bản đồ. Trước đây nhãn tên (con block)
        // làm khung nút rộng bằng nhãn rồi nút dồn về mép trái khung → nút
        // lệch trái 22–45px khỏi vị trí thật, nhãn tràn mép phải bị cắt
        // (đo: màn 5 nút ở 73% thay vì 86%, nhãn tới 105%; màn 8: 79%/111%).
        // Giờ nhãn là absolute (không ảnh hưởng khung nút), nút 44px căn
        // đúng tọa độ; nhãn căn giữa dưới nút, riêng nút gần mép thì dồn
        // nhãn vào trong (trái: left-0, phải: right-0) để không bị cắt.
        const labelAlign = stage.map.x < 20 ? 'left-0' : stage.map.x > 78 ? 'right-0' : 'left-1/2 -translate-x-1/2'
        return (
          <div key={stage.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${stage.map.x}%`, top: `${stage.map.y}%` }}>
            <button data-testid={`map-stage-${stage.id}`} disabled={locked || !teamReady || (isEvent && eventClearedToday)} onClick={() => onSelect(stage.id)}
              className={`map-node-button flex h-11 w-11 items-center justify-center rounded-full text-lg font-black shadow-lg ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${isEvent ? 'bg-amber-400 text-slate-900 ring-yellow-200' : cleared ? 'bg-amber-300 text-slate-900 ring-amber-100' : isCurrent ? 'map-node-current bg-white text-slate-900 ring-yellow-300' : 'bg-slate-700 text-white ring-slate-500'}`}
              aria-label={stage.name}>
              {isEvent && !locked ? '🎁' : cleared ? '✓' : locked ? '🔒' : stage.id}
            </button>
            <span className={`absolute top-full mt-1 whitespace-nowrap rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold ${labelAlign}`}>{isEvent ? '🎁 Chinh Phạt Siêu Siêu Hiếm' : `${stage.icon} ${enemy.name}`}</span>
          </div>
        )
      })}
      <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold">🗺️ Bấm nút màn để đấu 5v5 · Thắng để mở màn tiếp</span>
    </div>
  )
}
