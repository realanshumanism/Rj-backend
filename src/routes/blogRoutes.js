const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

// Public routes
router.get("/", blogController.getPublishedBlogs);

// Protected Admin routes (define static /admin/all before /:slug)
router.get("/admin/all", requireAuth, requireAdmin, blogController.getAllBlogsAdmin);
router.post("/", requireAuth, requireAdmin, upload.single("coverImage"), blogController.createBlog);
router.put("/:id", requireAuth, requireAdmin, upload.single("coverImage"), blogController.updateBlog);
router.delete("/:id", requireAuth, requireAdmin, blogController.deleteBlog);

// Public single post route
router.get("/:slug", blogController.getBlogBySlug);

module.exports = router;

