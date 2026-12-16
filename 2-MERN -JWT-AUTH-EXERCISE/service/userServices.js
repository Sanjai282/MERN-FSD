const User = require("../model/userSchema");

const getUserById = async (id) =>
  User.findById(id).select("-password");

const getAllUsers = async () =>
  User.find().select("-password").sort({ createdAt: -1 });

const updateUser = async (id, updates) => {
  const user = await User.findById(id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.email !== undefined) user.email = updates.email;
  if (updates.age !== undefined) user.age = updates.age;
  if (updates.password !== undefined) user.password = updates.password;

  await user.save();
  return User.findById(id).select("-password");
};

const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }
  return user;
};

module.exports = {
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
};