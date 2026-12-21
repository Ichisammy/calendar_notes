import test from "node:test";
import assert from "node:assert/strict";
import { buildMonthGrid, getNoteDate, toDateKey } from "./dateUtils.js";

test("toDateKey formats local dates as YYYY-MM-DD", () => {
    assert.equal(toDateKey(new Date(2026, 11, 21)), "2026-12-21");
    assert.equal(toDateKey(new Date(2026, 0, 5)), "2026-01-05");
});

test("buildMonthGrid pads weeks to multiples of 7", () => {
    const grid = buildMonthGrid(2026, 11); // December 2026
    assert.equal(grid.length % 7, 0);
    assert.equal(grid.filter(Boolean).length, 31);
    assert.equal(grid.includes("2026-12-01"), true);
    assert.equal(grid.includes("2026-12-31"), true);
});

test("getNoteDate uses note.date when present and falls back to createdAt", () => {
    assert.equal(
        getNoteDate({ date: "2026-12-21", createdAt: "2026-01-01T00:00:00.000Z" }),
        "2026-12-21"
    );
    const fallback = getNoteDate({ createdAt: "2026-12-21T10:28:57.371Z" });
    assert.match(fallback, /^\d{4}-\d{2}-\d{2}$/);
});
