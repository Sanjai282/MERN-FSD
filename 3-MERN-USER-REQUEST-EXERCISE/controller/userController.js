const userServices = require("../service/userServices");

const getProfile = (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

const getUser = async (req, res, next) => {
  try {
    const user = await userServices.getUserById(req.params.id);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userServices.getAllUsers();
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const userId = req.params.id || req.user._id;
    const allowedUpdates = {};

    ["name", "email", "password", "age"].forEach((field) => {
      if (req.body[field] !== undefined) allowedUpdates[field] = req.body[field];
    });

    const user = await userServices.updateUser(userId, allowedUpdates);
    res.status(200).json({ success: true, message: "User updated", user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id || req.user._id;
    await userServices.deleteUser(userId);
    res.status(200).json({ success: true, message: "User deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, getUser, getAllUsers, updateUser, deleteUser };