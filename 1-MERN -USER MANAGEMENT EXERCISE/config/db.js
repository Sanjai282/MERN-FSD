const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoUri = process.env.mongoURI || process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("Missing mongoURI in the backend .env file");
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

module.exports = connectDB;