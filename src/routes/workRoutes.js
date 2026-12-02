const express = require("express");
const router = express.Router();
const workController = require("../controllers/workController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

// Public: Get portfolio work items
router.get("/", workController.getWorkItems);

// Protected: Admin Management
router.post("/", requireAuth, requireAdmin, upload.single("image"), workController.createWorkItem);
router.put("/:id", requireAuth, requireAdmin, upload.single("image"), workController.updateWorkItem);
router.delete("/:id", requireAuth, requireAdmin, workController.deleteWorkItem);

module.exports = router;

