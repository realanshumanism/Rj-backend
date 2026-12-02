const { galleryService } = require("../services/dataService");
const { uploadMedia, deleteMedia } = require("../config/cloudinary");
const { success, error } = require("../utils/apiResponse");
const { pickFields, asQueryString } = require("../utils/pickFields");

const GALLERY_UPDATABLE_FIELDS = [
  "title",
  "category",
  "description",
  "location",
  "date",
  "featured",
  "sortOrder",
];

/**
 * Public: Get Gallery Items
 * GET /api/v1/gallery
 */
const getGalleryItems = async (req, res) => {
  try {
    const category = asQueryString(req.query.category);
    const featured = asQueryString(req.query.featured);
    const items = await galleryService.getAll({ category, featured });
    return success(res, items, `Found ${items.length} gallery items.`);
  } catch (err) {
    console.error("Get Gallery Error:", err);
    return error(res, "Failed to load gallery items.", 500);
  }
};

/**
 * Admin: Upload & Add Gallery Item
 * POST /api/v1/gallery
 */
const createGalleryItem = async (req, res) => {
  try {
    const { title, category, description, location, date, featured } = req.body;

    if (!title || !category) {
      return error(res, "Title and category are required.", 400);
    }

    let image = {
      url: "/images/gallery/radio/rj-studio.jpg",
      publicId: "",
    };

    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/gallery",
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

    const itemData = {
      title,
      image,
      category,
      description: description || "",
      location: location || "Udaipur, Rajasthan",
      date: date || new Date().toISOString().split("T")[0],
      featured: featured === "true" || featured === true,
    };

    const newItem = await galleryService.create(itemData);
    return success(res, newItem, "Gallery photo added successfully.", 201);
  } catch (err) {
    console.error("Create Gallery Error:", err);
    return error(res, "Failed to add gallery item.", 500);
  }
};

/**
 * Admin: Update Gallery Item
 * PUT /api/v1/gallery/:id
 */
const updateGalleryItem = async (req, res) => {
  try {
    const updateData = pickFields(req.body, GALLERY_UPDATABLE_FIELDS);
    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/gallery",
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
    if (updateData.featured !== undefined) {
      updateData.featured = updateData.featured === true || updateData.featured === "true";
    }
    const updated = await galleryService.update(req.params.id, updateData);
    if (!updated) {
      return error(res, "Gallery item not found.", 404);
    }
    return success(res, updated, "Gallery item updated successfully.");
  } catch (err) {
    return error(res, "Failed to update gallery item.", 500);
  }
};

/**
 * Admin: Delete Gallery Item
 * DELETE /api/v1/gallery/:id
 */
const deleteGalleryItem = async (req, res) => {
  try {
    const deleted = await galleryService.delete(req.params.id);
    if (!deleted) {
      return error(res, "Gallery item not found.", 404);
    }

    if (deleted.image?.publicId) {
      await deleteMedia(deleted.image.publicId, "image");
    }

    return success(res, null, "Gallery item deleted successfully.");
  } catch (err) {
    return error(res, "Failed to delete gallery item.", 500);
  }
};

module.exports = {
  getGalleryItems,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
};

