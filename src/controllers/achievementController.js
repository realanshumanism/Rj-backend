const { achievementService } = require("../services/dataService");
const { success, error } = require("../utils/apiResponse");
const { pickFields } = require("../utils/pickFields");

const ACHIEVEMENT_UPDATABLE_FIELDS = [
  "year",
  "title",
  "organization",
  "category",
  "description",
  "badge",
  "sortOrder",
];

/**
 * Public: Get Career Milestones & Achievements
 * GET /api/v1/achievements
 */
const getAchievements = async (req, res) => {
  try {
    const achievements = await achievementService.getAll();
    return success(res, achievements, `Found ${achievements.length} milestones.`);
  } catch (err) {
    console.error("Get Achievements Error:", err);
    return error(res, "Failed to load achievements.", 500);
  }
};

/**
 * Admin: Add Achievement
 * POST /api/v1/achievements
 */
const createAchievement = async (req, res) => {
  try {
    const { year, title, organization, category, description, badge } = req.body;

    if (!year || !title || !organization || !category || !description || !badge) {
      return error(res, "All fields (year, title, organization, category, description, badge) are required.", 400);
    }

    const newItem = await achievementService.create({
      year,
      title,
      organization,
      category,
      description,
      badge,
    });

    return success(res, newItem, "Achievement milestone added successfully.", 201);
  } catch (err) {
    return error(res, "Failed to create achievement.", 500);
  }
};

/**
 * Admin: Update Achievement
 * PUT /api/v1/achievements/:id
 */
const updateAchievement = async (req, res) => {
  try {
    const updateData = pickFields(req.body, ACHIEVEMENT_UPDATABLE_FIELDS);
    const updated = await achievementService.update(req.params.id, updateData);
    if (!updated) {
      return error(res, "Achievement milestone not found.", 404);
    }
    return success(res, updated, "Achievement updated successfully.");
  } catch (err) {
    return error(res, "Failed to update achievement.", 500);
  }
};

/**
 * Admin: Delete Achievement
 * DELETE /api/v1/achievements/:id
 */
const deleteAchievement = async (req, res) => {
  try {
    const deleted = await achievementService.delete(req.params.id);
    if (!deleted) {
      return error(res, "Achievement milestone not found.", 404);
    }
    return success(res, null, "Achievement deleted successfully.");
  } catch (err) {
    return error(res, "Failed to delete achievement.", 500);
  }
};

module.exports = {
  getAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
};

