import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        const dbName = process.env.MONGODB_DB_NAME || "notes_db";
        await mongoose.connect(process.env.MONGODB_URI, { dbName });
        console.log(`MONGO DB connected! (db: ${dbName})`);
    } catch (error) {
        console.error("Error connecting to MONGO DB!", error);
        process.exit(1); // Exit with failure
    }
};

