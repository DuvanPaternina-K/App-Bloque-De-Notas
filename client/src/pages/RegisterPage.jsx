import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../style/auth.css'

function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    console.log('Registro (todavía sin API):', { email, password })
  }

  return (
    <main className="auth">
      <section className="auth-panel">
        <div className="auth-head">
          <h1 className="auth-title">Crea tu cuenta</h1>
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
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <span className="auth-hint">Mínimo 8 caracteres.</span>
          </label>

          <button className="auth-submit" type="submit">
            Crear cuenta
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes una cuenta?{' '}
          <Link className="auth-link" to="/login">
            Inicia sesión
          </Link>
        </p>
      </section>
    </main>
  )
}

export default RegisterPage