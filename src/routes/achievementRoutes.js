const express = require("express");
const router = express.Router();
const achievementController = require("../controllers/achievementController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

// Public: Get achievements / milestones
router.get("/", achievementController.getAchievements);

// Protected: Admin Management
router.post("/", requireAuth, requireAdmin, achievementController.createAchievement);
router.put("/:id", requireAuth, requireAdmin, achievementController.updateAchievement);
router.delete("/:id", requireAuth, requireAdmin, achievementController.deleteAchievement);

module.exports = router;

