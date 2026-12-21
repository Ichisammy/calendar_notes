const API_BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "calendar_notes_token";

export function getStoredToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
    localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
    const token = getStoredToken();
    const headers = {
        "Content-Type": "application/json",
        ...options.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(data.message || "Something went wrong. Please try again.");
        error.status = response.status;
        error.retryAfter = data.retryAfter;
        throw error;
    }

    return data;
}

export function registerUser(payload) {
    return request("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export function loginUser(payload) {
    return request("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export function fetchCurrentUser() {
    return request("/auth/me");
}

export function fetchNotes(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            query.set(key, String(value));
        }
    });
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/notes${suffix}`);
}

export function createNote(payload) {
    return request("/notes", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export function updateNote(id, payload) {
    return request(`/notes/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });
}

export function toggleBookmark(id) {
    return request(`/notes/${id}/bookmark`, {
        method: "PATCH",
    });
}

export function deleteNote(id) {
    return request(`/notes/${id}`, {
        method: "DELETE",
    });
}
