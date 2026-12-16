require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../model/userSchema");

const run = async () => {
  await connectDB();
  const existing = await User.findOne({ role: "ADMIN" });
  if (existing) {
    console.log("Admin already exists");
    process.exit(0);
  }
  await User.create({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    age: Number(process.env.ADMIN_AGE),
    role: "ADMIN",
  });
  console.log("Admin created successfully");
  process.exit(0);
};

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
