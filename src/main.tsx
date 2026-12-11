import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './nft-theme.css' // v23: theme NFT/anime ma mị phủ sau index.css (xem file này).
import './card-fx.css' // v24: hiệu ứng thẻ theo registry cardFx (viền/tráng gương/đổi ảnh), phủ sau nft-theme.css.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
