import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './nft-theme.css' // v23: theme NFT/anime ma mị phủ sau index.css (xem file này).
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
