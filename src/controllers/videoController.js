const { videoService } = require("../services/dataService");
const { uploadMedia } = require("../config/cloudinary");
const { success, error } = require("../utils/apiResponse");
const { pickFields, asQueryString } = require("../utils/pickFields");

const VIDEO_UPDATABLE_FIELDS = [
  "title",
  "category",
  "duration",
  "description",
  "videoUrl",
  "views",
  "date",
  "location",
  "badge",
  "sortOrder",
];

/**
 * Public: Get Video Items
 * GET /api/v1/videos
 */
const getVideoItems = async (req, res) => {
  try {
    const category = asQueryString(req.query.category);
    const videos = await videoService.getAll({ category });
    return success(res, videos, `Found ${videos.length} videos.`);
  } catch (err) {
    console.error("Get Videos Error:", err);
    return error(res, "Failed to load videos.", 500);
  }
};

/**
 * Admin: Add Video Link
 * POST /api/v1/videos
 */
const createVideoItem = async (req, res) => {
  try {
    const { title, category, duration, description, videoUrl, views, location, badge } = req.body;

    if (!title || !category || !duration || !description || !videoUrl) {
      return error(res, "Title, category, duration, description, and videoUrl are required.", 400);
    }

    let thumbnail = {
      url: "/cultural.jpg",
      publicId: "",
    };

    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/videos",
        resource_type: "image",
        mimetype: req.file.mimetype,
      });
      thumbnail = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (req.body.thumbnailUrl) {
      thumbnail.url = req.body.thumbnailUrl;
    }

    const videoData = {
      title,
      category,
      duration,
      thumbnail,
      description,
      videoUrl,
      views: views || "1.0K",
      location: location || "Udaipur",
      badge: badge || "Featured",
    };

    const newVideo = await videoService.create(videoData);
    return success(res, newVideo, "Video item added successfully.", 201);
  } catch (err) {
    console.error("Create Video Error:", err);
    return error(res, "Failed to add video item.", 500);
  }
};

/**
 * Admin: Update Video Item
 * PUT /api/v1/videos/:id
 */
const updateVideoItem = async (req, res) => {
  try {
    const updateData = pickFields(req.body, VIDEO_UPDATABLE_FIELDS);
    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/videos",
        resource_type: "image",
        mimetype: req.file.mimetype,
      });
      updateData.thumbnail = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (typeof req.body.thumbnailUrl === "string" && req.body.thumbnailUrl.trim()) {
      updateData.thumbnail = {
        url: req.body.thumbnailUrl.trim(),
        publicId: "",
      };
    }
    const updated = await videoService.update(req.params.id, updateData);
    if (!updated) {
      return error(res, "Video item not found.", 404);
    }
    return success(res, updated, "Video item updated successfully.");
  } catch (err) {
    return error(res, "Failed to update video item.", 500);
  }
};

/**
 * Admin: Delete Video Item
 * DELETE /api/v1/videos/:id
 */
const deleteVideoItem = async (req, res) => {
  try {
    const deleted = await videoService.delete(req.params.id);
    if (!deleted) {
      return error(res, "Video item not found.", 404);
    }
    return success(res, null, "Video item deleted successfully.");
  } catch (err) {
    return error(res, "Failed to delete video item.", 500);
  }
};

module.exports = {
  getVideoItems,
  createVideoItem,
  updateVideoItem,
  deleteVideoItem,
};

