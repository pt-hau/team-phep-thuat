import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './nft-theme.css' // v23: theme NFT/anime ma mị phủ sau index.css (xem file này).
import './card-fx.css' // v24: hiệu ứng thẻ theo registry cardFx (viền/tráng gương/đổi ảnh), phủ sau nft-theme.css.
import './battle-fx.css' // v27: hiệu ứng trận đấu theo registry battleFx (thanh máu đỏ, vòng năng lượng, vòng phép), phủ sau card-fx.css.
import './moba-fx.css' // v42: hiệu ứng tung chiêu kiểu MOBA theo hệ/loại chiêu/bậc, phủ sau battle-fx.css.
import './battle-fullscreen.css' // v47: trận full màn hình mọi kích thước, phủ trước mobile.css.
import './mobile.css' // v37: giao diện màn nhỏ/trận full-screen, phủ cuối để không đổi desktop.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
