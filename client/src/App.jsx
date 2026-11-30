import { Link, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import NotesPage from './pages/NotesPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

function App() {
  return (
    <div>
      <nav>
        <Link to="/login">Login</Link> | <Link to="/register">Registro</Link> |{' '}
        <Link to="/notes">Notas</Link>
      </nav>

      <Routes>
        <Route path="/" element={<p>Bienvenido. Usa el menú de arriba.</p>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/notes" element={<NotesPage />} />
      </Routes>
    </div>
  )
}

export default App