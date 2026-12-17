import { useState } from 'react'
import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { Filter } from '../collection/Filter'
import { ElementIcon, MaterialIcon } from '../ElementIcon'
import { ELEMENT_LABEL, MATERIAL_STAMPS, NEXT_RARITY, RANK_LABEL, RARITY_EVOLVE_COST, RARITY_ORDER, ROLE_LABEL, STAMPS, matKey, materialFor } from '../../data/stamps'
import type { Element, GameState, Grade, Rarity, Role, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import { BookOpen, FlaskConical } from 'lucide-react'

/** Cách kiếm tem theo bậc (hiện dưới tem chưa sở hữu trong Temdex). */
function howToGet(def: StampDef): string {
  if (def.isCustom) return 'Tem tự tạo ở trang Tạo tem'
  switch (def.rarity) {
    case 'white': return 'Mở gói tem · đội khởi đầu'
    case 'green': return 'Mở gói tem · quà may mắn'
    case 'blue': return 'Mở gói tem · quà tân thủ/điểm danh'
    case 'purple': return 'Mở gói tem (bảo hiểm) · quà tân thủ'
    case 'orange': return 'Mở gói tem (bảo hiểm) · Chinh Phạt · tiến hóa lên bậc'
  }
}

/**
 * Temdex (v102, đợt 3): thư viện xem đủ 19 tem chiến đấu + 4 tem nguyên
 * liệu (+ tem tự tạo), lọc theo bậc/hệ/lớp, tem chưa sở hữu hiện bóng mờ
 * kèm cách kiếm, bấm xem chi tiết (kèm nguyên liệu tiến hóa lên bậc),
 * tiến độ sưu tập ở đầu trang.
 */
export function TemdexPage({ state, allStamps, onDetail }: {
  state: GameState
  allStamps: StampDef[]
  onDetail: (def: StampDef, grade: Grade) => void
}) {
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all')
  const [elementFilter, setElementFilter] = useState<'all' | Element>('all')
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all')

  const ownedOf = (key: string) => [1, 2, 3].reduce((s, gr) => s + (state.collection[collKey(key, gr as Grade)] ?? 0), 0)
  const baseOwned = STAMPS.filter((s) => ownedOf(s.key) > 0).length
  const matOwned = MATERIAL_STAMPS.filter((m) => (state.collection[matKey(m.key)] ?? 0) > 0).length
  const defs = allStamps.filter((s) =>
    (rarityFilter === 'all' || s.rarity === rarityFilter)
    && (elementFilter === 'all' || s.element === elementFilter)
    && (roleFilter === 'all' || s.role === roleFilter))

  return (
    <section data-testid="page-temdex" className="nft-panel p-3">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><BookOpen size={19} /></span>
        <h2 className="wizard-title text-lg font-black text-amber-200">Temdex</h2>
        <span data-testid="temdex-progress" className="ml-auto rounded-full bg-violet-500/25 px-2.5 py-1 text-xs font-black text-violet-100 ring-1 ring-violet-300/40">
          Sưu tập {baseOwned}/{STAMPS.length} tem · {matOwned}/{MATERIAL_STAMPS.length} nguyên liệu
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-black text-white/85 ring-1 ring-white/20">
          <FlaskConical size={13} className="text-emerald-300" /> Bình cường hóa: x{state.enhanceBottles ?? 0}
        </span>
      </div>
      <div className="mb-2 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden>
        <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300 transition-all"
          style={{ width: `${Math.round((baseOwned / STAMPS.length) * 100)}%` }} />
      </div>

      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-white/70">Bậc:</span>
        <Filter label="Tất cả" active={rarityFilter === 'all'} onClick={() => setRarityFilter('all')} />
        {RARITY_ORDER.map((r) => (
          <Filter key={r} label={RANK_LABEL[r]} active={rarityFilter === r} onClick={() => setRarityFilter(r)} />
        ))}
      </div>
      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-white/70">Hệ:</span>
        <Filter label="Tất cả hệ" active={elementFilter === 'all'} onClick={() => setElementFilter('all')} />
        {(['water', 'fire', 'lightning'] as const).map((e) => (
          <Filter key={e} label={<><ElementIcon element={e} size={16} /> {ELEMENT_LABEL[e]}</>} active={elementFilter === e} onClick={() => setElementFilter(e)} />
        ))}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-white/70">Lớp:</span>
        <Filter label="Tất cả lớp" active={roleFilter === 'all'} onClick={() => setRoleFilter('all')} />
        {(['human', 'tanker', 'demon', 'god', 'healer'] as const).map((r) => (
          <Filter key={r} label={ROLE_LABEL[r]} active={roleFilter === r} onClick={() => setRoleFilter(r)} />
        ))}
      </div>

      {defs.length === 0 ? <p className="py-6 text-center text-sm text-white/70">Không có tem nào khớp bộ lọc.</p> : (
        <div className="nft-grid">
          {defs.map((def) => {
            const owned = ownedOf(def.key)
            const bestGrade = ([3, 2, 1] as Grade[]).find((gr) => (state.collection[collKey(def.key, gr)] ?? 0) > 0) ?? 1
            const next = NEXT_RARITY[def.rarity]
            const cost = next ? RARITY_EVOLVE_COST[next] : undefined
            return (
              <div key={def.key} data-testid={`temdex-${def.key}`} data-owned={owned > 0 ? 'true' : 'false'}>
                <div className={owned > 0 ? '' : 'opacity-75 [&_img]:brightness-[0.12] [&_img]:saturate-0'}>
                  <NftSlot rarity={def.rarity}>
                    <StampCard def={def} grade={bestGrade} count={owned} testId={`temdex-card-${def.key}`}
                      enhanceLevel={state.enhance[collKey(def.key, bestGrade)] ?? 0}
                      evolved={!!state.evolved[collKey(def.key, bestGrade)]}
                      onClick={() => onDetail(def, bestGrade)} />
                  </NftSlot>
                </div>
                <p className="mt-1.5 text-center text-[11px] font-bold leading-snug text-white/65">
                  {owned > 0
                    ? (next && cost
                      ? <>Lên {RANK_LABEL[next]}: cường hóa +10 · {cost.matSame} {materialFor(def.element).name} + {cost.matChaos} Ngọc Hỗn Mang</>
                      : 'Đã ở bậc cao nhất')
                    : <>Chưa sở hữu · {howToGet(def)}</>}
                </p>
              </div>
            )
          })}
        </div>
      )}

      <section className="mt-5" data-testid="temdex-materials">
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded bg-violet-400 px-2 py-0.5 text-sm font-black text-slate-900">NL</span>
          <h3 className="font-black">Tem Nguyên liệu · hiến/ép/tiến hóa bậc</h3>
          <span className="h-px flex-1 bg-white/15" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MATERIAL_STAMPS.map((m) => {
            const count = state.collection[matKey(m.key)] ?? 0
            return (
              <div key={m.key} data-testid={`temdex-material-${m.key}`} className={`nft-inner text-center ${count > 0 ? '' : 'opacity-70'}`}>
                <MaterialIcon element={m.materialElement} size={56} />
                <p className="mt-2 font-black">{m.name}</p>
                <p className="text-xs text-white/60">{m.materialElement === 'chaos' ? 'Dùng cho mọi hệ' : `Hệ ${ELEMENT_LABEL[m.materialElement as Element]}`}</p>
                <p className="mt-1 text-sm font-bold text-amber-300">Đang có: x{count}</p>
                <p className="text-[11px] text-white/55">Kiếm ở Rừng huyền bí · mở gói · quân trại · cửa hàng ngọc</p>
              </div>
            )
          })}
        </div>
      </section>
    </section>
  )
}
