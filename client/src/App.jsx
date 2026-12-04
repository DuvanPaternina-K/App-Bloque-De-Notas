import { Link, Route, Routes, useLocation } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import NotesPage from './pages/NotesPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  const { pathname } = useLocation()

  const esPantallaCompleta =
    pathname === '/login' || pathname === '/register' || pathname === '/notes'

  return (
    <div>
      {!esPantallaCompleta && ( // Si no estamos en login, register o notes, mostramos el menú de navegación
      // creo que es mejor volverlo un componente aparte, pero por ahora lo dejo así
        <nav>
          <Link to="/login">Login</Link> | <Link to="/register">Registro</Link>{' '}
          | <Link to="/notes">Notas</Link>
        </nav>
      )}

      <Routes>
        <Route path="/" element={<p>Bienvenido. Usa el menú de arriba.</p>} />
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
      </Routes>
    </div>
  )
}

export default App