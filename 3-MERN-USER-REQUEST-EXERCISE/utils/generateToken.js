const jwt = require("jsonwebtoken");

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000,
});

const setTokenCookie = (res, token) => {
  res.cookie("token", token, getCookieOptions());
};

const clearTokenCookie = (res) => {
  res.clearCookie("token", getCookieOptions());
};

const generateToken = (res, user) => {
  const token = jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );

  setTokenCookie(res, token);
  return token;
};

module.exports = generateToken;
module.exports.generateToken = generateToken;
module.exports.setTokenCookie = setTokenCookie;
module.exports.clearTokenCookie = clearTokenCookie;
module.exports.getCookieOptions = getCookieOptions;