const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/furniture_store';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000 // fast fail if Mongo daemon is not running
    });
    isConnected = true;
    console.log(` MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.warn(`⚠️ MongoDB connection warning: ${error.message}`);
    console.warn('ℹ️ Running in resilient fallback mode (in-memory mock store enabled for seamless offline dev).');
  }
};

const getIsConnected = () => isConnected;

module.exports = { connectDB, getIsConnected };
