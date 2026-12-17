import { StampCard } from '../StampCard'
import { Camera, Wand2 } from 'lucide-react'
import { ElementIcon } from '../ElementIcon'
import { NftSlot } from '../NftSlot'
import {
  CUSTOM_BUDGET, CUSTOM_GRADIENTS, CUSTOM_MAX, CUSTOM_SPD_MIN,
  ELEMENT_LABEL, RANK_LABEL, RARITY_LABEL, RARITY_ORDER, ROLE_LABEL,
  customPoints, customSkillCap, customSkillDesc,
} from '../../data/stamps'
import type { Element, GameState, Grade, Rarity, Role, SkillEffect, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { useMemo, useState } from 'react'

/** v94 — hình mặc định cho tem tự tạo: icon vẽ bobkingg (CC0) có sẵn
 *  trong public/icons, thay hàng chọn emoji cũ. Tem cũ dùng emoji vẫn
 *  hiện bình thường (emoji giữ làm fallback khi thiếu file). */
const CUSTOM_ART_PRESETS = [
  'icons/hoa-long.png', 'icons/thuy-long.png', 'icons/loi-than.png', 'icons/ky-lan-bong-toi.png',
  'icons/phuong-hoang.png', 'icons/quy-vuc-sau.png', 'icons/than-ho-loi.png', 'icons/bang-ma.png',
  'icons/hoa-ho-ly.png', 'icons/gau-bang.png', 'icons/ong-vang.png', 'icons/cua-da.png',
]

/** Chỉ số mặc định khi đổi bậc: chia ngân sách HP 45% · Công 35% · Thủ 20%, kẹp trong trần. */
function defaultStats(rarity: Rarity): { hp: number; atk: number; def: number; spd: number } {
  const b = CUSTOM_BUDGET[rarity]
  const clamp = (v: number, [lo, hi]: [number, number]) => Math.max(lo, Math.min(hi, Math.floor(v)))
  return {
    hp: clamp(b.points * 0.45 * 3.2, b.hp),
    atk: clamp((b.points * 0.35) / 1.7, b.atk),
    def: clamp((b.points * 0.2) / 1.9, b.def),
    spd: Math.min(12, b.spdCap),
  }
}

/** Ảnh upload: cắt vuông giữa ảnh, thu về tối đa 256×256, nén JPEG tới khi ≤ ~60KB
 *  để lưu vừa trong save (localStorage + đồng bộ đám mây). */
async function processImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image()
      im.onload = () => resolve(im)
      im.onerror = () => reject(new Error('bad image'))
      im.src = url
    })
    let data = ''
    for (const [size, quality] of [[256, 0.82], [256, 0.65], [192, 0.6], [160, 0.55]] as const) {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) break
      const side = Math.min(img.naturalWidth, img.naturalHeight)
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size)
      data = canvas.toDataURL('image/jpeg', quality)
      if (data.length <= 60000) break
    }
    return data
  } finally {
    URL.revokeObjectURL(url)
  }
}

const SKILL_LABEL: Record<SkillEffect, string> = {
  damage: 'Sát thương', heal: 'Hồi máu', shield: 'Khiên', stun: 'Choáng', burn: 'Đốt', drain: 'Hút máu',
}

/**
 * Tab Tạo tem (v38): upload ảnh cá nhân + tự chia điểm HP/Công/Thủ theo ngân
 * sách điểm từng bậc (Điểm = HP/3,2 + Công×1,7 + Thủ×1,9, tính sau nội tại
 * lớp) — tem tự tạo tối ưu nhất cũng chỉ ngang tem mẫu cùng bậc. Giá tạo và
 * giá mua thêm bản sao (để ghép bậc) theo bậc: 300/600/1.200/2.500/5.000 xu.
 */
