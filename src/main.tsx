import { createRoot } from 'react-dom/client'
import {
  ModusWcThemeProvider,
  setAssetPath,
} from '@trimble-oss/moduswebcomponents-react'

setAssetPath(import.meta.env.BASE_URL)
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