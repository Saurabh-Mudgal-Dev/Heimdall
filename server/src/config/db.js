const mongoose = require('mongoose');
const { mongoUri } = require('./env');

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(mongoUri, {
        dbName: 'heimdall',
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error(`Database connection error: ${error.message}`);
        throw error;
      });
  }

  return cachedPromise;
};

module.exports = connectDB;
