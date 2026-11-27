const express = require("express");
const router = express.Router();
const achievementController = require("../controllers/achievementController");
const { requireAuth } = require("../middleware/authMiddleware");

// Public: Get achievements / milestones
router.get("/", achievementController.getAchievements);

// Protected: Admin Management
router.post("/", requireAuth, achievementController.createAchievement);
router.put("/:id", requireAuth, achievementController.updateAchievement);
router.delete("/:id", requireAuth, achievementController.deleteAchievement);

module.exports = router;

