import styles from './NoteCard.module.css'

function NoteCard({ title, content, onDelete }) {
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.content}>{content}</p>
      <button className={styles.delete} type="button" onClick={onDelete}>
        Eliminar
      </button>
    </article>
  )
}

export default NoteCard