import { useState } from 'react'
import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { fmt } from '../shared'
import { ELEMENT_LABEL, ENHANCE_MAX, EVOLVE_MAT_CHAOS, EVOLVE_MAT_SAME, EVOLVE_MIN_ENHANCE, FEED_COINS_PER_STAMP, MATERIAL_LABEL, MATERIAL_STAMPS, MATERIAL_STAMP_MAP, NEXT_RARITY, RANK_LABEL, RARITY_EVOLVE_COST, SACRIFICE_COINS, effectiveDef, enhanceCost, enhanceMult, enhanceXpNeeded, evolveCost, feedMaterialPoints, feedPoints, gradeMult, gradeStars, matKey, materialFor, EQUIP_ENHANCE_MAX, EQUIP_INVENTORY_MAX, EQUIP_RARITY_COLOR, EQUIP_RARITY_LABEL, EQUIP_SLOT_ICON, EQUIP_SLOT_LABEL, equipBonusFor, equipEnhanceCost, equipItemBonus, equipName, equipSellCoins } from '../../data/stamps'
import type { EquipItem, GameState, Grade, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { ArrowUp, Coins, Gem, Hammer, Layers, Minus, Plus, Sparkles, Swords, X } from 'lucide-react'
import { reservedStampCounts } from '../../game/engine'
import { ElementIcon, MaterialIcon } from '../ElementIcon'

export function UpgradePage({ state, g, defsMap, ownedGroups, upgradeSub, onSubChange, onDetail }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  upgradeSub: 'merge' | 'enhance' | 'equip'; onSubChange: (s: 'merge' | 'enhance' | 'equip') => void
  onDetail: (def: StampDef, grade: Grade) => void
}) {
  const [feedTarget, setFeedTarget] = useState<{ key: string; grade: Grade } | null>(null)
  const [rarityTarget, setRarityTarget] = useState<{ key: string; grade: Grade } | null>(null)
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
      <div className="nft-grid nft-grid--upgrade">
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
      <div className="nft-grid nft-grid--upgrade">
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
      <p className="mb-3 text-sm text-white/70">Mỗi cấp +7% chỉ số (tối đa +{ENHANCE_MAX}): cường hóa bằng xu + đá, hiến Ngọc, hoặc <b>ép tem</b> lấy điểm (cùng hệ +50%). Cường hóa +{ENHANCE_MAX} thì <b>tiến hóa lên bậc</b> N→R→SR→SSR→UR. Tiến hóa chiêu cần sao bậc 3 + cường hóa +{EVOLVE_MIN_ENHANCE}.</p>
      <div className="mb-3 flex flex-wrap gap-2 text-sm font-bold">
        {(Object.keys(MATERIAL_LABEL) as (keyof typeof MATERIAL_LABEL)[]).map((k) => (
          <span key={k} className="nft-chip">{MATERIAL_LABEL[k]}: {state.materials[k]}</span>
        ))}
        {MATERIAL_STAMPS.map((m) => (
          <span key={m.key} className="nft-chip inline-flex items-center gap-1.5"><MaterialIcon element={m.materialElement} size={20} className="mx-0" />{m.name}: {state.collection[matKey(m.key)] ?? 0}</span>
        ))}
        <span className="nft-chip inline-flex items-center gap-1"><Coins size={13} className="text-amber-400" />{fmt(state.coins)} xu · <Gem size={13} className="text-sky-400" />{state.gems} ngọc</span>
      </div>
      <button data-testid="dismantle-all" onClick={() => g.dismantleAll()}
        className="mb-3 nft-btn btn-ghost">
        Tách tất cả tem thừa → đá + xu
      </button>
      <div className="nft-grid nft-grid--upgrade">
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
              <p className="my-1.5 text-center text-xs text-white/70">Cường hóa +{level}/{ENHANCE_MAX}{evolved ? ' · Tiến hóa chiêu ✦' : ''}</p>
              {level < ENHANCE_MAX ? (
                <div className="mb-1.5" data-testid={`xp-bar-${gr.key}-${gr.grade}`}>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300" style={{ width: `${Math.min(100, ((state.enhanceXp[k] ?? 0) / enhanceXpNeeded(level)) * 100)}%` }} />
                  </div>
                  <p className="mt-0.5 text-center text-[10px] font-bold text-white/55">Điểm ép tem {state.enhanceXp[k] ?? 0}/{enhanceXpNeeded(level)}</p>
                </div>
              ) : null}
              <div className="flex gap-1.5">
                <button data-testid={`enhance-${gr.key}-${gr.grade}`} disabled={!canEnhance} onClick={() => g.enhance(gr.key, gr.grade)}
                  className="flex-1 nft-btn btn-jade btn-sm disabled:opacity-40">
                  {level >= ENHANCE_MAX ? 'Tối đa' : <span className="inline-flex items-center gap-1">Cường hóa · {cost.coins} xu + <ElementIcon element={def.element} size={16} />{cost.chaos ? <> + <ElementIcon element="chaos" size={16} /></> : ''}</span>}
                </button>
              </div>
              <button data-testid={`sacrifice-${gr.key}-${gr.grade}`} disabled={!canSacrifice} onClick={() => g.sacrificeEnhance(gr.key, gr.grade)}
                className="mt-1.5 w-full nft-btn btn-primary btn-sm disabled:opacity-40">
                <span className="inline-flex items-center gap-1">Hiến <MaterialIcon element={sacrificeMat.materialElement} size={18} className="mx-0" /> +1 cấp · {SACRIFICE_COINS} xu</span>
              </button>
              <button data-testid={`feed-${gr.key}-${gr.grade}`} disabled={level >= ENHANCE_MAX} onClick={() => setFeedTarget({ key: gr.key, grade: gr.grade })}
                className="mt-1.5 w-full nft-btn btn-jade btn-sm disabled:opacity-40">
                <span className="inline-flex items-center gap-1"><Sparkles size={14} /> Ép tem lấy điểm</span>
              </button>
              <button data-testid={`evolve-${gr.key}-${gr.grade}`} disabled={!canEvolve} onClick={() => g.evolve(gr.key, gr.grade)}
                className="mt-1.5 w-full nft-btn btn-fuchsia btn-sm disabled:opacity-40">
                {evolved ? 'Đã tiến hóa chiêu ✦' : gr.grade !== 3 ? 'Tiến hóa chiêu: cần sao 3' : level < EVOLVE_MIN_ENHANCE ? `Tiến hóa chiêu: cần +${EVOLVE_MIN_ENHANCE}` : matSameCount < EVOLVE_MAT_SAME || matChaosCount < EVOLVE_MAT_CHAOS ? 'Tiến hóa chiêu: thiếu Ngọc' : `Tiến hóa chiêu · ${evCost.coins} xu + ${evCost.gems} ngọc`}
              </button>
              {NEXT_RARITY[def.rarity] ? (
                <button data-testid={`rarity-evolve-${gr.key}-${gr.grade}`} disabled={level < ENHANCE_MAX} onClick={() => setRarityTarget({ key: gr.key, grade: gr.grade })}
                  className="mt-1.5 w-full nft-btn btn-primary btn-sm disabled:opacity-40">
                  <span className="inline-flex items-center gap-1"><ArrowUp size={14} /> {level < ENHANCE_MAX ? `Lên ${RANK_LABEL[NEXT_RARITY[def.rarity]!]}: cần +${ENHANCE_MAX}` : `Tiến hóa lên ${RANK_LABEL[NEXT_RARITY[def.rarity]!]}`}</span>
                </button>
              ) : (
                <p className="mt-1.5 text-center text-[11px] font-black text-amber-300">Bậc UR tối thượng 👑</p>
              )}
              <button data-testid={`dismantle-${gr.key}-${gr.grade}`} disabled={gr.count < 2} onClick={() => g.dismantle(gr.key, gr.grade)}
                className="mt-1 w-full text-center text-[11px] font-bold leading-tight text-white/70 underline disabled:opacity-40">
                Tách tem thừa → đá + 20 xu
              </button>
            </div>
          )
        })}
        {ownedGroups.length === 0 ? <p className="text-white/70">Chưa có tem nào.</p> : null}
      </div>
      {feedTarget ? (
        <FeedModal state={state} g={g} defsMap={defsMap} ownedGroups={ownedGroups}
          target={feedTarget} onClose={() => setFeedTarget(null)} />
      ) : null}
      {rarityTarget ? (
        <RarityEvolveModal state={state} g={g} defsMap={defsMap}
          target={rarityTarget} onClose={() => setRarityTarget(null)} />
      ) : null}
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
        Kho {state.equipment.length}/{EQUIP_INVENTORY_MAX} món · {fmt(state.coins)} xu · đá Hỗn Mang: {state.materials.chaos}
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
                    {cost ? <span className="inline-flex items-center gap-1">Cường hóa +{item.level + 1} · {cost.coins} xu{cost.chaos ? <> + 1 <ElementIcon element="chaos" size={15} /></> : ''}</span> : 'Cường hóa tối đa'}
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

