const express = require("express");
const router = express.Router();
const galleryController = require("../controllers/galleryController");
const { requireAuth } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

// Public: Get gallery images (with category filter)
router.get("/", galleryController.getGalleryItems);

// Protected: Admin Management
router.post("/", requireAuth, upload.single("image"), galleryController.createGalleryItem);
router.put("/:id", requireAuth, upload.single("image"), galleryController.updateGalleryItem);
router.delete("/:id", requireAuth, galleryController.deleteGalleryItem);

module.exports = router;

