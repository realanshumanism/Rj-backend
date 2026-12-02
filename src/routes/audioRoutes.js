const express = require("express");
const router = express.Router();
const audioController = require("../controllers/audioController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

// Public: Get all active tracks for AudioPlayer
router.get("/", audioController.getAudioTracks);

// Protected: Admin Management
router.post("/", requireAuth, requireAdmin, upload.single("audioFile"), audioController.createAudioTrack);
router.put("/:id", requireAuth, requireAdmin, upload.single("audioFile"), audioController.updateAudioTrack);
router.delete("/:id", requireAuth, requireAdmin, audioController.deleteAudioTrack);

module.exports = router;

