import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const dbState = {
  isMock: true
};

const connectDB = async () => {
  if (process.env.USE_MOCK_DB === 'true') {
    console.log('--------------------------------------------------');
    console.log('Database Status: Using mock JSON file database.');
    console.log('All changes will be saved in backend/data/db.json');
    console.log('--------------------------------------------------');
    dbState.isMock = true;
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/taskflow', {
      serverSelectionTimeoutMS: 3000 // Timeout fast if mongo is not running
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    dbState.isMock = false;
  } catch (error) {
    console.warn('--------------------------------------------------');
    console.warn('Database Error: Failed to connect to MongoDB.');
    console.warn('Falling back to local file-based database.');
    console.warn('All changes will be saved in backend/data/db.json');
    console.warn('--------------------------------------------------');
    dbState.isMock = true;
  }
};

export default connectDB;
