import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { request } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const userButtonRef = useRef(null)

  const email = user?.email ?? ''
  const initial = email ? email[0].toUpperCase() : '?'

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        userButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  async function handleCreate() {
    setCreating(true)
    setError('')

    try {
      const note = await request('/notes', {
        method: 'POST',
        body: { title: 'Untitled note', content: '' },
      })

      navigate(`/notes/${note.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  function handleLogout() {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">Notes</div>

      <div className="sidebar-block">
        <button
          className="sidebar-item sidebar-item-primary"
          type="button"
          onClick={handleCreate}
          disabled={creating}
        >
          <span className="sidebar-plus" aria-hidden="true">
            +
          </span>
          {creating ? 'Creating…' : 'New note'}
        </button>

        {error && <p className="sidebar-error">{error}</p>}
      </div>

      <div className="sidebar-block">
        <span className="sidebar-label">Notes</span>

        <nav className="sidebar-nav">
          <NavLink to="/notes" className="sidebar-item">
            <span className="sidebar-dot" aria-hidden="true" />
            All notes
          </NavLink>
        </nav>
      </div>

      <div className="sidebar-footer" ref={menuRef}>
        <button
          ref={userButtonRef}
          className="sidebar-user"
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="avatar" aria-hidden="true">
            {initial}
          </span>

          <span className="sidebar-user-text">
            <span className="user-name">{email.split('@')[0]}</span>
            <span className="user-mail">{email}</span>
          </span>
        </button>

        {menuOpen && (
          <div className="user-menu">
            <p className="user-menu-email">{email}</p>
            <div className="user-menu-separator" />

            <button
              className="user-menu-item"
              type="button"
              aria-disabled="true"
            >
              Settings
            </button>

            <button
              className="user-menu-item"
              type="button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}

export default Sidebar