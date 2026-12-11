import type { CSSProperties, ReactNode } from 'react'
import { RARITY_BORDER } from '../data/stamps'
import type { Rarity } from '../game/types'
import { borderClassName, resolveCardFx, type CardFx } from './cardFx'

/**
 * Khung ngoài cho thẻ tem (v23: viền conic xoay theo bậc; v24: viền theo
 * registry cardFx; v30: viền tĩnh theo bậc + 2 vệt sáng song song chạy
 * quanh chu vi bằng offset-path — 2 span .cfx-runner, vệt B trễ nửa chu
 * vi so với vệt A, chỉ dùng transform/opacity nên không gây lag).
 * `--rc` giữ cho quầng sáng cũ (nếu CSS nào còn dùng). Không đụng tới
 * bên trong StampCard. Truyền `fx` để custom 1 thẻ riêng; không truyền
 * thì lấy default theo bậc.
 */
export function NftSlot({ rarity, fx, children }: { rarity: Rarity; fx?: Partial<CardFx>; children: ReactNode }) {
  const resolved = resolveCardFx(rarity, fx)
  return (
    <div className={`nft-slot nft-slot--${rarity} ${borderClassName(resolved)}`} style={{ '--rc': RARITY_BORDER[rarity] } as CSSProperties}>
      <span className="cfx-runner cfx-runner--a" aria-hidden data-testid="card-runner-a" />
      <span className="cfx-runner cfx-runner--b" aria-hidden data-testid="card-runner-b" />
      {children}
    </div>
  )
}
