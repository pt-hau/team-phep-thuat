import { useState } from 'react'
import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { fmt } from '../shared'
import { ENHANCE_MAX, EVOLVE_MAT_CHAOS, EVOLVE_MAT_SAME, EVOLVE_MIN_ENHANCE, MATERIAL_LABEL, MATERIAL_STAMPS, MATERIAL_STAMP_MAP, SACRIFICE_COINS, enhanceCost, evolveCost, gradeStars, matKey, materialFor, EQUIP_ENHANCE_MAX, EQUIP_INVENTORY_MAX, EQUIP_RARITY_COLOR, EQUIP_RARITY_LABEL, EQUIP_SLOT_ICON, EQUIP_SLOT_LABEL, equipBonusFor, equipEnhanceCost, equipItemBonus, equipName, equipSellCoins } from '../../data/stamps'
import type { EquipItem, GameState, Grade, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { Coins, Gem, Hammer, Layers, Swords } from 'lucide-react'
import { ElementIcon } from '../ElementIcon'

export function UpgradePage({ state, g, defsMap, ownedGroups, upgradeSub, onSubChange, onDetail }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  upgradeSub: 'merge' | 'enhance' | 'equip'; onSubChange: (s: 'merge' | 'enhance' | 'equip') => void
  onDetail: (def: StampDef, grade: Grade) => void
}) {
  return upgradeSub === 'equip' ? (
    <EquipSection state={state} g={g} defsMap={defsMap} ownedGroups={ownedGroups} onSubChange={onSubChange} />
  ) : upgradeSub === 'merge' ? (
    <section className="nft-panel p-3">
      <div className="mb-3 flex gap-2">
        <button data-testid="upgrade-sub-merge" onClick={() => onSubChange('merge')} className="nft-btn btn-primary"><Layers size={15} /> Ghép tem</button>
        <button data-testid="upgrade-sub-enhance" onClick={() => onSubChange('enhance')} className="nft-btn btn-ghost"><Hammer size={15} /> Cường hóa & tiến hóa</button>
        <button data-testid="upgrade-sub-equip" onClick={() => onSubChange('equip')} className="nft-btn btn-ghost"><Swords size={15} /> Trang bị</button>
      </div>
      <div className="mb-1 flex items-center gap-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><Hammer size={19} /></span><h2 className="wizard-title text-lg font-black text-amber-200">Ghép tem lên bậc</h2></div>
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
        <button data-testid="upgrade-sub-merge" onClick={() => onSubChange('merge')} className="nft-btn btn-ghost"><Layers size={15} /> Ghép tem</button>
        <button data-testid="upgrade-sub-enhance" onClick={() => onSubChange('enhance')} className="nft-btn btn-primary"><Hammer size={15} /> Cường hóa & tiến hóa</button>
        <button data-testid="upgrade-sub-equip" onClick={() => onSubChange('equip')} className="nft-btn btn-ghost"><Swords size={15} /> Trang bị</button>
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
        <span className="nft-chip inline-flex items-center gap-1"><Coins size={13} className="text-amber-400" />{fmt(state.coins)} xu · <Gem size={13} className="text-sky-400" />{state.gems} ngọc</span>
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
                  {level >= ENHANCE_MAX ? 'Tối đa' : <span className="inline-flex items-center gap-1">Cường hóa · {cost.coins} xu + <ElementIcon element={def.element} size={16} />{cost.chaos ? ' + 🌀' : ''}</span>}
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

/** Tab Trang bị (v41): chọn tem, gắn/tháo 2 ô Vũ khí + Giáp, cường hóa/bán kho. */
function EquipSection({ state, g, defsMap, ownedGroups, onSubChange }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  onSubChange: (s: 'merge' | 'enhance' | 'equip') => void
}) {
  const stampKeys = [...new Set(ownedGroups.map((gr) => gr.key))]
  const [selKey, setSelKey] = useState<string | null>(null)
  const key = selKey && stampKeys.includes(selKey) ? selKey : stampKeys[0] ?? null
  const pair = key ? state.equipped[key] : undefined
  const bonus = equipBonusFor(pair, state.equipment)
  const ownerOf = (itemId: string) => Object.entries(state.equipped).find(([, p]) => p.weapon === itemId || p.armor === itemId)?.[0]
  const pct = (v: number) => `+${Math.round(v * 1000) / 10}%`
  const itemLine = (item: EquipItem) => {
    const b = equipItemBonus(item)
    return item.slot === 'weapon' ? `${pct(b.atkPct)} Công` : `${pct(b.hpPct)} HP · ${pct(b.defPct)} Thủ`
  }
  const sorted = [...state.equipment].sort((a, b) =>
    (a.slot === b.slot ? 0 : a.slot === 'weapon' ? -1 : 1)
    || equipItemBonus(b).atkPct + equipItemBonus(b).hpPct - (equipItemBonus(a).atkPct + equipItemBonus(a).hpPct))
  return (
    <section className="nft-panel p-3" data-testid="page-equip">
      <div className="mb-3 flex flex-wrap gap-2">
        <button data-testid="upgrade-sub-merge" onClick={() => onSubChange('merge')} className="nft-btn btn-ghost"><Layers size={15} /> Ghép tem</button>
        <button data-testid="upgrade-sub-enhance" onClick={() => onSubChange('enhance')} className="nft-btn btn-ghost"><Hammer size={15} /> Cường hóa & tiến hóa</button>
        <button data-testid="upgrade-sub-equip" onClick={() => onSubChange('equip')} className="nft-btn btn-primary"><Swords size={15} /> Trang bị</button>
      </div>
      <h2 className="wizard-title mb-1 flex items-center gap-2 text-lg font-black text-amber-200"><Swords size={19} className="text-amber-300" />Trang bị cho tem</h2>
      <p className="mb-3 text-sm text-white/70">
        Mỗi tem gắn 1 Vũ khí (+Công) + 1 Giáp (+HP/Thủ), cường hóa tối đa +{EQUIP_ENHANCE_MAX} — trần +12% Công/HP, +9,6% Thủ.
        Nguồn: qua boss lần đầu chắc chắn rơi, Hộp trang bị ở Cửa hàng ngọc (8 ngọc), rương ngày 25%.
        Kho {state.equipment.length}/{EQUIP_INVENTORY_MAX} món · 💰 {fmt(state.coins)} xu · 🌀 đá Hỗn Mang: {state.materials.chaos}
      </p>
      <h3 className="mb-2 font-black">Chọn tem để gắn</h3>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {stampKeys.map((k) => {
          const p = state.equipped[k]
          return (
            <button key={k} data-testid={`equip-stamp-${k}`} onClick={() => setSelKey(k)}
              className={`nft-btn ${k === key ? 'btn-primary' : 'btn-ghost'} btn-sm`}>
              {defsMap[k].emoji} {defsMap[k].name}{p?.weapon ? ' ⚔️' : ''}{p?.armor ? ' 🛡️' : ''}
            </button>
          )
        })}
        {stampKeys.length === 0 ? <p className="text-white/70">Chưa có tem nào.</p> : null}
      </div>
      {key ? (
        <div className="mb-4 grid gap-2 sm:grid-cols-2">
          {(['weapon', 'armor'] as const).map((slot) => {
            const item = pair?.[slot] ? state.equipment.find((i) => i.id === pair[slot]) : undefined
            return (
              <div key={slot} data-testid={`equip-slot-${slot}`} className="nft-inner p-3">
                <p className="text-sm font-black">{EQUIP_SLOT_ICON[slot]} {EQUIP_SLOT_LABEL[slot]}</p>
                {item ? (
                  <>
                    <p className="mt-1 font-bold" style={{ color: EQUIP_RARITY_COLOR[item.rarity] }}>
                      {equipName(item)}{item.level ? ` +${item.level}` : ''} · {EQUIP_RARITY_LABEL[item.rarity]}
                    </p>
                    <p className="text-sm text-emerald-300">{itemLine(item)}</p>
                    <button data-testid={`equip-unequip-${slot}`} onClick={() => g.unequipItem(key, slot)}
                      className="mt-2 nft-btn btn-ghost btn-sm">Tháo ra</button>
                  </>
                ) : <p className="mt-1 text-sm text-white/60">Ô trống — chọn món trong kho bên dưới để gắn.</p>}
              </div>
            )
          })}
        </div>
      ) : null}
      {key && (bonus.atkPct > 0 || bonus.hpPct > 0) ? (
        <p data-testid="equip-bonus" className="mb-4 text-sm font-bold text-emerald-300">
          Tổng bonus của {defsMap[key].name}: {pct(bonus.atkPct)} Công · {pct(bonus.hpPct)} HP · {pct(bonus.defPct)} Thủ
        </p>
      ) : null}
      <h3 className="mb-2 font-black">Kho trang bị ({state.equipment.length})</h3>
      {sorted.length === 0 ? (
        <p className="text-sm text-white/70">Kho trống — qua boss màn 8 lần đầu, mở Hộp trang bị ở Cửa hàng ngọc hoặc mở rương ngày để nhận trang bị.</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {sorted.map((item) => {
            const owner = ownerOf(item.id)
            const cost = item.level < EQUIP_ENHANCE_MAX ? equipEnhanceCost(item.level) : null
            const canEnhance = !!cost && state.coins >= cost.coins && state.materials.chaos >= cost.chaos
            return (
              <div key={item.id} data-testid={`equip-item-${item.id}`} className="nft-inner nft-inner-sm p-3">
                <p className="font-black" style={{ color: EQUIP_RARITY_COLOR[item.rarity] }}>
                  {EQUIP_SLOT_ICON[item.slot]} {equipName(item)}{item.level ? ` +${item.level}` : ''} · {EQUIP_RARITY_LABEL[item.rarity]}
                </p>
                <p className="text-sm text-emerald-300">{itemLine(item)}</p>
                <p className="text-xs text-white/60">{owner ? `Đang gắn cho ${defsMap[owner]?.name ?? owner}` : 'Chưa gắn'}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button data-testid={`equip-attach-${item.id}`} disabled={!key || owner === key}
                    onClick={() => key && g.equipItem(key, item.id)}
                    className="nft-btn btn-primary btn-sm disabled:opacity-40">
                    {owner === key ? 'Đang gắn' : `Gắn cho ${key ? defsMap[key].name : 'tem'}`}
                  </button>
                  <button data-testid={`equip-enhance-${item.id}`} disabled={!canEnhance}
                    onClick={() => g.enhanceEquip(item.id)}
                    className="nft-btn btn-jade btn-sm disabled:opacity-40">
                    {cost ? `Cường hóa +${item.level + 1} · ${cost.coins} xu${cost.chaos ? ' + 1🌀' : ''}` : 'Cường hóa tối đa'}
                  </button>
                  <button data-testid={`equip-sell-${item.id}`} onClick={() => g.sellEquip(item.id)}
                    className="nft-btn btn-ghost btn-sm">Bán {equipSellCoins(item)} xu</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
