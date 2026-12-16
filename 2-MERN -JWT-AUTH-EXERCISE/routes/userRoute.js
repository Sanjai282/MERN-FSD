const express = require("express");
const userController = require("../controller/userController");
const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", protect, userController.getProfile);
router.put("/profile", protect, userController.updateUser);
router.delete("/profile", protect, userController.deleteUser);

router.get("/", protect, authorizeRoles("ADMIN"), userController.getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, userController.getUser);
router.put("/:id", protect, ownProfileOrAdmin, userController.updateUser);
router.delete("/:id", protect, ownProfileOrAdmin, userController.deleteUser);

module.exports = router;