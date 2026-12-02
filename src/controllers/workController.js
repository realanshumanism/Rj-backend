const { workService } = require("../services/dataService");
const { uploadMedia, deleteMedia } = require("../config/cloudinary");
const { success, error } = require("../utils/apiResponse");
const { pickFields, asQueryString } = require("../utils/pickFields");

const WORK_UPDATABLE_FIELDS = [
  "title",
  "category",
  "description",
  "location",
  "details",
  "hasVideo",
  "sortOrder",
];

/**
 * Public: Get Work / Portfolio Items
 * GET /api/v1/work
 */
const getWorkItems = async (req, res) => {
  try {
    const category = asQueryString(req.query.category);
    const items = await workService.getAll({ category });
    return success(res, items, `Found ${items.length} portfolio items.`);
  } catch (err) {
    console.error("Get Work Error:", err);
    return error(res, "Failed to load work items.", 500);
  }
};

/**
 * Admin: Add Work Item
 * POST /api/v1/work
 */
const createWorkItem = async (req, res) => {
  try {
    const { title, category, description, location, details, hasVideo } = req.body;

    if (!title || !category || !description || !details) {
      return error(res, "Title, category, description, and details are required.", 400);
    }

    let image = {
      url: "/images/gallery/radio/rj-studio.jpg",
      publicId: "",
    };

    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/work",
        resource_type: "image",
        mimetype: req.file.mimetype,
      });
      image = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (req.body.imageUrl) {
      image.url = req.body.imageUrl;
    }

    const workData = {
      title,
      category,
      description,
      image,
      location: location || "Udaipur, Rajasthan",
      details,
      hasVideo: hasVideo === true || hasVideo === "true",
    };

    const newItem = await workService.create(workData);
    return success(res, newItem, "Work item added successfully.", 201);
  } catch (err) {
    console.error("Create Work Error:", err);
    return error(res, "Failed to add work item.", 500);
  }
};

/**
 * Admin: Update Work Item
 * PUT /api/v1/work/:id
 */
const updateWorkItem = async (req, res) => {
  try {
    const updateData = pickFields(req.body, WORK_UPDATABLE_FIELDS);
    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/work",
        resource_type: "image",
        mimetype: req.file.mimetype,
      });
      updateData.image = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (typeof req.body.imageUrl === "string" && req.body.imageUrl.trim()) {
      updateData.image = {
        url: req.body.imageUrl.trim(),
        publicId: "",
      };
    }
    if (updateData.hasVideo !== undefined) {
      updateData.hasVideo = updateData.hasVideo === true || updateData.hasVideo === "true";
    }
    const updated = await workService.update(req.params.id, updateData);
    if (!updated) {
      return error(res, "Work item not found.", 404);
    }
    return success(res, updated, "Work item updated successfully.");
  } catch (err) {
    return error(res, "Failed to update work item.", 500);
  }
};

/**
 * Admin: Delete Work Item
 * DELETE /api/v1/work/:id
 */
const deleteWorkItem = async (req, res) => {
  try {
    const deleted = await workService.delete(req.params.id);
    if (!deleted) {
      return error(res, "Work item not found.", 404);
    }

    if (deleted.image?.publicId) {
      await deleteMedia(deleted.image.publicId, "image");
    }

    return success(res, null, "Work item deleted successfully.");
  } catch (err) {
    return error(res, "Failed to delete work item.", 500);
  }
};

module.exports = {
  getWorkItems,
  createWorkItem,
  updateWorkItem,
  deleteWorkItem,
};

