const express = require("express");
const requestController = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.post("/", authorizeRoles("USER"), requestController.create);
router.get("/my", authorizeRoles("USER"), requestController.getMyRequests);
router.get("/", authorizeRoles("ADMIN"), requestController.getAllRequests);
router.get("/:id", requestController.getOne);
router.patch("/:id", requestController.edit);
router.patch("/:id/submit", requestController.submit);
router.delete("/:id", requestController.discard);
router.patch("/:id/cancel", requestController.cancel);
router.patch("/:id/status", authorizeRoles("ADMIN"), requestController.decide);

module.exports = router;
