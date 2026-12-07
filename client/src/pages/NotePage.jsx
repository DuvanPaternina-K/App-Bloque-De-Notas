import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { request } from "../api/client.js";
import Sidebar from "../components/SideBar.jsx";
import "../style/notes.css";

function NotePage() {
  const { id } = useParams();
  const dialogRef = useRef(null);
  const navigate = useNavigate();

  const [note, setNote] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loadedId, setLoadedId] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loading = loadedId !== id;

  useEffect(() => {
    let cancelled = false;

    async function loadNote() {
      try {
        const notes = await request("/notes");
        const found = notes.find((item) => String(item.id) === id);

        if (cancelled) return;

        if (!found) {
          setLoadError("Note not found.");
        } else {
          setLoadError("");
          setNote(found);
          setTitle(found.title);
          setContent(found.content ?? "");
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoadedId(id);
        }
      }
    }

    loadNote();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSave(event) {
    event.preventDefault();

    if (!title.trim()) {
      setStatus("");
      setError("The title can't be empty.");
      return;
    }

    setSaving(true);
    setError("");
    setStatus("");

    try {
      const updated = await request(`/notes/${id}`, {
        method: "PUT",
        body: { title, content },
      });

      setNote(updated);
      setTitle(updated.title);
      setContent(updated.content ?? "");
      setStatus("Saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleDeleteClick() {
    dialogRef.current?.showModal();
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    setError("");

    try {
      await request(`/notes/${id}`, { method: "DELETE" });
      navigate("/notes");
    } catch (err) {
      setError(err.message);
      setDeleting(false);
      dialogRef.current?.close();
    }
  }

  return (
    <main className="notes">
      <Sidebar />

      <section className="notes-main notes-main-editor">
        <header className="notes-header">
          <Link className="editor-back" to="/notes">
            ← All notes
          </Link>

          {note && (
            <div className="editor-actions">
              {status && <span className="editor-status">{status}</span>}

              <button
                className="editor-button editor-button-primary"
                type="submit"
                form="note-form"
                disabled={saving || deleting}
              >
                {saving ? "Saving…" : "Save"}
              </button>

              <button
                className="editor-button editor-button-danger"
                type="button"
                onClick={handleDeleteClick}
                disabled={saving || deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          )}
        </header>

        {loading && <p className="notes-status">Loading…</p>}

        {!loading && loadError && (
          <p className="notes-status notes-status-error">{loadError}</p>
        )}

        {!loading && !loadError && note && (
          <form className="editor" id="note-form" onSubmit={handleSave}>
            <input
              className="editor-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setStatus("");
              }}
              placeholder="Title"
              aria-label="Title"
            />

            <textarea
              className="editor-content"
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setStatus("");
              }}
              placeholder="Start writing…"
              aria-label="Content"
            />

            {error && <p className="editor-error">{error}</p>}
          </form>
        )}
      </section>

      <dialog
        className="confirm"
        ref={dialogRef}
        role="alertdialog"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
      >
        <h2 className="confirm-title" id="confirm-title">
          Delete this note?
        </h2>
        <p className="confirm-text" id="confirm-text">
          This cannot be undone.
        </p>

        <div className="confirm-actions">
          <button
            className="editor-button"
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            className="editor-button editor-button-danger"
            type="button"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </dialog>
    </main>
  );
}

export default NotePage;
