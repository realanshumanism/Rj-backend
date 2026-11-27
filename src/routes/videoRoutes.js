const express = require("express");
const router = express.Router();
const videoController = require("../controllers/videoController");
const { requireAuth } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

// Public: Get video reels
router.get("/", videoController.getVideoItems);

// Protected: Admin Management
router.post("/", requireAuth, upload.single("thumbnail"), videoController.createVideoItem);
router.put("/:id", requireAuth, upload.single("thumbnail"), videoController.updateVideoItem);
router.delete("/:id", requireAuth, videoController.deleteVideoItem);

module.exports = router;

