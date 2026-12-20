import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './extras.css'
import App from './App.jsx'

const Legal = lazy(() => import('./components/Legal.jsx'))
const page = new URLSearchParams(window.location.search).get('page')
const legal = page === 'privacy' || page === 'terms' ? page : null

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {legal ? <Suspense fallback={null}><Legal kind={legal} /></Suspense> : <App />}
  </StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}))
}
