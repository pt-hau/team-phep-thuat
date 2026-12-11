import type { CSSProperties, ReactNode } from 'react'
import { RARITY_BORDER } from '../data/stamps'
import type { Rarity } from '../game/types'

/**
 * Khung ngoài cho thẻ tem (v23, port từ mẫu App.sample.tsx + nâng cấp):
 * viền conic XOAY quanh thẻ, càng VIP càng rực + xoay càng nhanh —
 * class `nft-slot--*` đặt theo rarity, màu/glow/tốc độ trong nft-theme.css:
 * N (white) xám tĩnh · R (green) cyan→lam 10s · SR (blue) tím→cyan 8s ·
 * SSR (purple) magenta→vàng→tím 6s · UR (orange) cầu vồng 4s + glow mạnh.
 * `--rc` giữ cho quầng sáng ::before của mẫu. Không đụng tới bên trong StampCard.
 */
export function NftSlot({ rarity, children }: { rarity: Rarity; children: ReactNode }) {
  return (
    <div className={`nft-slot nft-slot--${rarity}`} style={{ '--rc': RARITY_BORDER[rarity] } as CSSProperties}>
      {children}
    </div>
  )
}
