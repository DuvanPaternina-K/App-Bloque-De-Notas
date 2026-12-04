import { useAuth } from '../context/AuthContext.jsx'
import '../style/notes.css'

const sampleNotes = [
  {
    id: 1,
    title: 'Vision and focus',
    content:
      'We cannot chase every opportunity. Focus is the hardest discipline for a growing company: the temptation to expand in every direction is constant.',
  },
  {
    id: 2,
    title: 'Identity-based design',
    content:
      'Real growth comes from doing fewer things better. Our vision should act as a filter, not a map. Every decision must reflect where we are heading.',
  },
  {
    id: 3,
    title: 'Design culture',
    content:
      'A strong design culture is not built overnight. It is not about how the product looks, but about how we think, question and share ideas.',
  },
]

function NotesPage() {
  const { user } = useAuth()
  const email = user?.email ?? ''
  const initial = email ? email[0].toUpperCase() : '?'

  return (
    <main className="notes">
      <aside className="sidebar">
        <div className="sidebar-brand">Notes</div>

        <nav className="sidebar-nav">
          <button className="sidebar-item" type="button" aria-current="page">
            <span className="sidebar-dot" aria-hidden="true" />
            All notes
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="avatar" aria-hidden="true">
              {initial}
            </span>
            <div>
              <span className="user-name">{email.split('@')[0]}</span>
              <span className="user-mail">{email}</span>
            </div>
          </div>
        </div>
      </aside>

      <section className="notes-main">
        <header className="notes-header">
          <h1 className="notes-title">All notes</h1>
          <span className="notes-count">{sampleNotes.length} notes</span>
        </header>

        <div className="notes-grid">
          {sampleNotes.map((note) => (
            <article className="note-card" key={note.id}>
              <h2 className="note-title">{note.title}</h2>
              <p className="note-content">{note.content}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default NotesPage