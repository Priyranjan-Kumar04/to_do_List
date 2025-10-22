const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error.message);
    console.warn('Continuing without a database connection. The API will not function, but the frontend can still be served.');
    // Do not exit the process so that static frontend can be served
    return null;
  }
};

module.exports = connectDB;
