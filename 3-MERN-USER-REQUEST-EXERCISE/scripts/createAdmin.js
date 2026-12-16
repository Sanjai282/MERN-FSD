require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createAdmin = async () => {
  try {
    const requiredEnv = [
      "MONGO_URI",
      "ADMIN_NAME",
      "ADMIN_EMAIL",
      "ADMIN_PASSWORD",
      "ADMIN_AGE",
    ];
    const missingEnv = requiredEnv.filter((key) => !process.env[key]);

    if (missingEnv.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missingEnv.join(", ")}`
      );
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    const adminData = {
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      age: Number(process.env.ADMIN_AGE),
      role: "ADMIN",
    };

    const existingAdmin = await User.findOne({ email: adminData.email });
    if (existingAdmin) {
      console.log("Admin already exists.");
      return;
    }

    await User.create(adminData);
    console.log("Admin created successfully.");
  } catch (error) {
    console.error("Failed to create admin:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    delete process.env.ADMIN_PASSWORD;
    if (mongoose.connection.readyState !== 0) {
      console.error("Failed to close MongoDB connection.");
    }
  }
};

createAdmin();