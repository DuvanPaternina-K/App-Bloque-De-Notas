import { Link, Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import NotePage from './pages/NotePage.jsx'
import NotesPage from './pages/NotesPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/notes" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/notes"
        element={
          <ProtectedRoute>
            <NotesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notes/:id"
        element={
          <ProtectedRoute>
            <NotePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={
          <div className="not-found">
            <h1>Page not found</h1>
            <p>That page does not exist.</p>
            <Link to="/notes">Back to my notes</Link>
          </div>
        }
      />
    </Routes>
  )
}

export default App