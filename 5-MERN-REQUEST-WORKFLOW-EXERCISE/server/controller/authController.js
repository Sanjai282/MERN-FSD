const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  age: user.age,
  role: user.role,
});

const register = async (req, res, next) => {
  try {
    const user = await authServices.registerUser(req.body);
    generateToken(res, user);
    res.status(201).json({ success: true, message: "User registered successfully", user: publicUser(user) });
  } catch (error) { next(error); }
};

const login = async (req, res, next) => {
  try {
    const user = await authServices.loginUser(req.body);
    generateToken(res, user);
    res.status(200).json({ success: true, message: "Login successful", user: publicUser(user) });
  } catch (error) { next(error); }
};

const logout = (req, res) => {
  generateToken.clearTokenCookie(res);
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

const getMe = (req, res) => {
  res.status(200).json({ success: true, message: "Profile fetched successfully", user: publicUser(req.user) });
};

module.exports = { register, login, logout, getMe };
