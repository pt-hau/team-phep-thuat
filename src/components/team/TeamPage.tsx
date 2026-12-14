import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { ELEMENT_LABEL } from '../../data/stamps'
import type { GameState, Grade, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'

/** Trang ghép đội riêng: 5 ô đội hình + chọn tem từ kho. */
export function TeamPage({ state, g, defsMap, ownedGroups, onDetail }: {
  state: GameState; g: GameApi
  defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  onDetail: (key: string, grade: Grade) => void
}) {
  const team = state.team ?? []
  const teamSlotsOwned = team.filter(Boolean).length
  return (
    <section data-testid="page-team">
      <h2 className="wizard-title mb-1 text-xl font-black text-amber-200">👥 Ghép đội · 5 tem đánh tuần tự ({teamSlotsOwned}/5)</h2>
      <p className="mb-3 text-sm text-white/70">Thứ tự trong đội = thứ tự ra trận. {state.leader ? <>👑 Thủ lĩnh: <b className="text-amber-300">{defsMap[state.leader.key].name}</b> — tem cùng hệ {ELEMENT_LABEL[defsMap[state.leader.key].element]} được +10% Công/HP trong trận.</> : 'Chưa đặt thủ lĩnh — bấm 👑 dưới tem trong đội để chọn.'}</p>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {([0, 1, 2, 3, 4] as const).map((i) => {
          const s = team[i]
          const isLeader = !!s && !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade
          return (
            <div key={i} className="nft-panel nft-panel-amber p-2">
              <p className="text-center text-xs font-black text-white/60">Vị trí {i + 1}{isLeader ? ' · 👑 Thủ lĩnh' : ''}</p>
              {s ? (
                <>
                  <NftSlot rarity={defsMap[s.key].rarity}><StampCard def={defsMap[s.key]} grade={s.grade} count={1} compact enhanceLevel={state.enhance[collKey(s.key, s.grade)] ?? 0} evolved={!!state.evolved[collKey(s.key, s.grade)]} isLeader={isLeader} onClick={() => onDetail(s.key, s.grade)} /></NftSlot>
                  <button data-testid={`team-leader-${i}`} onClick={() => g.setLeader(isLeader ? null : { key: s.key, grade: s.grade })}
                    className={`compact-choice mt-1.5 w-full rounded-full py-1.5 text-xs font-bold ring-1 ${isLeader ? 'bg-amber-400 text-slate-900 ring-amber-300' : 'bg-white/10 ring-white/20'}`}>
                    {isLeader ? 'Đang là thủ lĩnh' : 'Đặt làm thủ lĩnh'}
                  </button>
                  <button data-testid={`team-remove-${i}`} onClick={() => g.setTeamSlot(i, null)}
                    className="mt-1.5 w-full nft-btn btn-ghost btn-sm">Gỡ khỏi đội</button>
                </>
              ) : (
                <div className="mt-1 flex h-28 items-center justify-center rounded-xl border-2 border-dashed border-white/20 text-center text-xs font-bold text-white/50">Ô trống<br />Chọn tem bên dưới</div>
              )}
            </div>
          )
        })}
      </div>
      <h3 className="mb-2 font-black">Chọn tem vào đội</h3>
      <div className="nft-grid">
        {ownedGroups.map((gr) => {
          const def = defsMap[gr.key]
          const used = team.filter((t) => t?.key === gr.key && t?.grade === gr.grade).length
          const inTeam = team.some((t) => t?.key === gr.key && t?.grade === gr.grade)
          const canAdd = !inTeam && teamSlotsOwned < 5 && gr.count - used > 0
          return (
            <div key={collKey(gr.key, gr.grade)} className="nft-inner nft-inner-sm">
              <NftSlot rarity={def.rarity}><StampCard def={def} grade={gr.grade} count={gr.count} compact enhanceLevel={state.enhance[collKey(gr.key, gr.grade)] ?? 0} evolved={!!state.evolved[collKey(gr.key, gr.grade)]} onClick={() => onDetail(gr.key, gr.grade)} /></NftSlot>
              <button data-testid={`team-add-${gr.key}-${gr.grade}`} disabled={!canAdd} onClick={() => {
                const empty = team.findIndex((t) => !t)
                if (empty >= 0) g.setTeamSlot(empty, { key: gr.key, grade: gr.grade })
              }}
                className="mt-1.5 w-full nft-btn btn-primary btn-sm disabled:opacity-40">
                {inTeam ? 'Đã trong đội' : teamSlotsOwned >= 5 ? 'Đội đã đủ 5 tem' : gr.count - used <= 0 ? 'Hết tem trống' : 'Thêm vào đội'}
              </button>
            </div>
          )
        })}
        {ownedGroups.length === 0 ? <p className="text-white/70">Chưa có tem nào — mở gói tem để nhận.</p> : null}
      </div>
    </section>
  )
}
