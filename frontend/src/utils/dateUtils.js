// Small date helper module using local time so IST/UTC offsets don't shift dates

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export { WEEKDAYS };

export function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export function getTodayKey() {
    return toDateKey(new Date());
}

export function parseDateKey(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// Fallback to createdAt for older notes created before the date field existed
export function getNoteDate(note) {
    if (note.date && /^\d{4}-\d{2}-\d{2}$/.test(note.date)) {
        return note.date;
    }
    if (note.createdAt) {
        return toDateKey(new Date(note.createdAt));
    }
    return getTodayKey();
}

export function formatReadableDate(dateKey) {
    const date = parseDateKey(dateKey);
    return date.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export function formatMonthLabel(year, monthIndex) {
    return new Date(year, monthIndex, 1).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
    });
}

// Returns an array of cells for a standard Sunday-to-Saturday month grid.
// Leading/trailing empty slots are null.
export function buildMonthGrid(year, monthIndex) {
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i++) {
        cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        cells.push(toDateKey(new Date(year, monthIndex, day)));
    }
    while (cells.length % 7 !== 0) {
        cells.push(null);
    }

    return cells;
}
