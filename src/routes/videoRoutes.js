const express = require("express");
const router = express.Router();
const videoController = require("../controllers/videoController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

// Public: Get video reels
router.get("/", videoController.getVideoItems);

// Protected: Admin Management
router.post("/", requireAuth, requireAdmin, upload.single("thumbnail"), videoController.createVideoItem);
router.put("/:id", requireAuth, requireAdmin, upload.single("thumbnail"), videoController.updateVideoItem);
router.delete("/:id", requireAuth, requireAdmin, videoController.deleteVideoItem);

module.exports = router;

