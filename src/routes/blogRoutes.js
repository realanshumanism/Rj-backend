const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const { requireAuth } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

// Public routes
router.get("/", blogController.getPublishedBlogs);

// Protected Admin routes (define static /admin/all before /:slug)
router.get("/admin/all", requireAuth, blogController.getAllBlogsAdmin);
router.post("/", requireAuth, upload.single("coverImage"), blogController.createBlog);
router.put("/:id", requireAuth, upload.single("coverImage"), blogController.updateBlog);
router.delete("/:id", requireAuth, blogController.deleteBlog);

// Public single post route
router.get("/:slug", blogController.getBlogBySlug);

module.exports = router;

