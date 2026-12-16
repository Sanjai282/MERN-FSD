const bcrypt = require("bcryptjs");
const User = require("../model/userSchema");

const registerUser = async (body) => {
  const { name, email, password, age } = body;
  if (!name || !email || !password || age === undefined) {
    const error = new Error("Name, email, password and age are required");
    error.status = 400;
    throw error;
  }
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    const error = new Error("Email already exists");
    error.status = 409;
    throw error;
  }
  return User.create({ name, email, password, age, role: "USER" });
};

const loginUser = async (body) => {
  const { email, password } = body;
  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.status = 400;
    throw error;
  }
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) {
    const error = new Error("User not found with this email");
    error.status = 404;
    throw error;
  }
  const matches = await bcrypt.compare(password, user.password);
  if (!matches) {
    const error = new Error("Incorrect password");
    error.status = 401;
    throw error;
  }
  return user;
};

module.exports = { registerUser, loginUser };