/** Modal ép tem lấy điểm cường hóa (v97): chọn tem/Ngọc nguyên liệu, thấy
 *  điểm nhận được + cấp dự kiến trước khi ép. Tem đang trong đội/thủ lĩnh/
 *  đội thủ không ép được; tem đã chọn sẽ mất hẳn. */
function FeedModal({ state, g, defsMap, ownedGroups, target, onClose }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  target: { key: string; grade: Grade }; onClose: () => void
}) {
  const main = defsMap[target.key]
  const mainKey = collKey(target.key, target.grade)
  const level = state.enhance[mainKey] ?? 0
  const xp = state.enhanceXp[mainKey] ?? 0
  const reserve = reservedStampCounts(state)
  const [picks, setPicks] = useState<Record<string, number>>({})
  const setPick = (k: string, n: number, max: number) =>
    setPicks((p) => ({ ...p, [k]: Math.min(max, Math.max(0, n)) }))

  const fodderRows = ownedGroups
    .map((gr) => {
      const k = collKey(gr.key, gr.grade)
      const keep = Math.max(reserve[k] ?? 0, k === mainKey ? 1 : 0)
      const available = gr.count - keep
      const def = defsMap[gr.key]
      return { k, gr, def, available, points: feedPoints(main, def, gr.grade) }
    })
    .filter((r) => r.available > 0)
    .sort((a, b) => b.points - a.points)
  const matRows = MATERIAL_STAMPS
    .map((m) => ({ m, k: matKey(m.key), available: state.collection[matKey(m.key)] ?? 0, points: feedMaterialPoints(main, m) }))
    .filter((r) => r.available > 0)

  let totalPoints = 0
  let stampCount = 0
  for (const r of fodderRows) { const n = picks[r.k] ?? 0; totalPoints += r.points * n; stampCount += n }
  for (const r of matRows) { totalPoints += r.points * (picks[r.k] ?? 0) }
  const coinsCost = stampCount * FEED_COINS_PER_STAMP
  let previewLevel = level
  let previewXp = xp + totalPoints
  while (previewLevel < ENHANCE_MAX && previewXp >= enhanceXpNeeded(previewLevel)) {
    previewXp -= enhanceXpNeeded(previewLevel)
    previewLevel += 1
  }
  if (previewLevel >= ENHANCE_MAX) previewXp = 0
  const canConfirm = totalPoints > 0 && state.coins >= coinsCost && level < ENHANCE_MAX

  const stepper = (k: string, max: number) => (
    <span className="flex shrink-0 items-center gap-1">
      <button data-testid={`feed-minus-${k}`} onClick={() => setPick(k, (picks[k] ?? 0) - 1, max)} className="nft-btn btn-ghost btn-icon" aria-label="Bớt"><Minus size={13} /></button>
      <span className="w-7 text-center text-sm font-black">{picks[k] ?? 0}</span>
      <button data-testid={`feed-plus-${k}`} onClick={() => setPick(k, (picks[k] ?? 0) + 1, max)} className="nft-btn btn-ghost btn-icon" aria-label="Thêm"><Plus size={13} /></button>
    </span>
  )

  return (
    <div data-testid="feed-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex items-start justify-between">
          <div>
            <p className="text-lg font-black leading-tight">Ép tem cho {main.name}</p>
            <p className="mt-1 text-xs text-white/70">Cường hóa +{level}/{ENHANCE_MAX} · điểm {xp}/{level < ENHANCE_MAX ? enhanceXpNeeded(level) : '—'} · cùng hệ +50% điểm, Tanker/Quỷ +25%</p>
          </div>
          <button data-testid="feed-close" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
          <p className="mb-2 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200">Tem nguyên liệu đã chọn sẽ mất hẳn. Tem đang trong đội, thủ lĩnh hoặc đội thủ không ép được.</p>
          <div className="space-y-1.5">
            {fodderRows.map((r) => (
              <div key={r.k} data-testid={`feed-row-${r.k}`} className="flex items-center gap-2 rounded-xl bg-white/5 px-2.5 py-1.5">
                <ElementIcon element={r.def.element} size={20} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{r.def.name} <span className="text-amber-300">{RANK_LABEL[r.def.rarity]}</span> {gradeStars(r.gr.grade)}</span>
                  <span className="block text-[11px] text-white/60">Có thể ép x{r.available}{r.def.element === main.element ? ' · cùng hệ +50%' : ''}</span>
                </span>
                <span className="shrink-0 text-xs font-black text-emerald-300">+{r.points} điểm</span>
                {stepper(r.k, r.available)}
              </div>
            ))}
            {matRows.map((r) => (
              <div key={r.k} data-testid={`feed-row-${r.k}`} className="flex items-center gap-2 rounded-xl bg-white/5 px-2.5 py-1.5">
                <MaterialIcon element={r.m.materialElement} size={22} className="mx-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{r.m.name}</span>
                  <span className="block text-[11px] text-white/60">Có thể ép x{r.available} · miễn phí xu</span>
                </span>
                <span className="shrink-0 text-xs font-black text-emerald-300">+{r.points} điểm</span>
                {stepper(r.k, r.available)}
              </div>
            ))}
            {fodderRows.length === 0 && matRows.length === 0 ? (
              <p className="py-3 text-center text-sm text-white/70">Không có tem thừa để ép — mở gói tem hoặc gỡ tem khỏi đội trước.</p>
            ) : null}
          </div>
          <div className="mt-3 rounded-xl bg-violet-500/15 px-3 py-2 text-sm font-bold">
            <p data-testid="feed-preview">Nhận +{totalPoints} điểm{coinsCost ? ` · phí ${coinsCost} xu` : ''} → cường hóa +{previewLevel}{previewLevel < ENHANCE_MAX ? ` (điểm ${previewXp}/${enhanceXpNeeded(previewLevel)})` : ' tối đa'}</p>
            {state.coins < coinsCost ? <p className="mt-1 text-xs text-rose-300">Không đủ xu (đang có {fmt(state.coins)} xu).</p> : null}
          </div>
          <button data-testid="feed-confirm" disabled={!canConfirm}
            onClick={() => {
              g.feedEnhance(target.key, target.grade,
                Object.entries(picks).filter(([, n]) => n > 0).map(([k, n]) => ({ collKey: k, count: n })))
              onClose()
            }}
            className="mt-3 w-full nft-btn btn-jade disabled:opacity-40">
            Ép tem ngay
          </button>
        </div>
      </div>
    </div>
  )
}

