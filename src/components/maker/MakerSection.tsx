import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { CUSTOM_CREATE_COINS, CUSTOM_EMOJIS, CUSTOM_GRADIENTS, CUSTOM_MAX, ELEMENT_ICON, ELEMENT_LABEL, RANK_LABEL, RARITY_LABEL, RARITY_ORDER, ROLE_LABEL } from '../../data/stamps'
import type { Element, GameState, Grade, Rarity, Role, SkillEffect, StampDef } from '../../game/types'
import { collKey } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { useState } from 'react'

/** Tab Tạo tem: tự thiết kế tem của mình, tốn 300 xu, tối đa 20 tem. */
export function MakerSection({ state, g, onDetail }: { state: GameState; g: GameApi; onDetail: (def: StampDef, grade: Grade) => void }) {
  const [name, setName] = useState('')
  const [element, setElement] = useState<Element>('water')
  const [role, setRole] = useState<Role>('human')
  const [rarity, setRarity] = useState<Rarity>('green')
  const [emoji, setEmoji] = useState('🧙')
  const [gradient, setGradient] = useState(CUSTOM_GRADIENTS[0])
  const [skillEffect, setSkillEffect] = useState<SkillEffect>('damage')
  const [skillName, setSkillName] = useState('Kỹ Năng Mới')
  const preview: StampDef = {
    key: 'preview', name: name.trim() || 'Tem Mới', element, role, rarity, emoji, gradient,
    hp: 0, atk: 0, def: 0, spd: 0, skillName, skillDesc: '', skillEffect, skillMult: 0,
  }
  const inUse = (key: string) => [...state.team, ...state.defenseTeam].some((s) => s?.key === key) || state.leader?.key === key
  return (
    <section className="nft-panel p-3">
      <h2 className="mb-1 text-lg font-black">✏️ Tự tạo tem</h2>
      <p className="mb-3 text-sm text-white/70">Tem tạo ra ở bậc 1, xếp đội/cường hóa/ra trận như tem thường (không ghép). Giá {CUSTOM_CREATE_COINS} xu, tối đa {CUSTOM_MAX} tem.</p>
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
                className={`flex-1 rounded-full py-2 text-sm font-bold ring-1 ${element === e ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{ELEMENT_ICON[e]} {ELEMENT_LABEL[e]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Lớp</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(['human', 'tanker', 'demon', 'god', 'healer'] as const).map((r) => (
              <button key={r} data-testid={`maker-role-${r}`} onClick={() => setRole(r)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${role === r ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{ROLE_LABEL[r]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Độ hiếm</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {RARITY_ORDER.map((r) => (
              <button key={r} data-testid={`maker-rarity-${r}`} onClick={() => setRarity(r)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${rarity === r ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{RANK_LABEL[r]} · {RARITY_LABEL[r]}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Kỹ năng</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(['damage', 'heal', 'shield', 'stun', 'burn', 'drain'] as const).map((ef) => (
              <button key={ef} data-testid={`maker-skill-${ef}`} onClick={() => setSkillEffect(ef)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${skillEffect === ef ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>
                {ef === 'damage' ? 'Sát thương' : ef === 'heal' ? 'Hồi máu' : ef === 'shield' ? 'Khiên' : ef === 'stun' ? 'Choáng' : ef === 'burn' ? 'Đốt' : 'Hút máu'}
              </button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Hình emoji</p>
          <div className="mb-3 flex flex-wrap gap-1">
            {CUSTOM_EMOJIS.map((em) => (
              <button key={em} data-testid={`maker-emoji-${em}`} onClick={() => setEmoji(em)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-2xl ring-1 ${emoji === em ? 'bg-violet-500 ring-violet-400' : 'bg-white/10 ring-white/20'}`}>{em}</button>
            ))}
          </div>
          <p className="mb-1 text-xs font-bold text-white/70">Màu nền</p>
          <div className="mb-3 flex gap-1.5">
            {CUSTOM_GRADIENTS.map((gr, i) => (
              <button key={gr} data-testid={`maker-gradient-${i}`} onClick={() => setGradient(gr)}
                className={`h-9 flex-1 rounded-xl bg-gradient-to-br ${gr} ring-2 ${gradient === gr ? 'ring-yellow-300' : 'ring-white/20'}`} aria-label={`Màu ${i + 1}`} />
            ))}
          </div>
          <button data-testid="maker-create" disabled={!name.trim() || state.coins < CUSTOM_CREATE_COINS || state.customStamps.length >= CUSTOM_MAX}
            onClick={() => { const key = g.createCustomStamp({ name, element, role, rarity, emoji, gradient, skillEffect, skillName }); if (key) setName('') }}
            className="w-full nft-btn btn-gold disabled:opacity-40">
            Tạo tem · {CUSTOM_CREATE_COINS} xu ({state.customStamps.length}/{CUSTOM_MAX})
          </button>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold text-white/70">Xem trước</p>
          <div className="mx-auto max-w-[280px]">
            <NftSlot rarity={preview.rarity}><StampCard def={preview} grade={1} count={1} onClick={() => onDetail(preview, 1)} /></NftSlot>
          </div>
          <h3 className="mb-2 mt-4 font-black">Tem bạn đã tạo ({state.customStamps.length})</h3>
          {state.customStamps.length === 0 ? <p className="text-sm text-white/60">Chưa có tem tự tạo nào.</p> : (
            <div className="nft-grid">
              {state.customStamps.map((c) => (
                <div key={c.key}>
                  <NftSlot rarity={c.rarity}><StampCard def={c} grade={1} count={state.collection[collKey(c.key, 1)] ?? 0} onClick={() => onDetail(c, 1)} /></NftSlot>
                  <button data-testid={`delete-custom-${c.key}`} disabled={inUse(c.key)} onClick={() => g.deleteCustomStamp(c.key)}
                    className="mt-1.5 w-full nft-btn btn-ghost btn-sm disabled:opacity-40">
                    {inUse(c.key) ? 'Đang trong đội, không xóa được' : 'Xóa tem này'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
