import { useCallback, useEffect, useState } from "react";
import {
    clearStoredToken,
    createNote,
    deleteNote,
    fetchCurrentUser,
    fetchNotes,
    getStoredToken,
    loginUser,
    registerUser,
    setStoredToken,
    toggleBookmark,
    updateNote,
} from "./api/notesApi.js";
import { getNoteDate, getTodayKey, parseDateKey } from "./utils/dateUtils.js";
import AuthForm from "./components/AuthForm.jsx";
import CalendarView from "./components/CalendarView.jsx";
import NotesView from "./components/NotesView.jsx";

export default function App() {
    const today = new Date();
    const [user, setUser] = useState(null);
    const [authChecking, setAuthChecking] = useState(true);
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState("");

    const [activeView, setActiveView] = useState("calendar");
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());
    const [selectedDate, setSelectedDate] = useState(getTodayKey());

    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [editingNote, setEditingNote] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const handleLogout = useCallback(() => {
        clearStoredToken();
        setUser(null);
        setNotes([]);
        setEditingNote(null);
        setShowForm(false);
        setError("");
        setAuthError("");
    }, []);

    const handleApiError = useCallback(
        (err) => {
            if (err.status === 401) {
                handleLogout();
                setAuthError("Your session expired. Please sign in again.");
                return;
            }
            setError(err.message);
        },
        [handleLogout]
    );

    // Restore logged-in session if a token is saved in localStorage
    useEffect(() => {
        const token = getStoredToken();
        if (!token) {
            setAuthChecking(false);
            return;
        }

        fetchCurrentUser()
            .then((data) => {
                setUser(data.user);
            })
            .catch(() => {
                clearStoredToken();
                setUser(null);
            })
            .finally(() => {
                setAuthChecking(false);
            });
    }, []);

    const loadNotes = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await fetchNotes();
            setNotes(data);
        } catch (err) {
            handleApiError(err);
        } finally {
            setLoading(false);
        }
    }, [handleApiError]);

    useEffect(() => {
        if (user) {
            loadNotes();
        }
    }, [user, loadNotes]);

    const handleLogin = async (payload) => {
        try {
            setAuthLoading(true);
            setAuthError("");
            const data = await loginUser(payload);
            setStoredToken(data.token);
            setUser(data.user);
        } catch (err) {
            setAuthError(err.message);
        } finally {
            setAuthLoading(false);
        }
    };

    const handleRegister = async (payload) => {
        try {
            setAuthLoading(true);
            setAuthError("");
            const data = await registerUser(payload);
            setStoredToken(data.token);
            setUser(data.user);
        } catch (err) {
            setAuthError(err.message);
        } finally {
            setAuthLoading(false);
        }
    };

    const handleChangeMonth = (offset) => {
        const next = new Date(viewYear, viewMonth + offset, 1);
        setViewYear(next.getFullYear());
        setViewMonth(next.getMonth());
    };

    const handleGoToday = () => {
        const now = new Date();
        setViewYear(now.getFullYear());
        setViewMonth(now.getMonth());
        setSelectedDate(getTodayKey());
    };

    const handleSelectDate = (dateKey) => {
        setSelectedDate(dateKey);
        setEditingNote(null);
        setShowForm(false);
    };

    const handleJumpToDate = (dateKey) => {
        const parsed = parseDateKey(dateKey);
        setViewYear(parsed.getFullYear());
        setViewMonth(parsed.getMonth());
        setSelectedDate(dateKey);
        setEditingNote(null);
        setShowForm(false);
        setActiveView("calendar");
    };

    const handleStartAdd = () => {
        setEditingNote(null);
        setShowForm(true);
    };

    const handleStartEdit = (note) => {
        setEditingNote({ ...note, date: getNoteDate(note) });
        setShowForm(true);
    };

    const handleCancelForm = () => {
        setEditingNote(null);
        setShowForm(false);
    };

    const handleSaveNote = async (payload) => {
        try {
            setSaving(true);
            setError("");
            if (editingNote) {
                const updated = await updateNote(editingNote._id, payload);
                setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
            } else {
                const created = await createNote(payload);
                setNotes((prev) => [created, ...prev]);
            }
            setSelectedDate(payload.date);
            setEditingNote(null);
            setShowForm(false);
        } catch (err) {
            handleApiError(err);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteNote = async (id) => {
        const confirmed = window.confirm("Delete this note?");
        if (!confirmed) return;

        try {
            setError("");
            await deleteNote(id);
            setNotes((prev) => prev.filter((n) => n._id !== id));
            if (editingNote && editingNote._id === id) {
                setEditingNote(null);
                setShowForm(false);
            }
        } catch (err) {
            handleApiError(err);
        }
    };

    const handleToggleBookmark = async (id) => {
        try {
            setError("");
            const updated = await toggleBookmark(id);
            setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
        } catch (err) {
            handleApiError(err);
        }
    };

    if (authChecking) {
        return (
            <div className="auth-page">
                <p className="muted">Checking session...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <AuthForm
                onLogin={handleLogin}
                onRegister={handleRegister}
                loading={authLoading}
                error={authError}
            />
        );
    }

    const bookmarkCount = notes.filter((n) => n.bookmarked).length;

    return (
        <div className="app-shell">
            <header className="topbar">
                <div className="brand">
                    <span className="brand-mark" aria-hidden="true">📅</span>
                    <div>
                        <h1>Calendar Notes</h1>
                        <p className="brand-subtitle">
                            {notes.length} {notes.length === 1 ? "note" : "notes"}
                            {bookmarkCount > 0 ? ` · ${bookmarkCount} bookmarked` : ""}
                        </p>
                    </div>
                </div>

                <div className="topbar-actions">
                    <nav className="view-switcher" aria-label="View switcher">
                        <button
                            type="button"
                            className={activeView === "calendar" ? "active" : ""}
                            onClick={() => setActiveView("calendar")}
                        >
                            Calendar
                        </button>
                        <button
                            type="button"
                            className={activeView === "notes" ? "active" : ""}
                            onClick={() => setActiveView("notes")}
                        >
                            Notes
                        </button>
                    </nav>

                    <div className="user-bar">
                        <span className="user-name" title={user.email}>
                            {user.name}
                        </span>
                        <button type="button" className="btn-secondary" onClick={handleLogout}>
                            Log out
                        </button>
                    </div>
                </div>
            </header>

            {error && (
                <div className="error-banner" role="alert">
                    <span>{error}</span>
                    <button type="button" className="btn-text" onClick={() => setError("")}>
                        Dismiss
                    </button>
                </div>
            )}

            <main className="main-content">
                {loading ? (
                    <div className="empty-state large">
                        <p>Loading your notes...</p>
                    </div>
                ) : activeView === "calendar" ? (
                    <CalendarView
                        year={viewYear}
                        monthIndex={viewMonth}
                        selectedDate={selectedDate}
                        notes={notes}
                        editingNote={editingNote}
                        showForm={showForm}
                        saving={saving}
                        onChangeMonth={handleChangeMonth}
                        onGoToday={handleGoToday}
                        onSelectDate={handleSelectDate}
                        onStartAdd={handleStartAdd}
                        onStartEdit={handleStartEdit}
                        onCancelForm={handleCancelForm}
                        onSaveNote={handleSaveNote}
                        onDeleteNote={handleDeleteNote}
                        onToggleBookmark={handleToggleBookmark}
                    />
                ) : (
                    <NotesView
                        notes={notes}
                        editingNote={editingNote}
                        saving={saving}
                        onJumpToDate={handleJumpToDate}
                        onStartEdit={handleStartEdit}
                        onCancelForm={handleCancelForm}
                        onSaveNote={handleSaveNote}
                        onDeleteNote={handleDeleteNote}
                        onToggleBookmark={handleToggleBookmark}
                    />
                )}
            </main>
        </div>
    );
}
