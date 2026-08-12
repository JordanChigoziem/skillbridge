import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ToastProvider } from './components/common/Toast.jsx'
import { BookmarksProvider } from './context/BookmarksContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <BookmarksProvider>
        <App />
      </BookmarksProvider>
    </ToastProvider>
  </StrictMode>,
)
