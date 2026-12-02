import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ShiftProvider } from './context/ShiftContext.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ShiftProvider>
      <App />
    </ShiftProvider>
  </StrictMode>,
)
