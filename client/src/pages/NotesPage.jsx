import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { request } from '../api/client.js'
import Sidebar from '../components/SideBar.jsx'
import '../style/notes.css'

function NotesPage() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadNotes() {
      try {
        const data = await request('/notes')

        if (!cancelled) {
          setNotes(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadNotes()

    return () => {
      cancelled = true
    }
  }, [retryCount])

  function handleRetry() {
    setError('')
    setLoading(true)
    setRetryCount((count) => count + 1)
  }

  return (
    <main className="notes">
      <Sidebar />

      <section className="notes-main">
        <header className="notes-header">
          <h1 className="notes-title">All notes</h1>
          <span className="notes-count">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </span>
        </header>

        {loading && <p className="notes-status">Loading…</p>}

        {!loading && error && (
          <div className="notes-status notes-status-error" role="alert">
            <p>{error}</p>
            <button className="notes-retry" type="button" onClick={handleRetry}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && notes.length === 0 && (
          <div className="notes-status">
            <p>No notes yet.</p>
            <p>Press “New note” in the sidebar to create your first one.</p>
          </div>
        )}

        {!loading && !error && notes.length > 0 && (
          <div className="notes-grid">
            {notes.map((note) => (
              <Link className="note-card" key={note.id} to={`/notes/${note.id}`}>
                <h2 className="note-title">{note.title}</h2>
                {note.content && <p className="note-content">{note.content}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default NotesPage