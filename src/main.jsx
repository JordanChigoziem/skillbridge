import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ToastProvider } from './components/common/Toast.jsx'
import { BookmarksProvider } from './context/BookmarksContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <BookmarksProvider>
          <App />
        </BookmarksProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
