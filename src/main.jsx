import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { DbProvider } from './lib/DbContext'
import { AuthProvider } from './lib/AuthContext'
import { LangProvider } from './lib/i18n'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <LangProvider>
        <DbProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </DbProvider>
      </LangProvider>
    </HashRouter>
  </StrictMode>,
)
