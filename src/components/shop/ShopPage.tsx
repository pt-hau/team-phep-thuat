import { useState } from 'react'
import { Gem, ShoppingBag } from 'lucide-react'
import { SHOP_ITEMS, shopBoughtToday } from '../../data/stamps'
import { todayKey } from '../../game/engine'
import { playCoin } from '../../game/sound'
import type { GameState } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { PackResultModal } from '../modals/PackResultModal'
import { SceneFx } from '../SceneFx'
import { ElementIcon } from '../ElementIcon'

/**
 * Cửa hàng ngọc (v40): chỗ tiêu ngọc tích lũy từ qua màn / rương ngày /
 * mỏ ngọc quân trại. Mỗi món có giới hạn mua/ngày để ngọc tiêu đều mỗi
 * ngày thay vì đổ hết vào gói thẻ một lúc. Mua gói thẻ hiện modal kết
 * quả như mở gói thường (tính cả bảo hiểm pity).
 */
export function ShopPage({ state, g }: { state: GameState; g: GameApi }) {
  const [packResult, setPackResult] = useState<string[] | null>(null)
  const today = todayKey()
  return (
    <section data-testid="page-shop" className="nft-panel p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <SceneFx variant="shop" size={72} className="-my-2" />
        <h2 className="wizard-title flex items-center gap-2 text-lg font-black text-amber-200">
          <ShoppingBag className="h-5 w-5" />Cửa hàng ngọc
        </h2>
        <span data-testid="shop-gems" className="nft-chip flex items-center gap-1">
          <Gem className="h-4 w-4 text-sky-400" />{state.gems} ngọc
        </span>
      </div>
      <p className="mb-3 text-sm text-white/70">
        Đổi ngọc lấy gói thẻ, đá cường hóa, tem nguyên liệu và xu. Mỗi món giới hạn lượt mua mỗi ngày — mai quay lại mua tiếp!
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {SHOP_ITEMS.map((item) => {
          const bought = shopBoughtToday(state.shopDate, state.shopBought, item.id, today)
          const soldOut = bought >= item.dailyLimit
          const afford = state.gems >= item.priceGems
          return (
            <div key={item.id} className="nft-inner flex min-w-0 flex-col text-center ring-1 ring-white/10">
              {item.id.startsWith('stone-') || item.id.startsWith('mat-')
                ? <p className="flex justify-center" aria-hidden><ElementIcon element={item.id.split('-')[1] as 'water' | 'fire' | 'lightning'} size={40} /></p>
                : <p className="text-4xl leading-none" aria-hidden>{item.icon}</p>}
              <p className="mt-1.5 font-black leading-tight">{item.name}</p>
              <p className="mt-0.5 flex-1 text-[11px] leading-snug text-white/60">{item.desc}</p>
              <p className="mt-1 text-[11px] font-bold text-white/50">Hôm nay: {bought}/{item.dailyLimit}</p>
              <button
                data-testid={`shop-buy-${item.id}`}
                disabled={soldOut || !afford}
                onClick={() => {
                  const keys = g.buyShopItem(item.id)
                  if (keys) setPackResult(keys)
                  playCoin()
                }}
                className="mt-1.5 flex w-full items-center justify-center gap-1 nft-btn btn-gold btn-sm disabled:opacity-40"
              >
                {soldOut ? 'Hết lượt hôm nay' : <><Gem className="h-3.5 w-3.5" />{item.priceGems} ngọc</>}
              </button>
            </div>
          )
        })}
      </div>

      {packResult ? <PackResultModal packResult={packResult} pity={state.pity} onClose={() => setPackResult(null)} /> : null}
    </section>
  )
}
