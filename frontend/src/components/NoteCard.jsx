import { formatReadableDate, getNoteDate } from "../utils/dateUtils.js";

export default function NoteCard({
    note,
    showDate = false,
    onSelectDate,
    onEdit,
    onDelete,
    onToggleBookmark,
}) {
    const noteDate = getNoteDate(note);

    return (
        <article className={`note-card ${note.bookmarked ? "bookmarked" : ""}`}>
            <div className="note-card-top">
                <div className="note-title-group">
                    {note.emoji && <span className="note-emoji">{note.emoji}</span>}
                    <h4>{note.title}</h4>
                </div>
                <button
                    type="button"
                    className={`icon-btn ${note.bookmarked ? "active-bookmark" : ""}`}
                    onClick={() => onToggleBookmark(note._id)}
                    title={note.bookmarked ? "Remove bookmark" : "Bookmark note"}
                    aria-label={note.bookmarked ? "Remove bookmark" : "Bookmark note"}
                >
                    {note.bookmarked ? "★" : "☆"}
                </button>
            </div>

            {showDate && (
                <div className="note-meta">
                    {onSelectDate ? (
                        <button
                            type="button"
                            className="date-link"
                            onClick={() => onSelectDate(noteDate)}
                            title="Open this date in Calendar view"
                        >
                            {formatReadableDate(noteDate)}
                        </button>
                    ) : (
                        <span className="date-badge">{formatReadableDate(noteDate)}</span>
                    )}
                </div>
            )}

            <p className="note-content">{note.content}</p>

            <div className="note-actions">
                <button type="button" className="btn-text" onClick={() => onEdit(note)}>
                    Edit
                </button>
                <button
                    type="button"
                    className="btn-text danger"
                    onClick={() => onDelete(note._id)}
                >
                    Delete
                </button>
            </div>
        </article>
    );
}
