
import mongoose from "mongoose";

let cached = globalThis.mongooseConnection;

if (!cached) {
  cached = globalThis.mongooseConnection = {
    conn: null,
    promise: null
  };
}

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in environment variables");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 2 && cached.promise) {
    return cached.promise;
  }

  cached.promise = mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 15000,
    maxPoolSize: 10
  })
    .then((mongooseInstance) => {
      cached.conn = mongooseInstance;
      console.log("MongoDB connected successfully");
      return mongooseInstance;
    })
    .catch((error) => {
      cached.conn = null;
      cached.promise = null;
      console.error("MongoDB connection failed:", error.message);
      throw error;
    });

  return cached.promise;
};

export default connectDB;
