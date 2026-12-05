import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// No StrictMode: its double mount unmounts the React root that drei's
// <Html> creates for the monitor, and the portfolio never shows.
createRoot(document.getElementById('root')!).render(<App />)
