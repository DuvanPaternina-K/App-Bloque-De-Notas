import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../style/auth.css'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    console.log('Login (todavía sin API):', { email, password })
  }

  return (
    <main className="auth">
      <section className="auth-panel">
        <div className="auth-head">
          <h1 className="auth-title">Inicia sesión en tu cuenta</h1>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span className="auth-label">Email</span>
            <input
              className="auth-input"
              type="email"
              name="email"
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="auth-field">
            <span className="auth-label">Contraseña</span>
            <input
              className="auth-input"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button className="auth-submit" type="submit">
            Entrar
          </button>
        </form>

        <p className="auth-footer">
          ¿No tienes cuenta?{' '}
          <Link className="auth-link" to="/register">
            Crear cuenta
          </Link>
        </p>
      </section>
    </main>
  )
}

export default LoginPage