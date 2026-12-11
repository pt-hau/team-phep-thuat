import type { CSSProperties, ReactNode } from 'react'
import { RARITY_BORDER } from '../data/stamps'
import type { Rarity } from '../game/types'
import { borderClassName, resolveCardFx, type CardFx } from './cardFx'

/**
 * Khung ngoài cho thẻ tem (v33: viền 2 vệt chạy đúng demo user gửi —
 * reference-2line/demo-2line-border.html; class `cfx-b-*` do prop fx
 * quyết định, mặc định theo bậc: N/R/SR dual · SSR/UR dual-glow).
 * 2 span con .cfx-line (vệt nét) + .cfx-line-glow (bản blur sau thẻ) vẽ
 * viền bằng conic-gradient + mask (chỉ hiện phần viền); CSS trong
 * card-fx.css tự ẩn/hiện theo style. `--rc` giữ cho quầng sáng cũ (nếu
 * CSS nào còn dùng). Không đụng tới bên trong StampCard. Truyền `fx` để
 * custom 1 thẻ riêng; không truyền thì lấy default theo bậc.
 */
export function NftSlot({ rarity, fx, children }: { rarity: Rarity; fx?: Partial<CardFx>; children: ReactNode }) {
  const resolved = resolveCardFx(rarity, fx)
  return (
    <div className={`nft-slot nft-slot--${rarity} ${borderClassName(resolved)}`} style={{ '--rc': RARITY_BORDER[rarity] } as CSSProperties}>
      <span className="cfx-line-glow" aria-hidden />
      <span className="cfx-line" aria-hidden />
      {children}
    </div>
  )
}
