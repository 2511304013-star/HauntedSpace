import mongoose from 'mongoose';
import env from './env.js';

/**
 * Establish connection to MongoDB using Mongoose.
 */
export async function connectDB() {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[DB] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('[DB] MongoDB connection failed:', error.message);
    throw error;
  }
}
