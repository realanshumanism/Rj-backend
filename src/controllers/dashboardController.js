const { dashboardService } = require("../services/dataService");
const { success, error } = require("../utils/apiResponse");

/**
 * Get Admin Dashboard Overview & Metrics
 * GET /api/v1/dashboard/stats
 */
const getStats = async (req, res) => {
  try {
    const stats = await dashboardService.getStats();
    return success(res, stats, "Dashboard metrics retrieved successfully.");
  } catch (err) {
    console.error("Dashboard Stats Error:", err);
    return error(res, "Failed to load dashboard statistics.", 500);
  }
};

module.exports = { getStats };

