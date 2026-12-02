const Admin = require("../models/Admin");
const Booking = require("../models/Booking");
const BlogPost = require("../models/BlogPost");
const AudioTrack = require("../models/AudioTrack");
const GalleryItem = require("../models/GalleryItem");
const VideoItem = require("../models/VideoItem");
const WorkItem = require("../models/WorkItem");
const Achievement = require("../models/Achievement");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ==========================================
// 1. ADMIN AUTHENTICATION SERVICE
// ==========================================
const adminService = {
  async findByUsername(identifier) {
    if (typeof identifier !== "string" || !identifier.trim()) {
      return null;
    }
    const clean = identifier.trim();
    return await Admin.findOne({
      $or: [{ username: clean }, { email: clean.toLowerCase() }],
    }).select("+password +refreshTokenHash +failedLoginAttempts +lockUntil");
  },

  async findById(id) {
    return await Admin.findById(id).select("-password -refreshTokenHash +passwordChangedAt");
  },

  async findByEmailForReset(email) {
    if (typeof email !== "string" || !email.trim()) {
      return null;
    }
    return await Admin.findOne({ email: email.trim().toLowerCase() }).select(
      "+password +refreshTokenHash +resetOtpHash +resetOtpExpiresAt +resetOtpAttempts"
    );
  },

  async updateLastLogin(id) {
    return await Admin.findByIdAndUpdate(id, { lastLogin: new Date() }, { new: true });
  },
};

// ==========================================
// 2. BOOKINGS & INQUIRIES SERVICE
// ==========================================
const bookingService = {
  async getAll(query = {}) {
    const filter = {};
    if (typeof query.status === "string" && query.status !== "all") {
      filter.status = query.status;
    }
    if (typeof query.service === "string" && query.service !== "all") {
      filter.service = query.service;
    }
    return await Booking.find(filter).sort({ createdAt: -1 });
  },

  async getById(id) {
    return await Booking.findById(id);
  },

  async create(data) {
    return await Booking.create(data);
  },

  async updateStatus(id, status, adminNotes = null) {
    const updateData = { status };
    if (adminNotes !== null && adminNotes !== undefined) {
      updateData.adminNotes = adminNotes;
    }
    return await Booking.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  },

  async delete(id) {
    return await Booking.findByIdAndDelete(id);
  },
};

// ==========================================
// 3. BLOG POSTS SERVICE
// ==========================================
const blogService = {
  async getAll(query = {}) {
    const cleanCategory =
      typeof query.category === "string" ? query.category.trim() : undefined;
    const cleanSearch =
      typeof query.search === "string" ? query.search.trim().slice(0, 100) : undefined;

    const filter = {};
    if (query.published !== undefined) filter.published = query.published === "true";
    if (cleanCategory && cleanCategory !== "All") filter.category = cleanCategory;
    if (cleanSearch) {
      const safeRegex = escapeRegex(cleanSearch);
      filter.$or = [
        { title: { $regex: safeRegex, $options: "i" } },
        { excerpt: { $regex: safeRegex, $options: "i" } },
      ];
    }
    return await BlogPost.find(filter).sort({ createdAt: -1 });
  },

  async getBySlug(slug, options = {}) {
    if (typeof slug !== "string" || !slug.trim()) return null;
    const filter = { slug: slug.trim().toLowerCase() };
    if (options.onlyPublished) {
      filter.published = true;
    }
    return await BlogPost.findOneAndUpdate(
      filter,
      { $inc: { views: 1 } },
      { new: true }
    );
  },

  async getById(id) {
    return await BlogPost.findById(id);
  },

  async create(data) {
    return await BlogPost.create(data);
  },

  async update(id, data) {
    return await BlogPost.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  async delete(id) {
    return await BlogPost.findByIdAndDelete(id);
  },
};

// ==========================================
// 4. AUDIO TRACKS SERVICE
// ==========================================
const audioService = {
  async getAll(query = {}) {
    const filter = {};
    if (query.active !== undefined) filter.active = query.active === "true";
    if (typeof query.category === "string" && query.category !== "All") {
      filter.category = query.category;
    }
    return await AudioTrack.find(filter).sort({ sortOrder: 1, createdAt: -1 });
  },

  async create(data) {
    return await AudioTrack.create(data);
  },

  async update(id, data) {
    return await AudioTrack.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  async delete(id) {
    return await AudioTrack.findByIdAndDelete(id);
  },
};

// ==========================================
// 5. GALLERY ITEMS SERVICE
// ==========================================
const galleryService = {
  async getAll(query = {}) {
    const filter = {};
    if (typeof query.category === "string" && query.category !== "All") {
      filter.category = query.category;
    }
    if (query.featured) filter.featured = query.featured === "true";
    return await GalleryItem.find(filter).sort({ sortOrder: 1, createdAt: -1 });
  },

  async create(data) {
    return await GalleryItem.create(data);
  },

  async update(id, data) {
    return await GalleryItem.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  async delete(id) {
    return await GalleryItem.findByIdAndDelete(id);
  },
};

// ==========================================
// 6. VIDEO ITEMS SERVICE
// ==========================================
const videoService = {
  async getAll(query = {}) {
    const filter = {};
    if (typeof query.category === "string" && query.category !== "ALL") {
      filter.category = query.category;
    }
    return await VideoItem.find(filter).sort({ sortOrder: 1, createdAt: -1 });
  },

  async create(data) {
    return await VideoItem.create(data);
  },

  async update(id, data) {
    return await VideoItem.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  async delete(id) {
    return await VideoItem.findByIdAndDelete(id);
  },
};

// ==========================================
// 7. WORK / PORTFOLIO SERVICE
// ==========================================
const workService = {
  async getAll(query = {}) {
    const filter = {};
    if (typeof query.category === "string" && query.category !== "ALL") {
      filter.category = query.category;
    }
    return await WorkItem.find(filter).sort({ sortOrder: 1, createdAt: -1 });
  },

  async create(data) {
    return await WorkItem.create(data);
  },

  async update(id, data) {
    return await WorkItem.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  async delete(id) {
    return await WorkItem.findByIdAndDelete(id);
  },
};

// ==========================================
// 8. ACHIEVEMENTS & MILESTONES SERVICE
// ==========================================
const achievementService = {
  async getAll() {
    return await Achievement.find().sort({ sortOrder: 1, createdAt: -1 });
  },

  async create(data) {
    return await Achievement.create(data);
  },

  async update(id, data) {
    return await Achievement.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  },

  async delete(id) {
    return await Achievement.findByIdAndDelete(id);
  },
};

// ==========================================
// 9. DASHBOARD STATS AGGREGATOR
// ==========================================
const dashboardService = {
  async getStats() {
    const [
      totalBookings,
      pendingBookings,
      confirmedBookings,
      totalBlogs,
      totalAudio,
      totalGallery,
      totalVideos,
      recentBookings,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "confirmed" }),
      BlogPost.countDocuments(),
      AudioTrack.countDocuments({ active: true }),
      GalleryItem.countDocuments(),
      VideoItem.countDocuments(),
      Booking.find().sort({ createdAt: -1 }).limit(5),
    ]);

    return {
      databaseMode: "MongoDB Connected",
      counts: {
        totalBookings,
        pendingBookings,
        confirmedBookings,
        totalBlogs,
        totalAudio,
        totalGallery,
        totalVideos,
      },
      recentBookings,
    };
  },
};

module.exports = {
  adminService,
  bookingService,
  blogService,
  audioService,
  galleryService,
  videoService,
  workService,
  achievementService,
  dashboardService,
};
