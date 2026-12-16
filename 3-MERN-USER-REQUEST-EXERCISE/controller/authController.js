const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const register = async (req, res, next) => {
  try {
    const user = await authServices.registerUser(req.body);
    const token = generateToken(res, user);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await authServices.loginUser(req.body);
    const token = generateToken(res, user);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  const { clearTokenCookie } = require("../utils/generateToken");
  clearTokenCookie(res);
  res.status(200).json({ success: true, message: "Logout successful" });
};

const getMe = (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

module.exports = { register, login, logout, getMe };