import { createRoot } from 'react-dom/client'
import { ModusWcThemeProvider } from '@trimble-oss/moduswebcomponents-react'
import App from './App'
import './styles/globals.css'

createRoot(document.getElementById('root')!).render(
  <ModusWcThemeProvider
    initialTheme={{
      theme: 'modus-modern',
      mode: 'light',
    }}
  >
    <App />
  </ModusWcThemeProvider>,
)