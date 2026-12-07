import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { request } from '../api/client.js'
import Sidebar from '../components/SideBar.jsx'
import '../style/notes.css'

function NotesPage() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
  }, [])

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
          <p className="notes-status notes-status-error">{error}</p>
        )}

        {!loading && !error && notes.length === 0 && (
          <p className="notes-status">No notes yet.</p>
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