import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MONGO DB connected!");
    } catch (error) {
        console.error("Error connecting to MONGO DB!", error);
        process.exit(1); // Exit with failure
    }
};

