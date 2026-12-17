import { useState } from 'react'
import { StampCard } from '../StampCard'
import { Swords } from 'lucide-react'
import { NftSlot } from '../NftSlot'
import { ELEMENT_LABEL, EQUIP_RARITY_COLOR, EQUIP_SLOT_ICON, LEADER_SKILLS, equipBonusFor, equipName } from '../../data/stamps'
import type { GameState, Grade, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'

/** Trang ghép đội: 3 đội lưu sẵn (v41) chuyển đổi/đặt tên, 5 ô đội hình + chọn tem từ kho. */
export function TeamPage({ state, g, defsMap, ownedGroups, onDetail }: {
  state: GameState; g: GameApi
  defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  onDetail: (key: string, grade: Grade) => void
}) {
  const team = state.team ?? []
  const teamSlotsOwned = team.filter(Boolean).length
  const [nameDraft, setNameDraft] = useState<string | null>(null)
  const leaderDef = state.leader ? defsMap[state.leader.key] : null
  const leaderSkill = leaderDef ? LEADER_SKILLS[leaderDef.element] : null
  return (
    <section data-testid="page-team">
      <div className="mb-1 flex items-center gap-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><Swords size={19} /></span><h2 className="wizard-title text-xl font-black text-amber-200">Ghép đội · 5 tem đánh tuần tự ({teamSlotsOwned}/5)</h2></div>
      {/* v41: 3 đội lưu sẵn — đội đang chọn dùng khi vào màn/đấu trường/live. */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {[0, 1, 2].map((i) => {
          const active = state.activeTeam === i
          const count = (state.teams[i] ?? []).filter(Boolean).length
          return (
            <button key={i} data-testid={`team-tab-${i}`} onClick={() => { g.switchTeam(i); setNameDraft(null) }}
              className={`nft-btn ${active ? 'btn-primary' : 'btn-ghost'} btn-sm`}>
              {active ? '▶ ' : ''}{state.teamNames[i]} ({count}/5){active ? ' · đang dùng' : ''}
            </button>
          )
        })}
        <span className="flex items-center gap-1.5">
          <input data-testid="team-name-input" value={nameDraft ?? state.teamNames[state.activeTeam]}
            onChange={(e) => setNameDraft(e.target.value.slice(0, 16))}
            placeholder="Tên đội" maxLength={16}
            className="w-32 rounded-full bg-black/40 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25 outline-none focus:ring-amber-300" />
          <button data-testid="team-rename" onClick={() => { g.renameTeam(state.activeTeam, nameDraft ?? state.teamNames[state.activeTeam]); setNameDraft(null) }}
            className="nft-btn btn-ghost btn-sm">Đổi tên</button>
        </span>
      </div>
      <p className="mb-3 text-sm text-white/70">Đội đang chọn (<b className="text-amber-300">{state.teamNames[state.activeTeam]}</b>) sẽ ra trận ở màn chơi, đấu trường và đấu trực tiếp. Thứ tự trong đội = thứ tự ra trận. {leaderDef && leaderSkill ? <>👑 Thủ lĩnh: <b className="text-amber-300">{leaderDef.name}</b> — tem cùng hệ {ELEMENT_LABEL[leaderDef.element]} được +10% Công/HP; kỹ năng thủ lĩnh <b className="text-violet-300">{leaderSkill.icon} {leaderSkill.name}</b>: {leaderSkill.desc} (1 lần/trận, không tốn lượt).</> : 'Chưa đặt thủ lĩnh — bấm 👑 dưới tem trong đội để chọn (kỹ năng thủ lĩnh sẽ theo tem đầu đội).'}</p>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {([0, 1, 2, 3, 4] as const).map((i) => {
          const s = team[i]
          const isLeader = !!s && !!state.leader && state.leader.key === s.key && state.leader.grade === s.grade
          const pair = s ? state.equipped[s.key] : undefined
          const bonus = s ? equipBonusFor(pair, state.equipment) : null
          return (
            <div key={i} className="nft-panel nft-panel-amber p-2">
              <p className="text-center text-xs font-black text-white/60">Vị trí {i + 1}{isLeader ? ' · 👑 Thủ lĩnh' : ''}</p>
              {s ? (
                <>
                  <NftSlot rarity={defsMap[s.key].rarity}><StampCard def={defsMap[s.key]} grade={s.grade} count={1} compact enhanceLevel={state.enhance[collKey(s.key, s.grade)] ?? 0} evolved={!!state.evolved[collKey(s.key, s.grade)]} isLeader={isLeader} onClick={() => onDetail(s.key, s.grade)} /></NftSlot>
                  {/* v41: trang bị đang gắn của tem trong đội. */}
                  <p data-testid={`team-equip-${i}`} className="mt-1.5 text-center text-[11px] font-bold leading-snug text-white/75">
                    {(['weapon', 'armor'] as const).map((slot) => {
                      const item = pair?.[slot] ? state.equipment.find((x) => x.id === pair[slot]) : undefined
                      return (
                        <span key={slot} className="mx-0.5 inline-block rounded-full bg-black/40 px-1.5 py-0.5 ring-1 ring-white/15"
                          style={item ? { color: EQUIP_RARITY_COLOR[item.rarity] } : undefined}>
                          {EQUIP_SLOT_ICON[slot]} {item ? `${equipName(item)}${item.level ? ` cấp ${item.level}` : ''}` : 'trống'}
                        </span>
                      )
                    })}
                    {bonus && (bonus.atkPct > 0 || bonus.hpPct > 0) ? (
                      <span className="block text-emerald-300">Trang bị: +{Math.round(bonus.atkPct * 1000) / 10}% Công · +{Math.round(bonus.hpPct * 1000) / 10}% HP · +{Math.round(bonus.defPct * 1000) / 10}% Thủ</span>
                    ) : null}
                  </p>
                  <button data-testid={`team-leader-${i}`} onClick={() => g.setLeader(isLeader ? null : { key: s.key, grade: s.grade })}
                    className={`compact-choice mt-1.5 w-full rounded-full py-1.5 text-xs font-bold ring-1 ${isLeader ? 'bg-amber-400 text-slate-900 ring-amber-300' : 'bg-white/10 ring-white/20'}`}>
                    {isLeader ? 'Đang là thủ lĩnh' : 'Đặt làm thủ lĩnh'}
                  </button>
                  <button data-testid={`team-remove-${i}`} onClick={() => g.setTeamSlot(i, null)}
                    className="mt-1.5 w-full nft-btn btn-ghost btn-sm">Gỡ khỏi đội</button>
                </>
              ) : (
                <div className="mt-1 flex h-28 items-center justify-center rounded-xl border-2 border-dashed border-white/20 text-center text-xs font-bold text-white/70">Ô trống<br />Chọn tem bên dưới</div>
              )}
            </div>
          )
        })}
      </div>
      <p className="mb-3 text-xs text-white/60">⚔️ Trang bị gắn/tháo/cường hóa ở trang <b>Nâng cấp → Trang bị</b>. Nguồn: qua boss lần đầu, Hộp trang bị ở Cửa hàng ngọc, rương ngày. Mỗi tem 2 ô Vũ khí + Giáp, tối đa +12% Công/HP.</p>
      <h3 className="mb-2 font-black">Chọn tem vào {state.teamNames[state.activeTeam]}</h3>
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
