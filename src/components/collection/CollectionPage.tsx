import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { Filter } from './Filter'
import { ELEMENT_LABEL, MATERIAL_STAMPS, PACK_COST, PITY_THRESHOLD, RANK_LABEL, RANK_NAME, RARITY_LABEL, RARITY_ORDER, matKey } from '../../data/stamps'
import type { Element, GameState, Grade, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import { Sparkles } from 'lucide-react'
import { SceneFx } from '../SceneFx'
import { ElementIcon } from '../ElementIcon'

export function CollectionPage({ state, allStamps, elementFilter, onFilterChange, onDetail, onOpenPack }: {
  state: GameState; allStamps: StampDef[]
  elementFilter: string; onFilterChange: (e: string) => void
  onDetail: (def: StampDef, grade: Grade) => void
  onOpenPack: () => void
}) {
  const pityReady = (state.pity ?? 0) >= PITY_THRESHOLD
  return (
    <section className="nft-panel p-3">
      {/* v68: mo goi tem nam o dau trang Bo tem (truoc o header, user thay vuong).
          Gia + bao hiem pity + modal ket qua giu nguyen nhu cu. */}
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-violet-500/10 px-3 py-2 ring-1 ring-amber-300/30">
        <SceneFx variant="collection" size={72} className="-my-2" />
        <button data-testid="open-pack" disabled={state.coins < PACK_COST} onClick={onOpenPack}
          className="flex items-center gap-1.5 nft-btn btn-gold disabled:opacity-50">
          <Sparkles className="h-4 w-4" />Mở gói tem · {PACK_COST} xu
        </button>
        <span className="text-xs text-white/60">Gói 3 tem · đang có {state.coins} xu</span>
        <span data-testid="pack-pity" className={`ml-auto text-xs font-bold ${pityReady ? 'text-amber-300' : 'text-white/50'}`}>
          {pityReady ? '✨ Gói này chắc chắn có tem Tím/Cam!' : `Bảo hiểm: ${state.pity ?? 0}/10 gói chưa ra Tím/Cam`}
        </span>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-white/70">Hệ:</span>
        <Filter label="Tất cả hệ" active={elementFilter === 'all'} onClick={() => onFilterChange('all')} />
        {(['water', 'fire', 'lightning'] as const).map((e) => (
          <Filter key={e} label={<><ElementIcon element={e} size={18} /> {ELEMENT_LABEL[e]}</>} active={elementFilter === e} onClick={() => onFilterChange(e)} />
        ))}
      </div>
      {RARITY_ORDER.map((rarity) => {
        const defs = allStamps.filter((s) => s.rarity === rarity && (elementFilter === 'all' || s.element === elementFilter))
        if (defs.length === 0) return null
        const ownedCount = defs.reduce((sum, d) => sum + [1, 2, 3].reduce((s, gr) => s + (state.collection[collKey(d.key, gr as Grade)] ?? 0), 0), 0)
        return (
          <section key={rarity} className="mb-5" data-testid={`rank-section-${rarity}`}>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded bg-amber-300 px-2 py-0.5 text-sm font-black text-slate-900">{RANK_LABEL[rarity]}</span>
              <h2 className="font-black">Cấp {RARITY_LABEL[rarity]} · {RANK_NAME[rarity]}</h2>
              <span className="text-xs text-white/60">{ownedCount} tem đang có · {defs.length} loại tem</span>
              <span className="h-px flex-1 bg-white/15" />
            </div>
            <div className="nft-grid">
              {defs.map((def) => {
                const owned = [1, 2, 3].map((gr) => ({ grade: gr as Grade, count: state.collection[collKey(def.key, gr as Grade)] ?? 0 })).filter((x) => x.count > 0)
                if (owned.length === 0) {
                  return (
                    <div key={def.key} className="opacity-60">
                      <NftSlot rarity={def.rarity}><StampCard def={def} grade={1} count={0} onClick={() => onDetail(def, 1)} /></NftSlot>
                      <p className="mt-1.5 text-center text-xs text-white/60">Chưa sở hữu · Mở tem để nhận</p>
                    </div>
                  )
                }
                return owned.map(({ grade, count }) => {
                  const isLeader = !!state.leader && state.leader.key === def.key && state.leader.grade === grade
                  return (
                    <div key={`${def.key}-${grade}`}>
                      <NftSlot rarity={def.rarity}><StampCard def={def} grade={grade} count={count} selected={false} testId={`card-${def.key}-${grade}`} onClick={() => onDetail(def, grade)}
                        enhanceLevel={state.enhance[collKey(def.key, grade)] ?? 0} evolved={!!state.evolved[collKey(def.key, grade)]} isLeader={isLeader} /></NftSlot>
                    </div>
                  )
                })
              })}
            </div>
          </section>
        )
      })}
      <section className="mb-5" data-testid="material-section">
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded bg-violet-400 px-2 py-0.5 text-sm font-black text-slate-900">NL</span>
          <h2 className="font-black">Tem Nguyên liệu · chỉ để hiến, không ra trận</h2>
          <span className="h-px flex-1 bg-white/15" />
        </div>
        <p className="mb-2 text-xs text-white/60">Hiến ở trang Nâng cấp để +1 cấp; tiến hóa cần 2 tem cùng hệ + 1 Hỗn Mang.</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {MATERIAL_STAMPS.map((m) => {
            const count = state.collection[matKey(m.key)] ?? 0
            return (
              <div key={m.key} data-testid={`material-${m.key}`} className="nft-inner text-center">
                <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br ${m.gradient} text-4xl shadow`}>{m.emoji}</div>
                <p className="mt-2 font-black">{m.name}</p>
                <p className="text-xs text-white/60">{m.materialElement === 'chaos' ? 'Dùng cho mọi hệ' : `Hệ ${ELEMENT_LABEL[m.materialElement as Element]}`} · {RARITY_LABEL[m.rarity]}</p>
                <p className="mt-1 text-sm font-bold text-amber-300">Đang có: x{count}</p>
              </div>
            )
          })}
        </div>
      </section>
      <p className="mt-3 text-sm text-white/60">Tem mẫu — thay bằng art của bạn trong <code>src/data/stamps.ts</code>.</p>
    </section>

  )
}
