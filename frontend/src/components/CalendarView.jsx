import { useMemo } from "react";
import {
    WEEKDAYS,
    buildMonthGrid,
    formatMonthLabel,
    formatReadableDate,
    getNoteDate,
    getTodayKey,
} from "../utils/dateUtils.js";
import NoteCard from "./NoteCard.jsx";
import NoteForm from "./NoteForm.jsx";

export default function CalendarView({
    year,
    monthIndex,
    selectedDate,
    notes,
    editingNote,
    showForm,
    saving,
    onChangeMonth,
    onGoToday,
    onSelectDate,
    onStartAdd,
    onStartEdit,
    onCancelForm,
    onSaveNote,
    onDeleteNote,
    onToggleBookmark,
}) {
    const todayKey = getTodayKey();
    const cells = useMemo(() => buildMonthGrid(year, monthIndex), [year, monthIndex]);

    // Group notes by local YYYY-MM-DD so each calendar cell can look up its summary in O(1)
    const notesByDate = useMemo(() => {
        const grouped = {};
        notes.forEach((note) => {
            const key = getNoteDate(note);
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(note);
        });
        return grouped;
    }, [notes]);

    const selectedNotes = notesByDate[selectedDate] || [];

    return (
        <section className="calendar-layout">
            <div className="calendar-panel">
                <div className="calendar-header">
                    <h2>{formatMonthLabel(year, monthIndex)}</h2>
                    <div className="calendar-nav">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => onChangeMonth(-1)}
                            aria-label="Previous month"
                        >
                            ← Prev
                        </button>
                        <button type="button" className="btn-secondary" onClick={onGoToday}>
                            Today
                        </button>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => onChangeMonth(1)}
                            aria-label="Next month"
                        >
                            Next →
                        </button>
                    </div>
                </div>

                <div className="weekday-row">
                    {WEEKDAYS.map((day) => (
                        <div key={day} className="weekday-cell">
                            {day}
                        </div>
                    ))}
                </div>

                <div className="calendar-grid">
                    {cells.map((dateKey, idx) => {
                        if (!dateKey) {
                            return <div key={`empty-${idx}`} className="day-cell empty" />;
                        }

                        const dayNumber = Number(dateKey.slice(-2));
                        const dayNotes = notesByDate[dateKey] || [];
                        const hasBookmark = dayNotes.some((n) => n.bookmarked);
                        const emojis = dayNotes
                            .map((n) => n.emoji)
                            .filter(Boolean)
                            .slice(0, 3);

                        const classes = [
                            "day-cell",
                            dateKey === todayKey ? "today" : "",
                            dateKey === selectedDate ? "selected" : "",
                            dayNotes.length > 0 ? "has-notes" : "",
                        ]
                            .filter(Boolean)
                            .join(" ");

                        return (
                            <button
                                key={dateKey}
                                type="button"
                                className={classes}
                                onClick={() => onSelectDate(dateKey)}
                            >
                                <div className="day-cell-top">
                                    <span className="day-number">{dayNumber}</span>
                                    {hasBookmark && (
                                        <span className="cell-bookmark" title="Bookmarked note">
                                            ★
                                        </span>
                                    )}
                                </div>
                                {dayNotes.length > 0 && (
                                    <div className="day-cell-bottom">
                                        {emojis.length > 0 && (
                                            <span className="cell-emojis">{emojis.join("")}</span>
                                        )}
                                        <span className="cell-count">
                                            {dayNotes.length} {dayNotes.length === 1 ? "note" : "notes"}
                                        </span>
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <aside className="side-panel">
                <div className="side-panel-header">
                    <div>
                        <p className="eyebrow">Selected date</p>
                        <h3>{formatReadableDate(selectedDate)}</h3>
                    </div>
                    {!showForm && (
                        <button type="button" className="btn-primary" onClick={onStartAdd}>
                            + Add note
                        </button>
                    )}
                </div>

                {showForm && (
                    <NoteForm
                        initialDate={selectedDate}
                        editingNote={editingNote}
                        onSubmit={onSaveNote}
                        onCancel={onCancelForm}
                        saving={saving}
                    />
                )}

                <div className="side-notes-list">
                    {selectedNotes.length === 0 ? (
                        <div className="empty-state">
                            <p>No notes for this date yet.</p>
                            {!showForm && (
                                <button type="button" className="btn-secondary" onClick={onStartAdd}>
                                    Write the first one
                                </button>
                            )}
                        </div>
                    ) : (
                        selectedNotes.map((note) => (
                            <NoteCard
                                key={note._id}
                                note={note}
                                onEdit={onStartEdit}
                                onDelete={onDeleteNote}
                                onToggleBookmark={onToggleBookmark}
                            />
                        ))
                    )}
                </div>
            </aside>
        </section>
    );
}
