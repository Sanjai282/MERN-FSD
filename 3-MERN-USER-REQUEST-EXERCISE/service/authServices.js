const bcrypt = require("bcryptjs");
const User = require("../model/userSchema");

const registerUser = async ({ name, email, password, age }) => {
  if (
    !name?.trim() ||
    !email?.trim() ||
    !password ||
    age === undefined ||
    age === null
  ) {
    const error = new Error("Name, email, password and age are required");
    error.statusCode = 400;
    throw error;
  }
  const normalizedEmail = email?.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    const error = new Error("Email already exists");
    error.statusCode = 409;
    throw error;
  }

  return User.create({
    name,
    email: normalizedEmail,
    password,
    age,
    role: "USER",
  });
};

const loginUser = async ({ email, password }) => {
  if (!email?.trim() || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email?.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return user;
};

module.exports = { registerUser, loginUser };