/** Modal xem trước tiến hóa lên bậc (v97): chỉ số trước/sau, chi phí Ngọc
 *  nguyên liệu + xu, chiêu 2 mở khi lên SSR/UR. Không xác suất thất bại. */
function RarityEvolveModal({ state, g, defsMap, target, onClose }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  target: { key: string; grade: Grade }; onClose: () => void
}) {
  const def = defsMap[target.key]
  const next = NEXT_RARITY[def.rarity]
  if (!next) return null
  const cost = RARITY_EVOLVE_COST[next]!
  const nextDef = effectiveDef(def, next)
  const k = collKey(target.key, target.grade)
  const level = state.enhance[k] ?? 0
  const evolved = !!state.evolved[k]
  const m = gradeMult(target.grade) * enhanceMult(level) * (evolved ? 1.3 : 1)
  const stat = (d: StampDef) => ({
    hp: Math.round(d.hp * m), atk: Math.round(d.atk * m), def: Math.round(d.def * m),
  })
  const before = stat(def)
  const after = stat(nextDef)
  const matSame = materialFor(def.element)
  const matSameCount = state.collection[matKey(matSame.key)] ?? 0
  const matChaosCount = state.collection[matKey('ngoc-hon-mang')] ?? 0
  const can = level >= ENHANCE_MAX && state.coins >= cost.coins && state.gems >= cost.gems
    && matSameCount >= cost.matSame && matChaosCount >= cost.matChaos
  const costRow = (label: string, have: number, need: number) => (
    <p className={`flex justify-between text-sm font-bold ${have >= need ? 'text-white/85' : 'text-rose-300'}`}>
      <span>{label}</span><span>{have}/{need}</span>
    </p>
  )
  return (
    <div data-testid="rarity-evolve-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex items-start justify-between">
          <div>
            <p className="text-lg font-black leading-tight">Tiến hóa {def.name} lên {RANK_LABEL[next]}</p>
            <p className="mt-1 text-xs text-white/70">Giữ sao {gradeStars(target.grade)}, cường hóa +{level} và trang bị · không xác suất thất bại</p>
          </div>
          <button data-testid="rarity-evolve-close" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
          <div className="flex items-center justify-center gap-3">
            <div className="w-28"><NftSlot rarity={def.rarity}><StampCard def={def} grade={target.grade} compact enhanceLevel={level} evolved={evolved} /></NftSlot></div>
            <ArrowUp size={22} className="rotate-90 text-amber-300" />
            <div className="w-28"><NftSlot rarity={next}><StampCard def={nextDef} grade={target.grade} compact enhanceLevel={level} evolved={evolved} /></NftSlot></div>
          </div>
          <div data-testid="rarity-evolve-stats" className="mt-3 space-y-1 rounded-xl bg-white/5 px-3 py-2 text-sm font-bold">
            <p className="flex justify-between"><span>HP</span><span>{before.hp} → <b className="text-emerald-300">{after.hp}</b></span></p>
            <p className="flex justify-between"><span>Công</span><span>{before.atk} → <b className="text-emerald-300">{after.atk}</b></span></p>
            <p className="flex justify-between"><span>Thủ</span><span>{before.def} → <b className="text-emerald-300">{after.def}</b></span></p>
            {nextDef.skill2Name && !def.skill2Name ? (
              <p className="pt-1 text-xs text-amber-200">Mở hệ phụ {ELEMENT_LABEL[nextDef.element2!]} + chiêu 2: <b>{nextDef.skill2Name}</b> ({nextDef.energyCost}⚡)</p>
            ) : null}
          </div>
          <div className="mt-3 space-y-1 rounded-xl bg-violet-500/15 px-3 py-2">
            {costRow(`${matSame.name} (Ngọc hệ ${ELEMENT_LABEL[def.element]})`, matSameCount, cost.matSame)}
            {costRow('Ngọc Hỗn Mang', matChaosCount, cost.matChaos)}
            {costRow('Xu', state.coins, cost.coins)}
            {cost.gems ? costRow('Ngọc', state.gems, cost.gems) : null}
          </div>
          <button data-testid="rarity-evolve-confirm" disabled={!can}
            onClick={() => { g.evolveRarity(target.key, target.grade); onClose() }}
            className="mt-3 w-full nft-btn btn-primary disabled:opacity-40">
            {level < ENHANCE_MAX ? `Cần cường hóa +${ENHANCE_MAX} (đang +${level})` : can ? `Tiến hóa lên ${RANK_LABEL[next]} ngay` : 'Chưa đủ nguyên liệu'}
          </button>
        </div>
      </div>
    </div>
  )
}
