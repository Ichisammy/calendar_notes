import { useEffect, useRef, useState } from "react";

const QUICK_EMOJIS = ["📝", "⭐", "💡", "🎯", "📅", "🔥", "✅", "❤️", "📚", "☕", "🚀", "🧠"];

export default function NoteForm({ initialDate, editingNote, onSubmit, onCancel, saving }) {
    const [date, setDate] = useState(initialDate);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [emoji, setEmoji] = useState("");
    const [bookmarked, setBookmarked] = useState(false);
    const [validationError, setValidationError] = useState("");
    const contentRef = useRef(null);

    useEffect(() => {
        if (editingNote) {
            setDate(editingNote.date || initialDate);
            setTitle(editingNote.title || "");
            setContent(editingNote.content || "");
            setEmoji(editingNote.emoji || "");
            setBookmarked(Boolean(editingNote.bookmarked));
        } else {
            setDate(initialDate);
            setTitle("");
            setContent("");
            setEmoji("");
            setBookmarked(false);
        }
        setValidationError("");
    }, [editingNote, initialDate]);

    // Insert the clicked emoji at the cursor in the note body and also use it as the note badge
    const handleEmojiClick = (symbol) => {
        setEmoji(symbol);

        const textarea = contentRef.current;
        if (!textarea) {
            setContent((prev) => `${prev}${symbol}`);
            return;
        }

        const start = textarea.selectionStart ?? content.length;
        const end = textarea.selectionEnd ?? content.length;
        const nextContent = `${content.slice(0, start)}${symbol}${content.slice(end)}`;
        setContent(nextContent);

        requestAnimationFrame(() => {
            textarea.focus();
            const cursorPos = start + symbol.length;
            textarea.setSelectionRange(cursorPos, cursorPos);
        });
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const trimmedTitle = title.trim();
        const trimmedContent = content.trim();

        if (!date) {
            setValidationError("Please pick a date.");
            return;
        }
        if (!trimmedTitle) {
            setValidationError("Title cannot be empty.");
            return;
        }
        if (!trimmedContent) {
            setValidationError("Content cannot be empty.");
            return;
        }

        setValidationError("");
        onSubmit({
            date,
            title: trimmedTitle,
            content: trimmedContent,
            emoji: emoji.trim(),
            bookmarked,
        });
    };

    return (
        <form className="note-form" onSubmit={handleSubmit}>
            <div className="form-header">
                <h3>{editingNote ? "Edit note" : "New note"}</h3>
                {onCancel && (
                    <button type="button" className="btn-text" onClick={onCancel}>
                        Cancel
                    </button>
                )}
            </div>

            {validationError && <p className="inline-error">{validationError}</p>}

            <label className="field">
                <span>Date</span>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                />
            </label>

            <label className="field">
                <span>Title</span>
                <input
                    type="text"
                    placeholder="Short heading..."
                    value={title}
                    maxLength={120}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </label>

            <label className="field">
                <span>Note</span>
                <textarea
                    ref={contentRef}
                    rows={4}
                    placeholder="Write what happened or what you want to remember..."
                    value={content}
                    maxLength={2000}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />
            </label>

            <div className="field">
                <div className="emoji-label-row">
                    <span>Emoji (click to insert)</span>
                    {emoji && (
                        <span className="emoji-preview">Badge: {emoji}</span>
                    )}
                </div>
                <div className="emoji-row">
                    {QUICK_EMOJIS.map((symbol) => (
                        <button
                            key={symbol}
                            type="button"
                            className={`emoji-chip ${emoji === symbol ? "selected" : ""}`}
                            onClick={() => handleEmojiClick(symbol)}
                            aria-label={`Insert emoji ${symbol}`}
                        >
                            {symbol}
                        </button>
                    ))}
                    <input
                        type="text"
                        className="emoji-custom"
                        placeholder="Other"
                        maxLength={8}
                        value={emoji}
                        onChange={(e) => setEmoji(e.target.value)}
                        aria-label="Custom emoji"
                    />
                    {emoji && (
                        <button
                            type="button"
                            className="btn-text"
                            onClick={() => setEmoji("")}
                        >
                            Clear badge
                        </button>
                    )}
                </div>
            </div>

            <label className="checkbox-row">
                <input
                    type="checkbox"
                    checked={bookmarked}
                    onChange={(e) => setBookmarked(e.target.checked)}
                />
                <span>Bookmark this note</span>
            </label>

            <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? "Saving..." : editingNote ? "Save changes" : "Add note"}
                </button>
            </div>
        </form>
    );
}
