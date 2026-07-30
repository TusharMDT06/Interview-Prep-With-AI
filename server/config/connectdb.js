import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI?.trim();
        if (!uri) {
            throw new Error('MONGO_URI is not defined');
        }

        await mongoose.connect(uri);
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.log(`MongoDB connection failed: ${error}`);
        process.exit(1);
    }
}

export default connectDB;