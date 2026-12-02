const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

// All dashboard endpoints require admin authentication & role verification
router.use(requireAuth, requireAdmin);

router.get("/stats", dashboardController.getStats);

module.exports = router;

