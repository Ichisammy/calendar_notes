import mongoose from "mongoose";
import Note from "../models/Note.js";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;

// Keep simple helper checks so routes return clean 400s instead of 500s
function isValidId(id) {
    return mongoose.Types.ObjectId.isValid(id);
}

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function handleError(res, error, fallbackMessage) {
    if (error.name === "ValidationError") {
        const firstMessage = Object.values(error.errors)[0]?.message || "Invalid note data.";
        return res.status(400).json({ message: firstMessage });
    }
    if (error.name === "CastError") {
        return res.status(400).json({ message: "Invalid note ID." });
    }
    console.error(fallbackMessage, error);
    return res.status(500).json({ message: "Internal server error." });
}

export async function getAllNotes(req, res) {
    try {
        const { date, month, bookmarked, search } = req.query;
        const filter = { user: req.userId };

        if (date) {
            if (!DATE_REGEX.test(date)) {
                return res.status(400).json({ message: "Query 'date' must be in YYYY-MM-DD format." });
            }
            filter.date = date;
        } else if (month) {
            if (!MONTH_REGEX.test(month)) {
                return res.status(400).json({ message: "Query 'month' must be in YYYY-MM format." });
            }
            filter.date = { $regex: `^${month}-` };
        }

        if (bookmarked === "true") {
            filter.bookmarked = true;
        } else if (bookmarked === "false") {
            filter.bookmarked = false;
        }

        if (search && search.trim()) {
            const pattern = new RegExp(escapeRegex(search.trim()), "i");
            filter.$or = [{ title: pattern }, { content: pattern }];
        }

        // Fixed: .sort() must run on the Mongoose query before awaiting it
        const notes = await Note.find(filter).sort({ date: -1, createdAt: -1 }); // Newest notes first
        res.status(200).json(notes);
    } catch (error) {
        handleError(res, error, "Error fetching notes:");
    }
}

export async function getNoteById(req, res) {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: "Invalid note ID." });
        }
        const note = await Note.findOne({ _id: req.params.id, user: req.userId });
        if (!note) return res.status(404).json({ message: "Note not found." });
        res.status(200).json(note);
    } catch (error) {
        handleError(res, error, "Error fetching note:");
    }
}

export async function createNote(req, res) {
    try {
        const { date, title, content, emoji = "", bookmarked = false } = req.body;
        const note = new Note({
            user: req.userId,
            date,
            title,
            content,
            emoji,
            bookmarked: Boolean(bookmarked),
        });
        const savedNote = await note.save();
        res.status(201).json(savedNote);
    } catch (error) {
        handleError(res, error, "Error creating note:");
    }
}

export async function updateNote(req, res) {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: "Invalid note ID." });
        }
        const { date, title, content, emoji = "", bookmarked = false } = req.body;
        const updatedNote = await Note.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            { date, title, content, emoji, bookmarked: Boolean(bookmarked) },
            { new: true, runValidators: true }
        );
        if (!updatedNote) return res.status(404).json({ message: "Note not found." });
        res.status(200).json(updatedNote);
    } catch (error) {
        handleError(res, error, "Error updating note:");
    }
}

export async function toggleBookmark(req, res) {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: "Invalid note ID." });
        }
        const note = await Note.findOne({ _id: req.params.id, user: req.userId });
        if (!note) return res.status(404).json({ message: "Note not found." });

        note.bookmarked = !note.bookmarked;
        const updatedNote = await note.save({ validateModifiedOnly: true });
        res.status(200).json(updatedNote);
    } catch (error) {
        handleError(res, error, "Error toggling bookmark:");
    }
}

export async function deleteNote(req, res) {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: "Invalid note ID." });
        }
        const deletedNote = await Note.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!deletedNote) return res.status(404).json({ message: "Note not found." });
        res.status(200).json({ message: "Note deleted successfully." });
    } catch (error) {
        handleError(res, error, "Error deleting note:");
    }
}

 