export function MakerSection({ state, g, onDetail }: { state: GameState; g: GameApi; onDetail: (def: StampDef, grade: Grade) => void }) {
  const [name, setName] = useState('')
  const [element, setElement] = useState<Element>('water')
  const [role, setRole] = useState<Role>('human')
  const [rarity, setRarity] = useState<Rarity>('green')
  const [presetArt, setPresetArt] = useState(CUSTOM_ART_PRESETS[0])
  const [gradient, setGradient] = useState(CUSTOM_GRADIENTS[0])
  const [skillEffect, setSkillEffect] = useState<SkillEffect>('damage')
  const [skillName, setSkillName] = useState('Kỹ Năng Mới')
  const [stats, setStats] = useState(() => defaultStats('green'))
  const [energyCost, setEnergyCost] = useState(CUSTOM_BUDGET.green.energyCost)
  const [skillMult, setSkillMult] = useState(() => customSkillCap('damage', 'green', CUSTOM_BUDGET.green.energyCost))
  const [art, setArt] = useState<string | undefined>(undefined)
  const [artError, setArtError] = useState('')

  const budget = CUSTOM_BUDGET[rarity]
  const points = customPoints(stats.hp, stats.atk, stats.def)
  const remaining = budget.points - points
  const cap = customSkillCap(skillEffect, rarity, energyCost)

  const preview: StampDef = useMemo(() => ({
    key: 'preview', name: name.trim() || 'Tem Mới', element, role, rarity, emoji: '🧙', gradient, art: art ?? presetArt,
    hp: stats.hp, atk: stats.atk, def: stats.def, spd: stats.spd,
    skillName, skillDesc: customSkillDesc(skillEffect, skillMult), skillEffect, skillMult, energyCost,
    isCustom: true,
  }), [name, element, role, rarity, gradient, art, presetArt, stats, skillName, skillEffect, skillMult, energyCost])

  /** Đổi bậc: đặt lại chỉ số/cost/hệ số theo ngân sách bậc mới. */
  const changeRarity = (r: Rarity) => {
    setRarity(r)
    setStats(defaultStats(r))
    setEnergyCost(CUSTOM_BUDGET[r].energyCost)
    setSkillMult(customSkillCap(skillEffect, r, CUSTOM_BUDGET[r].energyCost))
  }
  const changeEffect = (ef: SkillEffect) => {
    setSkillEffect(ef)
    setSkillMult(customSkillCap(ef, rarity, energyCost))
  }
  const changeCost = (cost: number) => {
    setEnergyCost(cost)
    setSkillMult((m) => Math.min(m, customSkillCap(skillEffect, rarity, cost)))
  }

  /** Kéo thanh trượt 1 chỉ số: kẹp trong trần và không vượt ngân sách điểm. */
  const setStat = (field: 'hp' | 'atk' | 'def' | 'spd', value: number) => {
    setStats((prev) => {
      if (field === 'spd') return { ...prev, spd: Math.max(CUSTOM_SPD_MIN, Math.min(budget.spdCap, value)) }
      const [lo, hi] = budget[field]
      const weight = field === 'hp' ? 1 / 3.2 : field === 'atk' ? 1.7 : 1.9
      const others = customPoints(prev.hp, prev.atk, prev.def) - prev[field] * weight
      const maxByBudget = Math.floor((budget.points - others) / weight)
      return { ...prev, [field]: Math.max(lo, Math.min(hi, maxByBudget, value)) }
    })
  }

  const onUpload = async (file: File | undefined) => {
    if (!file) return
    setArtError('')
    if (!file.type.startsWith('image/')) { setArtError('File không phải ảnh.'); return }
    if (file.size > 10 * 1024 * 1024) { setArtError('Ảnh quá lớn (tối đa 10MB).'); return }
    try {
      const data = await processImage(file)
      if (!data) throw new Error('empty')
      setArt(data)
    } catch {
      setArtError('Không đọc được ảnh này, thử ảnh khác nhé.')
    }
  }

  const inUse = (key: string) => [...state.team, ...state.defenseTeam].some((s) => s?.key === key) || state.leader?.key === key
  const canCreate = !!name.trim() && state.coins >= budget.price && state.customStamps.length < CUSTOM_MAX && remaining >= -0.01

  const sliderRow = (field: 'hp' | 'atk' | 'def' | 'spd', label: string, min: number, max: number) => (
    <div className="mb-2 flex items-center gap-2">
      <span className="w-16 shrink-0 text-xs font-bold text-white/70">{label}</span>
      <input data-testid={`maker-stat-${field}`} type="range" min={min} max={max} step={1} value={stats[field]}
        onChange={(e) => setStat(field, Number(e.target.value))}
        className="min-w-0 flex-1 accent-violet-400" />
      <span className="w-10 shrink-0 text-right text-sm font-black">{stats[field]}</span>
      <span className="w-16 shrink-0 text-[10px] text-white/65">trần {min}–{max}</span>
    </div>
  )

  return (
    <section className="nft-panel p-3">
      <div className="mb-1 flex items-center gap-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><Wand2 size={19} /></span><h2 className="text-lg font-black">Tự tạo tem</h2></div>
      <p className="mb-3 text-sm text-white/70">
        Tự chọn ảnh, hệ, lớp, kỹ năng và chia điểm chỉ số theo ngân sách từng bậc — tem tự tạo mạnh ngang tem mẫu cùng bậc, không vượt trội.
        Xếp đội/cường hóa/tiến hóa/ra trận như tem thường, mua thêm bản sao để ghép bậc. Tối đa {CUSTOM_MAX} tem.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="nft-inner">
          <label className="mb-1 block text-xs font-bold text-white/70">Tên tem</label>
          <input data-testid="maker-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Ví dụ: Rồng Bóng Đêm"
            className="mb-3 w-full nft-input" />
          <label className="mb-1 block text-xs font-bold text-white/70">Tên kỹ năng</label>
          <input data-testid="maker-skill-name" value={skillName} onChange={(e) => setSkillName(e.target.value)} maxLength={24}
            className="mb-3 w-full nft-input" />
          <p className="mb-1 text-xs font-bold text-white/70">Hệ</p>
          <div className="mb-3 flex gap-1.5">
            {(['water', 'fire', 'lightning'] as const).map((e) => (
              <button key={e} data-testid={`maker-element-${e}`} onClick={() => setElement(e)}
                className={`compact-choice inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-bold ring-1 ${element === e ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}><ElementIcon element={e} size={20} /> {ELEMENT_LABEL[e]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Lớp</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(['human', 'tanker', 'demon', 'god', 'healer'] as const).map((r) => (
              <button key={r} data-testid={`maker-role-${r}`} onClick={() => setRole(r)}
                className={`compact-choice rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${role === r ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{ROLE_LABEL[r]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Độ hiếm (ngân sách điểm · giá tạo)</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {RARITY_ORDER.map((r) => (
              <button key={r} data-testid={`maker-rarity-${r}`} onClick={() => changeRarity(r)}
                className={`compact-choice rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${rarity === r ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>
                {RANK_LABEL[r]} · {RARITY_LABEL[r]} · {CUSTOM_BUDGET[r].points}đ · {CUSTOM_BUDGET[r].price.toLocaleString('vi-VN')} xu
              </button>
            ))}
          </div>

          <div className="mb-3 rounded-xl bg-white/5 p-2.5 ring-1 ring-white/10">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-white/70">Ngân sách điểm {RANK_LABEL[rarity]}</p>
              <p data-testid="maker-points" className={`text-xs font-black ${remaining < 0.5 ? 'text-amber-300' : 'text-emerald-300'}`}>
                Đã dùng {points.toFixed(1)} / {budget.points} · còn {Math.max(0, remaining).toFixed(1)}
              </p>
            </div>
            <div className="mb-2.5 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300 transition-all"
                style={{ width: `${Math.min(100, (points / budget.points) * 100)}%` }} />
            </div>
            {sliderRow('hp', 'HP', budget.hp[0], budget.hp[1])}
            {sliderRow('atk', 'Công', budget.atk[0], budget.atk[1])}
            {sliderRow('def', 'Thủ', budget.def[0], budget.def[1])}
            {sliderRow('spd', 'Tốc', CUSTOM_SPD_MIN, budget.spdCap)}
            <p className="text-[11px] text-white/70">Điểm = HP/3,2 + Công×1,7 + Thủ×1,9 (chỉ số sau nội tại lớp, đúng số trong trận). Kéo thanh trượt không vượt được ngân sách và trần từng chỉ số.</p>
          </div>

          <p className="mb-1 text-xs font-bold text-white/70">Kỹ năng</p>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {(Object.keys(SKILL_LABEL) as SkillEffect[]).map((ef) => (
              <button key={ef} data-testid={`maker-skill-${ef}`} onClick={() => changeEffect(ef)}
                className={`compact-choice rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${skillEffect === ef ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>
                {SKILL_LABEL[ef]}
              </button>
            ))}
          </div>
          <div className="mb-2 flex items-center gap-2">
            <span className="w-16 shrink-0 text-xs font-bold text-white/70">Hệ số chiêu</span>
            <input data-testid="maker-skill-mult" type="range" min={0.5} max={cap} step={0.05} value={skillMult}
              onChange={(e) => setSkillMult(Math.min(cap, Number(e.target.value)))}
              className="min-w-0 flex-1 accent-violet-400" />
            <span className="w-10 shrink-0 text-right text-sm font-black">×{skillMult.toFixed(2)}</span>
            <span className="w-16 shrink-0 text-[10px] text-white/65">trần ×{cap.toFixed(2)}</span>
          </div>
          <div className="mb-3 flex items-center gap-1.5">
            <span className="w-16 shrink-0 text-xs font-bold text-white/70">Năng lượng</span>
            <button data-testid="maker-cost-default" onClick={() => changeCost(budget.energyCost)}
              className={`compact-choice rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${energyCost === budget.energyCost ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>
              {budget.energyCost}⚡
            </button>
            {budget.altEnergyCost ? (
              <button data-testid="maker-cost-alt" onClick={() => changeCost(budget.altEnergyCost!)}
                className={`compact-choice rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${energyCost === budget.altEnergyCost ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>
                {budget.altEnergyCost}⚡ (trần hệ số −0,2)
              </button>
            ) : null}
            <span className="text-[11px] text-white/70">Chiêu tiến hóa: ×{(cap + 0.6).toFixed(2)}</span>
          </div>

          <p className="mb-1 text-xs font-bold text-white/70">Ảnh cá nhân (tùy chọn)</p>
          <div className="mb-1 flex items-center gap-2">
            <label className="compact-choice cursor-pointer rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/20 hover:bg-white/20">
              <span className="inline-flex items-center gap-1.5"><Camera size={15} />Chọn ảnh từ máy</span>
              <input data-testid="maker-upload" type="file" accept="image/*" className="hidden"
                onChange={(e) => { void onUpload(e.target.files?.[0]); e.target.value = '' }} />
            </label>
            {art ? (
              <>
                <img src={art} alt="Ảnh tem tự tạo" className="h-9 w-9 rounded-lg object-cover ring-1 ring-white/30" />
                <button data-testid="maker-upload-remove" onClick={() => setArt(undefined)}
                  className="compact-choice rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold ring-1 ring-white/20">Bỏ ảnh</button>
              </>
            ) : null}
          </div>
          <p className="mb-3 text-[11px] text-white/70">
            Ảnh được cắt vuông, thu nhỏ và nén ngay trên máy rồi lưu vào save — chơi online đối thủ sẽ thấy ảnh này.
            {artError ? <span className="font-bold text-rose-300"> {artError}</span> : null}
          </p>

          <p className="mb-1 text-xs font-bold text-white/70">Hình mặc định (khi không tải ảnh)</p>
          <div className="mb-3 grid grid-cols-6 gap-1.5">
            {CUSTOM_ART_PRESETS.map((src, i) => (
              <button key={src} data-testid={`maker-preset-${i}`} onClick={() => setPresetArt(src)} aria-label={`Hình mặc định ${i + 1}`}
                className={`overflow-hidden rounded-xl ring-2 transition ${presetArt === src && !art ? 'ring-amber-300' : 'ring-white/20 hover:ring-white/50'}`}>
                <img src={src} alt="" draggable={false} className="aspect-square w-full object-cover" style={{ imageRendering: 'pixelated' }} />
              </button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Màu nền</p>
          <div className="mb-3 flex gap-1.5">
            {CUSTOM_GRADIENTS.map((gr, i) => (
              <button key={gr} data-testid={`maker-gradient-${i}`} onClick={() => setGradient(gr)}
                className={`compact-gradient h-9 flex-1 rounded-xl bg-gradient-to-br ${gr} ring-2 ${gradient === gr ? 'ring-yellow-300' : 'ring-white/20'}`} aria-label={`Màu ${i + 1}`} />
            ))}
          </div>
          <button data-testid="maker-create" disabled={!canCreate}
            onClick={() => {
              const key = g.createCustomStamp({
                name, element, role, rarity, emoji: '🧙', gradient, art: art ?? presetArt,
                hp: stats.hp, atk: stats.atk, def: stats.def, spd: stats.spd,
                skillEffect, skillName, skillMult, energyCost,
              })
              if (key) setName('')
            }}
            className="w-full nft-btn btn-gold disabled:opacity-40">
            Tạo tem {RANK_LABEL[rarity]} · {budget.price.toLocaleString('vi-VN')} xu ({state.customStamps.length}/{CUSTOM_MAX})
          </button>
          {state.coins < budget.price ? <p className="mt-1.5 text-center text-xs font-bold text-amber-300">Chưa đủ xu cho bậc {RANK_LABEL[rarity]} (đang có {state.coins.toLocaleString('vi-VN')} xu).</p> : null}
        </div>
        <div>
          <p className="mb-2 text-xs font-bold text-white/70">Xem trước</p>
          <div className="mx-auto max-w-[280px]">
            <NftSlot rarity={preview.rarity}><StampCard def={preview} grade={1} count={1} onClick={() => onDetail(preview, 1)} /></NftSlot>
          </div>
          <p className="mt-2 text-center text-xs text-white/60">{customSkillDesc(skillEffect, skillMult)} · Chi phí {energyCost}⚡</p>
          <h3 className="mb-2 mt-4 font-black">Tem bạn đã tạo ({state.customStamps.length})</h3>
          {state.customStamps.length === 0 ? <p className="text-sm text-white/60">Chưa có tem tự tạo nào.</p> : (
            <div className="nft-grid">
              {state.customStamps.map((c) => {
                const b = CUSTOM_BUDGET[c.rarity]
                const over = customPoints(c.hp, c.atk, c.def) > b.points + 0.01
                const copies = ([1, 2, 3] as Grade[]).reduce((n, gr) => n + (state.collection[collKey(c.key, gr)] ?? 0), 0)
                return (
                  <div key={c.key}>
                    <NftSlot rarity={c.rarity}><StampCard def={c} grade={1} count={state.collection[collKey(c.key, 1)] ?? 0} onClick={() => onDetail(c, 1)} /></NftSlot>
                    <p className="mt-1 text-center text-[11px] text-white/60">Đang có {copies} bản (mọi bậc)</p>
                    <button data-testid={`buy-copy-${c.key}`} disabled={over || state.coins < b.price} onClick={() => g.buyCustomCopy(c.key)}
                      className="mt-1 w-full nft-btn btn-ghost btn-sm disabled:opacity-40">
                      {over ? 'Vượt ngân sách mới — không mua thêm bản sao' : `Mua thêm bản sao · ${b.price.toLocaleString('vi-VN')} xu`}
                    </button>
                    <button data-testid={`delete-custom-${c.key}`} disabled={inUse(c.key)} onClick={() => g.deleteCustomStamp(c.key)}
                      className="mt-1.5 w-full nft-btn btn-ghost btn-sm disabled:opacity-40">
                      {inUse(c.key) ? 'Đang trong đội, không xóa được' : 'Xóa tem này'}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
