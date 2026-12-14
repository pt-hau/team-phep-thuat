import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { fmt } from '../shared'
import { ELEMENT_ICON, ENHANCE_MAX, EVOLVE_MAT_CHAOS, EVOLVE_MAT_SAME, EVOLVE_MIN_ENHANCE, MATERIAL_LABEL, MATERIAL_STAMPS, MATERIAL_STAMP_MAP, SACRIFICE_COINS, enhanceCost, evolveCost, gradeStars, matKey, materialFor } from '../../data/stamps'
import type { GameState, Grade, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { Hammer } from 'lucide-react'

export function UpgradePage({ state, g, defsMap, ownedGroups, upgradeSub, onSubChange, onDetail }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  upgradeSub: 'merge' | 'enhance'; onSubChange: (s: 'merge' | 'enhance') => void
  onDetail: (def: StampDef, grade: Grade) => void
}) {
  return upgradeSub === 'merge' ? (
    <section className="nft-panel p-3">
      <div className="mb-3 flex gap-2">
        <button data-testid="upgrade-sub-merge" onClick={() => onSubChange('merge')} className="nft-btn btn-primary">🔀 Ghép tem</button>
        <button data-testid="upgrade-sub-enhance" onClick={() => onSubChange('enhance')} className="nft-btn btn-ghost">⚒️ Cường hóa & tiến hóa</button>
      </div>
      <h2 className="wizard-title mb-1 text-lg font-black text-amber-200">Ghép tem lên bậc</h2>
      <p className="mb-3 text-sm text-white/70">3 tem giống nhau cùng bậc → 1 tem bậc cao hơn (tối đa bậc 3).</p>
      <div className="nft-grid">
        {ownedGroups.filter((gr) => gr.grade < 3).map((gr) => {
          const def = defsMap[gr.key]
          const can = gr.count >= 3
          return (
            <div key={collKey(gr.key, gr.grade)} className="nft-inner nft-inner-sm">
              <NftSlot rarity={def.rarity}><StampCard def={def} grade={gr.grade} count={gr.count} compact onClick={() => onDetail(def, gr.grade)} /></NftSlot>
              <p className="my-2 text-center text-xs text-white/70">→ Bậc {gr.grade + 1} · {gradeStars((gr.grade + 1) as Grade)}</p>
              <button data-testid={`merge-${gr.key}-${gr.grade}`} disabled={!can} onClick={() => g.merge(gr.key, gr.grade)}
                className="w-full nft-btn btn-primary disabled:opacity-40">
                {can ? 'Ghép 3 → 1' : `Cần thêm ${3 - gr.count} tem nữa`}
              </button>
            </div>
          )
        })}
        {ownedGroups.filter((gr) => gr.grade < 3).length === 0 ? <p className="text-white/70">Chưa có tem nào để ghép.</p> : null}
      </div>
      <h3 className="mb-2 mt-6 font-black">Tem bậc 3 (tối đa)</h3>
      <div className="nft-grid">
        {ownedGroups.filter((gr) => gr.grade === 3).map((gr) => (
          <NftSlot key={collKey(gr.key, gr.grade)} rarity={defsMap[gr.key].rarity}><StampCard def={defsMap[gr.key]} grade={gr.grade} count={gr.count} onClick={() => onDetail(defsMap[gr.key], gr.grade)} /></NftSlot>
        ))}
        {ownedGroups.filter((gr) => gr.grade === 3).length === 0 ? <p className="text-sm text-white/60">Chưa có tem bậc 3 nào.</p> : null}
      </div>
    </section>

  ) : (
    <section className="nft-panel p-3">
      <div className="mb-3 flex gap-2">
        <button data-testid="upgrade-sub-merge" onClick={() => onSubChange('merge')} className="nft-btn btn-ghost">🔀 Ghép tem</button>
        <button data-testid="upgrade-sub-enhance" onClick={() => onSubChange('enhance')} className="nft-btn btn-primary">⚒️ Cường hóa & tiến hóa</button>
      </div>
      <h2 className="wizard-title mb-1 flex items-center gap-2 text-lg font-black text-amber-200"><Hammer className="h-5 w-5" />Cường hóa & tiến hóa</h2>
      <p className="mb-3 text-sm text-white/70">Mỗi cấp +7% chỉ số (tối đa +{ENHANCE_MAX}), bằng đá hoặc hiến tem Nguyên liệu. Tiến hóa cần bậc 3 + cường hóa +{EVOLVE_MIN_ENHANCE}: +30% chỉ số, kỹ năng + hình mới.</p>
      <div className="mb-3 flex flex-wrap gap-2 text-sm font-bold">
        {(Object.keys(MATERIAL_LABEL) as (keyof typeof MATERIAL_LABEL)[]).map((k) => (
          <span key={k} className="nft-chip">{MATERIAL_LABEL[k]}: {state.materials[k]}</span>
        ))}
        {MATERIAL_STAMPS.map((m) => (
          <span key={m.key} className="nft-chip">{m.emoji} {m.name}: {state.collection[matKey(m.key)] ?? 0}</span>
        ))}
        <span className="nft-chip">💰 {fmt(state.coins)} xu · 💎 {state.gems} ngọc</span>
      </div>
      <button data-testid="dismantle-all" onClick={() => g.dismantleAll()}
        className="mb-3 nft-btn btn-ghost">
        Tách tất cả tem thừa → đá + xu
      </button>
      <div className="nft-grid">
        {ownedGroups.map((gr) => {
          const def = defsMap[gr.key]
          const k = collKey(gr.key, gr.grade)
          const level = state.enhance[k] ?? 0
          const evolved = !!state.evolved[k]
          const cost = enhanceCost(level)
          const canEnhance = level < ENHANCE_MAX && state.coins >= cost.coins && state.materials[def.element] >= 1 && state.materials.chaos >= cost.chaos
          const matSame = materialFor(def.element)
          const matSameCount = state.collection[matKey(matSame.key)] ?? 0
          const matChaosCount = state.collection[matKey('ngoc-hon-mang')] ?? 0
          const canSacrifice = level < ENHANCE_MAX && state.coins >= SACRIFICE_COINS && (matSameCount > 0 || matChaosCount > 0)
          const sacrificeMat = matSameCount > 0 ? matSame : MATERIAL_STAMP_MAP['ngoc-hon-mang']
          const evCost = evolveCost()
          const canEvolve = gr.grade === 3 && level >= EVOLVE_MIN_ENHANCE && !evolved && state.coins >= evCost.coins && state.gems >= evCost.gems && state.materials.chaos >= evCost.chaos && matSameCount >= EVOLVE_MAT_SAME && matChaosCount >= EVOLVE_MAT_CHAOS
          return (
            <div key={k} className="nft-inner nft-inner-sm">
              <NftSlot rarity={def.rarity}><StampCard def={def} grade={gr.grade} count={gr.count} compact enhanceLevel={level} evolved={evolved} onClick={() => onDetail(def, gr.grade)} /></NftSlot>
              <p className="my-1.5 text-center text-xs text-white/70">Cường hóa +{level}/{ENHANCE_MAX}{evolved ? ' · Đã tiến hóa ✦' : ''}</p>
              <div className="flex gap-1.5">
                <button data-testid={`enhance-${gr.key}-${gr.grade}`} disabled={!canEnhance} onClick={() => g.enhance(gr.key, gr.grade)}
                  className="flex-1 nft-btn btn-jade btn-sm disabled:opacity-40">
                  {level >= ENHANCE_MAX ? 'Tối đa' : `Cường hóa · ${cost.coins} xu + ${ELEMENT_ICON[def.element]}${cost.chaos ? ' + 🌀' : ''}`}
                </button>
              </div>
              <button data-testid={`sacrifice-${gr.key}-${gr.grade}`} disabled={!canSacrifice} onClick={() => g.sacrificeEnhance(gr.key, gr.grade)}
                className="mt-1.5 w-full nft-btn btn-primary btn-sm btn-wrap disabled:opacity-40">
                Hiến {sacrificeMat.emoji} → +1 cấp · {SACRIFICE_COINS} xu
              </button>
              <button data-testid={`evolve-${gr.key}-${gr.grade}`} disabled={!canEvolve} onClick={() => g.evolve(gr.key, gr.grade)}
                className="mt-1.5 w-full nft-btn btn-fuchsia btn-sm disabled:opacity-40">
                {evolved ? 'Đã tiến hóa ✦' : gr.grade !== 3 ? 'Cần bậc 3' : level < EVOLVE_MIN_ENHANCE ? `Cần +${EVOLVE_MIN_ENHANCE}` : matSameCount < EVOLVE_MAT_SAME || matChaosCount < EVOLVE_MAT_CHAOS ? 'Thiếu tem NL' : `Tiến hóa · ${evCost.coins} xu + ${evCost.gems} ngọc`}
              </button>
              <button data-testid={`dismantle-${gr.key}-${gr.grade}`} disabled={gr.count < 2} onClick={() => g.dismantle(gr.key, gr.grade)}
                className="mt-1 w-full text-center text-[11px] font-bold leading-tight text-white/50 underline disabled:opacity-40">
                Tách 1 tem thừa → 1 {MATERIAL_LABEL[def.element]} + 20 xu
              </button>
            </div>
          )
        })}
        {ownedGroups.length === 0 ? <p className="text-white/70">Chưa có tem nào.</p> : null}
      </div>
    </section>

  )
}
