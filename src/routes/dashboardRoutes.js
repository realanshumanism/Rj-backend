const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { requireAuth } = require("../middleware/authMiddleware");

// All dashboard endpoints require admin authentication
router.use(requireAuth);

router.get("/stats", dashboardController.getStats);

module.exports = router;

