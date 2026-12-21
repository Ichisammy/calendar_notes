import { useMemo, useState } from "react";
import { getNoteDate } from "../utils/dateUtils.js";
import NoteCard from "./NoteCard.jsx";
import NoteForm from "./NoteForm.jsx";

export default function NotesView({
    notes,
    editingNote,
    saving,
    onJumpToDate,
    onStartEdit,
    onCancelForm,
    onSaveNote,
    onDeleteNote,
    onToggleBookmark,
}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

    const filteredNotes = useMemo(() => {
        const term = searchQuery.trim().toLowerCase();
        return [...notes]
            .filter((note) => {
                if (bookmarkedOnly && !note.bookmarked) return false;
                if (!term) return true;
                return (
                    note.title.toLowerCase().includes(term) ||
                    note.content.toLowerCase().includes(term) ||
                    getNoteDate(note).includes(term)
                );
            })
            .sort((a, b) => getNoteDate(b).localeCompare(getNoteDate(a)));
    }, [notes, searchQuery, bookmarkedOnly]);

    return (
        <section className="notes-view">
            <div className="notes-toolbar">
                <div>
                    <h2>All notes</h2>
                    <p className="muted">
                        Showing {filteredNotes.length} of {notes.length}{" "}
                        {notes.length === 1 ? "note" : "notes"}
                    </p>
                </div>

                <div className="toolbar-controls">
                    <input
                        type="search"
                        className="search-input"
                        placeholder="Search title, note, or date..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button
                        type="button"
                        className={`btn-secondary ${bookmarkedOnly ? "active-filter" : ""}`}
                        onClick={() => setBookmarkedOnly((prev) => !prev)}
                    >
                        {bookmarkedOnly ? "★ Bookmarked" : "☆ Bookmarked only"}
                    </button>
                </div>
            </div>

            {editingNote && (
                <div className="inline-edit-panel">
                    <NoteForm
                        initialDate={getNoteDate(editingNote)}
                        editingNote={editingNote}
                        onSubmit={onSaveNote}
                        onCancel={onCancelForm}
                        saving={saving}
                    />
                </div>
            )}

            {filteredNotes.length === 0 ? (
                <div className="empty-state large">
                    <p>
                        {notes.length === 0
                            ? "You haven't added any notes yet. Pick a date in the Calendar view to get started."
                            : "No notes match your current filter."}
                    </p>
                </div>
            ) : (
                <div className="notes-grid">
                    {filteredNotes.map((note) => (
                        <NoteCard
                            key={note._id}
                            note={note}
                            showDate
                            onSelectDate={onJumpToDate}
                            onEdit={onStartEdit}
                            onDelete={onDeleteNote}
                            onToggleBookmark={onToggleBookmark}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
