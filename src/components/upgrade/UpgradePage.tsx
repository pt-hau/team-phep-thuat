import { useState, type ComponentProps } from 'react'
import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { fmt } from '../shared'
import { ELEMENT_LABEL, ENHANCE_BOTTLE_POINTS, ENHANCE_MAX, EVOLVE_MAT_CHAOS, EVOLVE_MAT_SAME, EVOLVE_MIN_ENHANCE, FEED_COINS_PER_STAMP, MATERIAL_LABEL, MATERIAL_STAMPS, MATERIAL_STAMP_MAP, NEXT_RARITY, RANK_LABEL, RARITY_EVOLVE_COST, SACRIFICE_COINS, effectiveDef, enhanceCost, hasAnimatedArt, enhanceMult, enhanceXpNeeded, evolveCost, feedMaterialPoints, feedPoints, gradeMult, gradeStars, matKey, materialFor, EQUIP_ENHANCE_MAX, EQUIP_INVENTORY_MAX, EQUIP_RARITY_COLOR, EQUIP_RARITY_LABEL, EQUIP_SLOT_ICON, EQUIP_SLOT_LABEL, equipBonusFor, equipEnhanceCost, equipItemBonus, equipName, equipSellCoins } from '../../data/stamps'
import type { EquipItem, GameState, Grade, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { ArrowRight, ArrowUp, CheckCircle2, Coins, FlaskConical, Gem, Hammer, Layers, Minus, Plus, Sparkles, Star, Swords, Wand2, X } from 'lucide-react'
import { reservedStampCounts } from '../../game/engine'
import { ElementIcon, MaterialIcon } from '../ElementIcon'

/** Thẻ trong ngữ cảnh nâng cấp (v134): tem có GIF hiện nhân vật idle
 *  chuyển động không viền (bỏ NftSlot), tem thường giữ thẻ tĩnh có viền. */
function UpgradeStampCard(props: ComponentProps<typeof StampCard>) {
  if (hasAnimatedArt(props.def.key)) return <StampCard {...props} framelessAnimated />
  return <NftSlot rarity={props.def.rarity}><StampCard {...props} /></NftSlot>
}

export function UpgradePage({ state, g, defsMap, ownedGroups, upgradeSub, onSubChange, onDetail }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  ownedGroups: { key: string; grade: Grade; count: number }[]
  upgradeSub: 'merge' | 'enhance' | 'equip'; onSubChange: (s: 'merge' | 'enhance' | 'equip') => void
  onDetail: (def: StampDef, grade: Grade) => void
}) {
  const [feedTarget, setFeedTarget] = useState<{ key: string; grade: Grade } | null>(null)
  const [previewTarget, setPreviewTarget] = useState<{ kind: 'enhance' | 'sacrifice' | 'evolve'; key: string; grade: Grade } | null>(null)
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
              <UpgradeStampCard def={def} grade={gr.grade} count={gr.count} compact onClick={() => onDetail(def, gr.grade)} />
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
          <UpgradeStampCard key={collKey(gr.key, gr.grade)} def={defsMap[gr.key]} grade={gr.grade} count={gr.count} onClick={() => onDetail(defsMap[gr.key], gr.grade)} />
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
      <p className="mb-3 text-sm text-white/70">Mỗi cấp tem +7% chỉ số (tối đa cấp {ENHANCE_MAX}): lên cấp bằng xu + đá, hiến Ngọc, hoặc <b>ép tem</b> lấy điểm (cùng hệ +50%). Tem cấp {ENHANCE_MAX} thì <b>tiến hóa lên bậc</b> N→R→SR→SSR→UR. Tiến hóa chiêu cần sao bậc 3 + tem cấp {EVOLVE_MIN_ENHANCE}.</p>
      <div className="mb-3 flex flex-wrap gap-2 text-sm font-bold">
        {(Object.keys(MATERIAL_LABEL) as (keyof typeof MATERIAL_LABEL)[]).map((k) => (
          <span key={k} className="nft-chip">{MATERIAL_LABEL[k]}: {state.materials[k]}</span>
        ))}
        {MATERIAL_STAMPS.map((m) => (
          <span key={m.key} className="nft-chip inline-flex items-center gap-1.5"><MaterialIcon element={m.materialElement} size={20} className="mx-0" />{m.name}: {state.collection[matKey(m.key)] ?? 0}</span>
        ))}
        <span className="nft-chip inline-flex items-center gap-1"><FlaskConical size={13} className="text-emerald-300" />Bình cường hóa: {state.enhanceBottles ?? 0}</span>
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
          const matSame = materialFor(def.element)
          const matSameCount = state.collection[matKey(matSame.key)] ?? 0
          const matChaosCount = state.collection[matKey('ngoc-hon-mang')] ?? 0
          const sacrificeMat = matSameCount > 0 ? matSame : MATERIAL_STAMP_MAP['ngoc-hon-mang']
          const evCost = evolveCost()
          return (
            <div key={k} className="nft-inner nft-inner-sm">
              <UpgradeStampCard def={def} grade={gr.grade} count={gr.count} compact enhanceLevel={level} evolved={evolved} onClick={() => onDetail(def, gr.grade)} />
              <p className="my-1.5 text-center text-xs text-white/70">Tem cấp {level}/{ENHANCE_MAX}{evolved ? ' · Tiến hóa chiêu ✦' : ''}</p>
              <div className="mb-1.5" data-testid={`xp-bar-${gr.key}-${gr.grade}`}>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-700"
                    style={{ width: level >= ENHANCE_MAX ? '100%' : `${Math.min(100, ((state.enhanceXp[k] ?? 0) / enhanceXpNeeded(level)) * 100)}%` }} />
                </div>
                <p className="mt-0.5 text-center text-[11px] font-black text-emerald-200/90">
                  {level >= ENHANCE_MAX
                    ? 'Điểm lên cấp: tối đa (cấp 10)'
                    : `Điểm lên cấp ${state.enhanceXp[k] ?? 0}/${enhanceXpNeeded(level)} · còn ${enhanceXpNeeded(level) - (state.enhanceXp[k] ?? 0)} điểm nữa lên cấp ${level + 1}`}
                </p>
              </div>
              <div className="flex gap-1.5">
                <button data-testid={`enhance-${gr.key}-${gr.grade}`} disabled={level >= ENHANCE_MAX} onClick={() => setPreviewTarget({ kind: 'enhance', key: gr.key, grade: gr.grade })}
                  className="flex-1 nft-btn btn-jade btn-sm disabled:opacity-40">
                  {level >= ENHANCE_MAX ? 'Tối đa' : <span className="inline-flex items-center gap-1">Cường hóa · {cost.coins} xu + <ElementIcon element={def.element} size={16} />{cost.chaos ? <> + <ElementIcon element="chaos" size={16} /></> : ''}</span>}
                </button>
              </div>
              <button data-testid={`sacrifice-${gr.key}-${gr.grade}`} disabled={level >= ENHANCE_MAX} onClick={() => setPreviewTarget({ kind: 'sacrifice', key: gr.key, grade: gr.grade })}
                className="mt-1.5 w-full nft-btn btn-primary btn-sm disabled:opacity-40">
                <span className="inline-flex items-center gap-1">Hiến <MaterialIcon element={sacrificeMat.materialElement} size={18} className="mx-0" /> +1 cấp · {SACRIFICE_COINS} xu</span>
              </button>
              <button data-testid={`feed-${gr.key}-${gr.grade}`} disabled={level >= ENHANCE_MAX} onClick={() => setFeedTarget({ key: gr.key, grade: gr.grade })}
                style={{ whiteSpace: 'normal' }}
                className="mt-1.5 w-full nft-btn btn-jade btn-sm disabled:opacity-40">
                <span className="flex flex-col items-center leading-tight">
                  <span className="inline-flex items-center gap-1"><Sparkles size={14} /> Ép tem lấy điểm</span>
                  <span className="text-[10px] font-bold opacity-80">tem thừa → điểm · cùng hệ +50%</span>
                </span>
              </button>
              <button data-testid={`evolve-${gr.key}-${gr.grade}`} disabled={evolved} onClick={() => setPreviewTarget({ kind: 'evolve', key: gr.key, grade: gr.grade })}
                className="mt-1.5 w-full nft-btn btn-fuchsia btn-sm disabled:opacity-40">
                {evolved ? 'Đã tiến hóa chiêu ✦' : gr.grade !== 3 ? 'Tiến hóa chiêu: cần sao 3' : level < EVOLVE_MIN_ENHANCE ? `Tiến hóa chiêu: cần tem cấp ${EVOLVE_MIN_ENHANCE}` : matSameCount < EVOLVE_MAT_SAME || matChaosCount < EVOLVE_MAT_CHAOS ? 'Tiến hóa chiêu: thiếu Ngọc' : `Tiến hóa chiêu · ${evCost.coins} xu + ${evCost.gems} ngọc`}
              </button>
              {NEXT_RARITY[def.rarity] ? (
                <button data-testid={`rarity-evolve-${gr.key}-${gr.grade}`} onClick={() => setRarityTarget({ key: gr.key, grade: gr.grade })}
                  className="mt-1.5 w-full nft-btn btn-primary btn-sm disabled:opacity-40">
                  <span className="inline-flex items-center gap-1"><ArrowUp size={14} /> {level < ENHANCE_MAX ? `Lên ${RANK_LABEL[NEXT_RARITY[def.rarity]!]}: cần tem cấp ${ENHANCE_MAX}` : `Tiến hóa lên ${RANK_LABEL[NEXT_RARITY[def.rarity]!]}`}</span>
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
      {previewTarget ? (
        <UpgradePreviewModal state={state} g={g} defsMap={defsMap}
          target={previewTarget} onClose={() => setPreviewTarget(null)} />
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
        Mỗi tem gắn 1 Vũ khí (+Công) + 1 Giáp (+HP/Thủ), cường hóa tối đa cấp {EQUIP_ENHANCE_MAX} — trần +12% Công/HP, +9,6% Thủ.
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
                      {equipName(item)}{item.level ? ` cấp ${item.level}` : ''} · {EQUIP_RARITY_LABEL[item.rarity]}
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
                  {EQUIP_SLOT_ICON[item.slot]} {equipName(item)}{item.level ? ` cấp ${item.level}` : ''} · {EQUIP_RARITY_LABEL[item.rarity]}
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
                    {cost ? <span className="inline-flex items-center gap-1">Cường hóa lên cấp {item.level + 1} · {cost.coins} xu{cost.chaos ? <> + 1 <ElementIcon element="chaos" size={15} /></> : ''}</span> : 'Cường hóa tối đa'}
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


/** Chỉ số hiển thị của tem theo sao/cường hóa/tiến hóa chiêu. */
function displayStats(def: StampDef, grade: Grade, level: number, evolved: boolean) {
  const m = gradeMult(grade) * enhanceMult(level) * (evolved ? 1.3 : 1)
  return { hp: Math.round(def.hp * m), atk: Math.round(def.atk * m), def: Math.round(def.def * m) }
}

interface MaterialCell { icon: React.ReactNode; label: string; have: number; need: number; unit?: string }

/** Hàng nguyên liệu sáng/xám (v104): đủ sáng viền vàng, thiếu xám mờ ghi
 *  thiếu bao nhiêu — như game gốc. */
function MaterialCells({ cells, testid }: { cells: MaterialCell[]; testid: string }) {
  return (
    <div data-testid={testid} className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
      {cells.map((c, i) => {
        const enough = c.have >= c.need
        return (
          <div key={i} data-testid={`${testid}-cell`} data-enough={enough}
            className={enough
              ? 'rounded-xl bg-amber-400/10 px-2.5 py-2 ring-1 ring-amber-300/70'
              : 'rounded-xl bg-white/[0.04] px-2.5 py-2 opacity-55 grayscale ring-1 ring-white/10'}>
            <p className="flex items-center gap-1.5 text-xs font-black leading-tight">{c.icon}<span className="min-w-0 truncate">{c.label}</span></p>
            <p className={`mt-0.5 text-xs font-bold ${enough ? 'text-emerald-300' : 'text-rose-300'}`}>
              Có {c.unit ? `${c.unit} ` : ''}{fmt(c.have)}/{fmt(c.need)}{enough ? ' ✓' : ` · thiếu ${fmt(c.need - c.have)}${c.unit ? ` ${c.unit}` : ''}`}
            </p>
          </div>
        )
      })}
    </div>
  )
}

/** Hai thẻ trước → sau + chỉ số tăng xanh (v104). */
function BeforeAfterCards({ before, after, grade, beforeLevel, afterLevel, beforeEvolved, afterEvolved, beforeLabel, afterLabel }: {
  before: StampDef; after: StampDef; grade: Grade
  beforeLevel: number; afterLevel: number; beforeEvolved: boolean; afterEvolved: boolean
  beforeLabel: string; afterLabel: string
}) {
  const b = displayStats(before, grade, beforeLevel, beforeEvolved)
  const a = displayStats(after, grade, afterLevel, afterEvolved)
  const row = (label: string, bv: number, av: number) => (
    <p className="flex justify-between text-sm font-bold"><span>{label}</span>
      <span>{fmt(bv)} → <b className={av > bv ? 'text-emerald-300' : ''}>{fmt(av)}</b>{av > bv ? <span className="text-emerald-300"> (+{fmt(av - bv)})</span> : null}</span></p>
  )
  return (
    <div>
      <div className="flex items-center justify-center gap-2 sm:gap-3">
        <div className="w-24 shrink-0 sm:w-28">
          <UpgradeStampCard def={before} grade={grade} compact enhanceLevel={beforeLevel} evolved={beforeEvolved} />
          <p className="mt-1 text-center text-[11px] font-black text-white/70">{beforeLabel}</p>
        </div>
        <ArrowRight size={22} className="shrink-0 text-amber-300" />
        <div className="w-24 shrink-0 sm:w-28">
          <UpgradeStampCard def={after} grade={grade} compact enhanceLevel={afterLevel} evolved={afterEvolved} />
          <p className="mt-1 text-center text-[11px] font-black text-emerald-300">{afterLabel}</p>
        </div>
      </div>
      <div data-testid="upgrade-preview-stats" className="mt-3 space-y-1 rounded-xl bg-white/5 px-3 py-2">
        {row('HP', b.hp, a.hp)}{row('Công', b.atk, a.atk)}{row('Thủ', b.def, a.def)}
      </div>
    </div>
  )
}


/** Chiêu hiện tại → chiêu sau tiến hóa (v104 bổ sung): tên, hệ số, năng
 *  lượng, mô tả; phần tăng màu xanh. Hệ số khớp engine (chiêu 1 của tem
 *  2 chiêu x0,72; hồi máu của Hồi sức x1,25; tiến hóa +0,4 chiêu 2). */
function SkillBeforeAfter({ def }: { def: StampDef }) {
  const effMult = (base: number, effect: string) => {
    let m = def.skill2Name ? base * 0.72 : base
    if (effect === 'heal' && def.role === 'healer') m *= 1.25
    return Math.round(m * 100) / 100
  }
  const beforeMult = effMult(def.skillMult, def.skillEffect)
  const afterMult = effMult(def.evolvedSkillMult ?? def.skillMult + 0.4, def.evolvedSkillEffect ?? def.skillEffect)
  const energy1 = def.energyCost1 ?? def.energyCost
  const fmtMult = (m: number) => `x${m.toFixed(2).replace(/0$/, '')}`
  return (
    <div data-testid="skill-before-after" className="mt-3 space-y-1.5">
      <p className="text-sm font-black">Chiêu sau tiến hóa</p>
      <div className="rounded-xl bg-white/5 px-3 py-2 text-sm">
        <p className="font-bold text-white/70">Hiện tại: {def.skillName} · {fmtMult(beforeMult)} · {energy1}⚡</p>
        <p className="text-xs text-white/55">{def.skillDesc}</p>
        <p className="mt-1.5 font-black">Sau tiến hóa: {def.evolvedSkillName ?? def.skillName} · <span className="text-emerald-300">{fmtMult(afterMult)} (+{fmtMult(afterMult - beforeMult).slice(1)})</span> · {energy1}⚡</p>
        <p className="text-xs text-emerald-200/80">{def.evolvedSkillDesc ?? def.skillDesc}</p>
        {def.skill2Name && def.skill2Mult ? (
          <p className="mt-1.5 font-bold">Chiêu 2 {def.skill2Name}: x{def.skill2Mult} → <span className="text-emerald-300">x{Math.round((def.skill2Mult + 0.4) * 10) / 10} (+0,4)</span> · {def.energyCost}⚡</p>
        ) : null}
        <p className="mt-1 text-xs font-bold text-amber-200">Chỉ số HP/Công/Thủ cũng +30% khi tiến hóa chiêu.</p>
      </div>
    </div>
  )
}

/** Modal xem trước nâng cấp thống nhất (v104): cường hóa xu+đá, hiến Ngọc,
 *  tiến hóa chiêu. Tem hiện tại → tem sau nâng cấp, nguyên liệu sáng/xám,
 *  đủ hết nút sáng, thiếu nút xám ghi thiếu gì. Xong hiện kết quả tại chỗ. */
function UpgradePreviewModal({ state, g, defsMap, target, onClose }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  target: { kind: 'enhance' | 'sacrifice' | 'evolve'; key: string; grade: Grade }
  onClose: () => void
}) {
  const def = defsMap[target.key]
  const k = collKey(target.key, target.grade)
  const level = state.enhance[k] ?? 0
  const evolved = !!state.evolved[k]
  const [done, setDone] = useState<string | null>(null)
  const matSame = materialFor(def.element)
  const matSameCount = state.collection[matKey(matSame.key)] ?? 0
  const matChaosCount = state.collection[matKey('ngoc-hon-mang')] ?? 0

  let title = ''
  let cells: MaterialCell[] = []
  let afterLevel = level
  let afterEvolved = evolved
  let confirmLabel = ''
  let resultText = ''
  let onConfirm = () => {}
  if (target.kind === 'enhance') {
    const cost = enhanceCost(level)
    title = `Cường hóa ${def.name}: cấp ${level} → cấp ${level + 1}`
    cells = [
      { icon: <Coins size={15} className="shrink-0 text-amber-400" />, label: 'Xu', have: state.coins, need: cost.coins },
      { icon: <ElementIcon element={def.element} size={18} />, label: MATERIAL_LABEL[def.element], have: state.materials[def.element], need: 1 },
      ...(cost.chaos ? [{ icon: <ElementIcon element="chaos" size={18} />, label: MATERIAL_LABEL.chaos, have: state.materials.chaos, need: cost.chaos }] : []),
    ]
    afterLevel = level + 1
    confirmLabel = `Cường hóa lên cấp ${level + 1} ngay`
    resultText = `Cường hóa thành công! ${def.name} đã lên cấp ${level + 1}, chỉ số +7%.`
    onConfirm = () => g.enhance(target.key, target.grade)
  } else if (target.kind === 'sacrifice') {
    const useSame = matSameCount > 0
    const mat = useSame ? matSame : MATERIAL_STAMP_MAP['ngoc-hon-mang']
    title = `Hiến Ngọc cho ${def.name}: cấp ${level} → cấp ${level + 1}`
    cells = [
      { icon: <MaterialIcon element={mat.materialElement} size={20} className="mx-0 shrink-0" />, label: mat.name, have: useSame ? matSameCount : matChaosCount, need: 1 },
      { icon: <Coins size={15} className="shrink-0 text-amber-400" />, label: 'Xu', have: state.coins, need: SACRIFICE_COINS },
    ]
    afterLevel = level + 1
    confirmLabel = `Hiến Ngọc, lên cấp ${level + 1} ngay`
    resultText = `Hiến Ngọc thành công! ${def.name} đã lên cấp ${level + 1}.`
    onConfirm = () => g.sacrificeEnhance(target.key, target.grade)
  } else {
    const cost = evolveCost()
    title = `Tiến hóa chiêu ${def.name}`
    cells = [
      { icon: <Star size={15} className="shrink-0 text-amber-300" />, label: 'Sao bậc 3', have: target.grade, need: 3 },
      { icon: <Hammer size={15} className="shrink-0 text-emerald-300" />, label: `Tem cấp ${EVOLVE_MIN_ENHANCE}`, unit: 'cấp', have: level, need: EVOLVE_MIN_ENHANCE },
      { icon: <MaterialIcon element={matSame.materialElement} size={20} className="mx-0 shrink-0" />, label: matSame.name, have: matSameCount, need: EVOLVE_MAT_SAME },
      { icon: <MaterialIcon element="chaos" size={20} className="mx-0 shrink-0" />, label: 'Ngọc Hỗn Mang', have: matChaosCount, need: EVOLVE_MAT_CHAOS },
      { icon: <Coins size={15} className="shrink-0 text-amber-400" />, label: 'Xu', have: state.coins, need: cost.coins },
      { icon: <Gem size={15} className="shrink-0 text-sky-400" />, label: 'Ngọc', have: state.gems, need: cost.gems },
      { icon: <ElementIcon element="chaos" size={18} />, label: MATERIAL_LABEL.chaos, have: state.materials.chaos, need: cost.chaos },
    ]
    afterEvolved = true
    confirmLabel = 'Tiến hóa chiêu ngay'
    resultText = `Tiến hóa chiêu thành công! ${def.name} chỉ số +30%, chiêu mạnh hơn.`
    onConfirm = () => g.evolve(target.key, target.grade)
  }
  const missing = cells.filter((c) => c.have < c.need)
  const can = missing.length === 0 && !done

  return (
    <div data-testid="upgrade-preview-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex items-start justify-between">
          <div>
            <p className="text-lg font-black leading-tight">{title}</p>
            <p className="mt-1 text-xs text-white/70">Nguyên liệu đủ sẽ sáng viền vàng, thiếu sẽ xám và ghi thiếu bao nhiêu.</p>
          </div>
          <button data-testid="upgrade-preview-close" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
          {done ? (
            <>
              <p data-testid="upgrade-preview-result" className="flex items-start gap-2 rounded-xl bg-emerald-500/20 px-3 py-3 text-base font-black text-emerald-100 ring-1 ring-emerald-300/50">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-300" />{done}
              </p>
              <button data-testid="upgrade-preview-done" onClick={onClose} className="mt-3 w-full nft-btn btn-primary">Xong, đóng</button>
            </>
          ) : (
            <>
              <BeforeAfterCards before={def} after={def} grade={target.grade}
                beforeLevel={level} afterLevel={afterLevel}
                beforeEvolved={evolved} afterEvolved={afterEvolved}
                beforeLabel={`Hiện tại · Cấp ${level}${evolved ? ' ✦' : ''}`}
                afterLabel={`Sau nâng cấp · Cấp ${afterLevel}${afterEvolved ? ' ✦' : ''}`} />
              {target.kind === 'evolve' ? <SkillBeforeAfter def={def} /> : null}
              <p className="mb-1.5 mt-3 text-sm font-black">Nguyên liệu cần</p>
              <MaterialCells cells={cells} testid="upgrade-preview-materials" />
              <button data-testid="upgrade-preview-confirm" disabled={!can}
                onClick={() => { onConfirm(); setDone(resultText) }}
                className="mt-3 w-full nft-btn btn-jade disabled:opacity-40">
                {can ? confirmLabel : `Thiếu: ${missing.map((c) => c.label).join(', ')}`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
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
  const [result, setResult] = useState<string | null>(null)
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
  totalPoints += ENHANCE_BOTTLE_POINTS * (picks.bottle ?? 0)
  const coinsCost = stampCount * FEED_COINS_PER_STAMP
  let previewLevel = level
  let previewXp = xp + totalPoints
  while (previewLevel < ENHANCE_MAX && previewXp >= enhanceXpNeeded(previewLevel)) {
    previewXp -= enhanceXpNeeded(previewLevel)
    previewLevel += 1
  }
  if (previewLevel >= ENHANCE_MAX) previewXp = 0
  const canConfirm = totalPoints > 0 && state.coins >= coinsCost && level < ENHANCE_MAX

  /** Chọn nhanh (v103): ưu tiên tem thừa cùng hệ, Ngọc cùng hệ, bình cường
   *  hóa, Ngọc Hỗn Mang, rồi tem khác hệ — chọn vừa đủ điểm lên cấp sau
   *  (không đủ thì chọn hết phần ưu tiên). */
  const quickPick = () => {
    if (level >= ENHANCE_MAX) return
    const needed = enhanceXpNeeded(level) - xp
    const candidates: { k: string; available: number; points: number }[] = [
      ...fodderRows.filter((r) => r.def.element === main.element),
      ...matRows.filter((r) => r.m.materialElement === main.element),
      ...((state.enhanceBottles ?? 0) > 0 ? [{ k: 'bottle', available: state.enhanceBottles ?? 0, points: ENHANCE_BOTTLE_POINTS }] : []),
      ...matRows.filter((r) => r.m.materialElement === 'chaos'),
      ...fodderRows.filter((r) => r.def.element !== main.element),
      ...matRows.filter((r) => r.m.materialElement !== main.element && r.m.materialElement !== 'chaos'),
    ]
    const next: Record<string, number> = {}
    let got = 0
    for (const c of candidates) {
      if (got >= needed) break
      const n = Math.min(c.available, Math.ceil((needed - got) / c.points))
      if (n > 0) { next[c.k] = n; got += n * c.points }
    }
    setResult(null)
    setPicks(next)
  }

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
            <p className="mt-1 text-xs text-white/70">Tem cấp {level}/{ENHANCE_MAX} · điểm lên cấp {xp}/{level < ENHANCE_MAX ? enhanceXpNeeded(level) : '—'} · cùng hệ +50% điểm, Tanker/Quỷ +25%</p>
          </div>
          <button data-testid="feed-close" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
          <p className="mb-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-bold leading-relaxed text-emerald-100">
            Cách dùng: bấm + để chọn tem thừa / Ngọc / bình cường hóa, đủ điểm là {main.name} lên cấp tem.
            Cùng hệ +50% điểm. Tem đã chọn sẽ mất hẳn; tem trong đội/thủ lĩnh/đội thủ không ép được.
          </p>
          <div className="mb-2 flex gap-1.5">
            <button data-testid="feed-quick-pick" onClick={quickPick} disabled={level >= ENHANCE_MAX}
              className="flex-1 nft-btn btn-primary btn-sm disabled:opacity-40">
              <span className="inline-flex items-center gap-1"><Wand2 size={14} /> Chọn nhanh tới cấp sau (ưu tiên cùng hệ)</span>
            </button>
            <button data-testid="feed-clear-picks" onClick={() => { setPicks({}); setResult(null) }} className="nft-btn btn-ghost btn-sm">Bỏ chọn</button>
          </div>
          <BeforeAfterCards before={main} after={main} grade={target.grade}
            beforeLevel={level} afterLevel={previewLevel}
            beforeEvolved={!!state.evolved[mainKey]} afterEvolved={!!state.evolved[mainKey]}
            beforeLabel={`Hiện tại · Cấp ${level} · ${xp} điểm`}
            afterLabel={totalPoints > 0 ? `Sau khi ép · Cấp ${previewLevel} · ${previewXp} điểm` : 'Chọn nguyên liệu để xem'} />
          <p className="mb-1.5 mt-3 text-sm font-black">Nguyên liệu đã chọn</p>
          {totalPoints > 0 ? (
            <MaterialCells testid="feed-materials" cells={[
              ...fodderRows.filter((r) => (picks[r.k] ?? 0) > 0).map((r) => ({
                icon: <ElementIcon element={r.def.element} size={18} />, label: r.def.name, have: picks[r.k] ?? 0, need: picks[r.k] ?? 0,
              })),
              ...matRows.filter((r) => (picks[r.k] ?? 0) > 0).map((r) => ({
                icon: <MaterialIcon element={r.m.materialElement} size={20} className="mx-0 shrink-0" />, label: r.m.name, have: picks[r.k] ?? 0, need: picks[r.k] ?? 0,
              })),
              ...((picks.bottle ?? 0) > 0 ? [{ icon: <FlaskConical size={15} className="shrink-0 text-emerald-300" />, label: 'Bình cường hóa', have: picks.bottle ?? 0, need: picks.bottle ?? 0 }] : []),
              ...(coinsCost > 0 ? [{ icon: <Coins size={15} className="shrink-0 text-amber-400" />, label: 'Xu phí ép', have: state.coins, need: coinsCost }] : []),
            ]} />
          ) : (
            <div data-testid="feed-materials" className="rounded-xl bg-white/[0.04] px-3 py-2 text-sm font-bold text-white/50 opacity-70 grayscale ring-1 ring-white/10">
              Chưa chọn nguyên liệu — bấm + ở danh sách dưới hoặc Chọn nhanh.
            </div>
          )}
          {result ? (
            <p data-testid="feed-result" className="mb-2 flex items-start gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-sm font-black text-emerald-100 ring-1 ring-emerald-300/50">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-300" />{result}
            </p>
          ) : null}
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
            {(state.enhanceBottles ?? 0) > 0 ? (
              <div data-testid="feed-row-bottle" className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-2.5 py-1.5 ring-1 ring-emerald-300/25">
                <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md bg-emerald-500/25 text-emerald-200"><FlaskConical size={15} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">Bình cường hóa</span>
                  <span className="block text-[11px] text-white/60">Có thể ép x{state.enhanceBottles} · mọi hệ · miễn phí xu · săn ở Rừng huyền bí</span>
                </span>
                <span className="shrink-0 text-xs font-black text-emerald-300">+{ENHANCE_BOTTLE_POINTS} điểm</span>
                {stepper('bottle', state.enhanceBottles ?? 0)}
              </div>
            ) : null}
            {fodderRows.length === 0 && matRows.length === 0 && (state.enhanceBottles ?? 0) === 0 ? (
              <p className="py-3 text-center text-sm text-white/70">Không có tem thừa để ép — mở gói tem hoặc gỡ tem khỏi đội trước.</p>
            ) : null}
          </div>
          <div className="mt-3 rounded-xl bg-violet-500/15 px-3 py-2 text-sm font-bold">
            <p data-testid="feed-preview">Nhận +{totalPoints} điểm{coinsCost ? ` · phí ${coinsCost} xu` : ''} → tem cấp {previewLevel}{previewLevel < ENHANCE_MAX ? ` (điểm ${previewXp}/${enhanceXpNeeded(previewLevel)})` : ' tối đa'}</p>
            {state.coins < coinsCost ? <p className="mt-1 text-xs text-rose-300">Không đủ xu (đang có {fmt(state.coins)} xu).</p> : null}
          </div>
          <button data-testid="feed-confirm" disabled={!canConfirm}
            onClick={() => {
              g.feedEnhance(target.key, target.grade,
                Object.entries(picks).filter(([, n]) => n > 0).map(([k, n]) => ({ collKey: k, count: n })))
              setResult(previewLevel > level
                ? `Ép thành công! Nhận +${totalPoints} điểm, ${main.name} lên cấp ${level} → cấp ${previewLevel}${previewLevel < ENHANCE_MAX ? ` (điểm ${previewXp}/${enhanceXpNeeded(previewLevel)})` : ' tối đa'}.`
                : `Ép thành công! Nhận +${totalPoints} điểm, ${main.name} đang ${previewXp}/${enhanceXpNeeded(previewLevel)} điểm — còn ${enhanceXpNeeded(previewLevel) - previewXp} điểm nữa lên cấp ${previewLevel + 1}.`)
              setPicks({})
            }}
            className="mt-3 w-full nft-btn btn-jade disabled:opacity-40">
            Ép tem ngay
          </button>
          {result ? <button data-testid="feed-done" onClick={onClose} className="mt-1.5 w-full nft-btn btn-ghost">Xong, đóng</button> : null}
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
  const [done, setDone] = useState<string | null>(null)
  const next = NEXT_RARITY[def.rarity]
  if (done) {
    return (
      <div data-testid="rarity-evolve-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
        <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
          <p data-testid="rarity-evolve-result" className="flex items-start gap-2 rounded-xl bg-emerald-500/20 px-3 py-3 text-base font-black text-emerald-100 ring-1 ring-emerald-300/50">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-300" />{done}
          </p>
          <button data-testid="rarity-evolve-done" onClick={onClose} className="mt-3 w-full nft-btn btn-primary">Xong, đóng</button>
        </div>
      </div>
    )
  }
  if (!next) return null
  const cost = RARITY_EVOLVE_COST[next]!
  const nextDef = effectiveDef(def, next)
  const k = collKey(target.key, target.grade)
  const level = state.enhance[k] ?? 0
  const evolved = !!state.evolved[k]
  const matSame = materialFor(def.element)
  const matSameCount = state.collection[matKey(matSame.key)] ?? 0
  const matChaosCount = state.collection[matKey('ngoc-hon-mang')] ?? 0
  const can = level >= ENHANCE_MAX && state.coins >= cost.coins && state.gems >= cost.gems
    && matSameCount >= cost.matSame && matChaosCount >= cost.matChaos
  return (
    <div data-testid="rarity-evolve-modal" className="modal-shell absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="modal-card modal-pop nft-panel nft-panel-roomy w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex items-start justify-between">
          <div>
            <p className="text-lg font-black leading-tight">Tiến hóa {def.name} lên {RANK_LABEL[next]}</p>
            <p className="mt-1 text-xs text-white/70">Giữ sao {gradeStars(target.grade)}, cấp tem {level} và trang bị · không xác suất thất bại</p>
          </div>
          <button data-testid="rarity-evolve-close" onClick={onClose} className="nft-btn btn-ghost btn-icon"><X className="h-4 w-4" /></button>
        </div>
        <div className="modal-body scroll-thin">
          <BeforeAfterCards before={def} after={nextDef} grade={target.grade}
            beforeLevel={level} afterLevel={level}
            beforeEvolved={evolved} afterEvolved={evolved}
            beforeLabel={`Hiện tại · ${RANK_LABEL[def.rarity]} cấp ${level}`}
            afterLabel={`Sau tiến hóa · ${RANK_LABEL[next]} cấp ${level}`} />
          {nextDef.skill2Name && !def.skill2Name ? (
            <p className="mt-2 rounded-xl bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-200 ring-1 ring-amber-300/40">Mở hệ phụ {ELEMENT_LABEL[nextDef.element2!]} + chiêu 2: <b>{nextDef.skill2Name}</b> ({nextDef.energyCost}⚡)</p>
          ) : null}
          <p className="mb-1.5 mt-3 text-sm font-black">Nguyên liệu cần</p>
          <MaterialCells testid="rarity-evolve-materials" cells={[
            { icon: <Hammer size={15} className="shrink-0 text-emerald-300" />, label: `Tem cấp ${ENHANCE_MAX}`, unit: 'cấp', have: level, need: ENHANCE_MAX },
            { icon: <MaterialIcon element={matSame.materialElement} size={20} className="mx-0 shrink-0" />, label: matSame.name, have: matSameCount, need: cost.matSame },
            { icon: <MaterialIcon element="chaos" size={20} className="mx-0 shrink-0" />, label: 'Ngọc Hỗn Mang', have: matChaosCount, need: cost.matChaos },
            { icon: <Coins size={15} className="shrink-0 text-amber-400" />, label: 'Xu', have: state.coins, need: cost.coins },
            ...(cost.gems ? [{ icon: <Gem size={15} className="shrink-0 text-sky-400" />, label: 'Ngọc', have: state.gems, need: cost.gems }] : []),
          ]} />
          <button data-testid="rarity-evolve-confirm" disabled={!can}
            onClick={() => {
              g.evolveRarity(target.key, target.grade)
              setDone(`Tiến hóa bậc thành công! ${def.name} đã lên ${RANK_LABEL[next]}${next === 'purple' || next === 'orange' ? ', mở hệ phụ + chiêu 2' : ''}.`)
            }}
            className="mt-3 w-full nft-btn btn-primary disabled:opacity-40">
            {can ? `Tiến hóa lên ${RANK_LABEL[next]} ngay` : `Thiếu: ${[
              ...(level < ENHANCE_MAX ? [`tem cấp ${ENHANCE_MAX}`] : []),
              ...(matSameCount < cost.matSame ? [matSame.name] : []),
              ...(matChaosCount < cost.matChaos ? ['Ngọc Hỗn Mang'] : []),
              ...(state.coins < cost.coins ? ['xu'] : []),
              ...(state.gems < cost.gems ? ['ngọc'] : []),
            ].join(', ')}`}
          </button>
        </div>
      </div>
    </div>
  )
}
