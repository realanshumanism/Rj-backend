const { blogService } = require("../services/dataService");
const { uploadMedia, deleteMedia } = require("../config/cloudinary");
const { success, error } = require("../utils/apiResponse");
const { pickFields, asQueryString } = require("../utils/pickFields");

const BLOG_UPDATABLE_FIELDS = [
  "title",
  "slug",
  "excerpt",
  "content",
  "category",
  "readTime",
  "author",
  "tags",
  "featured",
  "published",
  "publishedDate",
];

/**
 * Public: Get Published Blogs
 * GET /api/v1/blogs
 */
const getPublishedBlogs = async (req, res) => {
  try {
    const category = asQueryString(req.query.category);
    const search = asQueryString(req.query.search, 100);
    const blogs = await blogService.getAll({ published: "true", category, search });
    return success(res, blogs, `Found ${blogs.length} published blog posts.`);
  } catch (err) {
    console.error("Get Published Blogs Error:", err);
    return error(res, "Failed to load blog posts.", 500);
  }
};

/**
 * Public: Get Single Blog by Slug
 * GET /api/v1/blogs/:slug
 */
const getBlogBySlug = async (req, res) => {
  try {
    const post = await blogService.getBySlug(req.params.slug, { onlyPublished: true });
    if (!post) {
      return error(res, "Blog post not found.", 404);
    }
    return success(res, post, "Blog post retrieved successfully.");
  } catch (err) {
    return error(res, "Failed to fetch blog post.", 500);
  }
};

/**
 * Admin: Get All Blogs (including drafts)
 * GET /api/v1/blogs/admin/all
 */
const getAllBlogsAdmin = async (req, res) => {
  try {
    const blogs = await blogService.getAll({});
    return success(res, blogs, `Retrieved ${blogs.length} total blog posts for admin.`);
  } catch (err) {
    return error(res, "Failed to fetch admin blogs.", 500);
  }
};

/**
 * Admin: Create New Blog Post
 * POST /api/v1/blogs
 */
const createBlog = async (req, res) => {
  try {
    const { title, excerpt, content, category, readTime, author, tags, featured, published, slug } = req.body;

    if (!title || !excerpt || !category) {
      return error(res, "Title, excerpt, and category are required.", 400);
    }

    let parsedContent = content;
    if (typeof content === "string") {
      try {
        parsedContent = JSON.parse(content);
      } catch (e) {
        parsedContent = content.split("\n\n").filter(Boolean);
      }
    }

    let coverImage = {
      url: "/rj.jpg",
      publicId: "",
    };

    // If file uploaded via Multer
    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/blogs",
        resource_type: "image",
        mimetype: req.file.mimetype,
      });
      coverImage = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (req.body.coverImageUrl) {
      coverImage.url = req.body.coverImageUrl;
    }

    let parsedTags = tags;
    if (typeof tags === "string") {
      parsedTags = tags.split(",").map((t) => t.trim()).filter(Boolean);
    }

    const postData = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      excerpt,
      content: Array.isArray(parsedContent) ? parsedContent : [parsedContent],
      category,
      coverImage,
      readTime: readTime || "4 min read",
      author: author || "RJ Anshuman",
      tags: parsedTags || ["Radio", "Udaipur"],
      featured: featured === true || featured === "true",
      published: published === undefined ? true : (published === true || published === "true"),
    };

    const newPost = await blogService.create(postData);
    return success(res, newPost, "Blog post created successfully.", 201);
  } catch (err) {
    console.error("Create Blog Error:", err);
    return error(res, "Failed to create blog post.", 500);
  }
};

/**
 * Admin: Update Blog Post
 * PUT /api/v1/blogs/:id
 */
const updateBlog = async (req, res) => {
  try {
    const post = await blogService.getById(req.params.id);
    if (!post) {
      return error(res, "Blog post not found.", 404);
    }

    const updatePayload = pickFields(req.body, BLOG_UPDATABLE_FIELDS);

    if (req.file) {
      // If updating with new file, upload to Cloudinary
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/blogs",
        resource_type: "image",
        mimetype: req.file.mimetype,
      });
      // Delete old asset if available
      if (post.coverImage?.publicId) {
        await deleteMedia(post.coverImage.publicId, "image");
      }
      updatePayload.coverImage = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (req.body.coverImageUrl) {
      updatePayload.coverImage = {
        url: req.body.coverImageUrl,
        publicId: post.coverImage?.publicId || "",
      };
    }

    if (typeof updatePayload.content === "string") {
      try {
        updatePayload.content = JSON.parse(updatePayload.content);
      } catch (e) {
        updatePayload.content = updatePayload.content.split("\n\n").filter(Boolean);
      }
    }

    if (typeof updatePayload.tags === "string") {
      updatePayload.tags = updatePayload.tags.split(",").map((t) => t.trim()).filter(Boolean);
    }

    const updated = await blogService.update(req.params.id, updatePayload);
    return success(res, updated, "Blog post updated successfully.");
  } catch (err) {
    console.error("Update Blog Error:", err);
    return error(res, "Failed to update blog post.", 500);
  }
};

/**
 * Admin: Delete Blog Post
 * DELETE /api/v1/blogs/:id
 */
const deleteBlog = async (req, res) => {
  try {
    const post = await blogService.getById(req.params.id);
    if (!post) {
      return error(res, "Blog post not found.", 404);
    }

    if (post.coverImage?.publicId) {
      await deleteMedia(post.coverImage.publicId, "image");
    }

    await blogService.delete(req.params.id);
    return success(res, null, "Blog post deleted successfully.");
  } catch (err) {
    return error(res, "Failed to delete blog post.", 500);
  }
};

module.exports = {
  getPublishedBlogs,
  getBlogBySlug,
  getAllBlogsAdmin,
  createBlog,
  updateBlog,
  deleteBlog,
};

