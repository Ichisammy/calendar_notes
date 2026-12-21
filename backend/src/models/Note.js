import mongoose from "mongoose";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const noteSchema = new mongoose.Schema(
    {
        // Links each note to the user who created it
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User is required."],
            index: true,
        },
        // Stored as YYYY-MM-DD so timezone offsets never shift a note to another day
        date: {
            type: String,
            required: [true, "Date is required."],
            match: [DATE_REGEX, "Date must be in YYYY-MM-DD format."],
            index: true,
        },
        title: {
            type: String,
            required: [true, "Title is required."],
            trim: true,
            maxlength: [120, "Title cannot be longer than 120 characters."],
        },
        content: {
            type: String,
            required: [true, "Content is required."],
            trim: true,
            maxlength: [2000, "Content cannot be longer than 2000 characters."],
        },
        emoji: {
            type: String,
            default: "",
            trim: true,
            maxlength: [16, "Emoji field is too long."],
        },
        bookmarked: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    {
        timestamps: true, // Created At and Updated At
        collection: "notes",
    }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;