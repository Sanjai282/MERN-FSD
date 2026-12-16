const express = require("express");
const requestController = require("../controller/requestController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", requestController.createRequest);
router.get("/", requestController.getRequests);
router.get("/:id", requestController.getRequest);
router.put("/:id", requestController.updateRequest);
router.delete("/:id", requestController.deleteRequest);

module.exports = router;
