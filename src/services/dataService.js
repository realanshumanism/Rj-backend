const mongoose = require("mongoose");
const Admin = require("../models/Admin");
const Booking = require("../models/Booking");
const BlogPost = require("../models/BlogPost");
const AudioTrack = require("../models/AudioTrack");
const GalleryItem = require("../models/GalleryItem");
const VideoItem = require("../models/VideoItem");
const WorkItem = require("../models/WorkItem");
const Achievement = require("../models/Achievement");
const seedData = require("../utils/seedData");

// In-Memory Development Store (Cloned from seed data)
const mockStore = {
  admins: [seedData.initialAdmin],
  bookings: [...seedData.initialBookings],
  blogs: [...seedData.initialBlogs],
  audioTracks: [...seedData.initialAudioTracks],
  gallery: [...seedData.initialGallery],
  videos: [...seedData.initialVideos],
  work: [...seedData.initialWork],
  achievements: [...seedData.initialAchievements],
};

const isDBConnected = () => {
  return mongoose.connection && mongoose.connection.readyState === 1;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ==========================================
// 1. ADMIN AUTHENTICATION SERVICE
// ==========================================
const adminService = {
  async findByUsername(username) {
    if (typeof username !== "string" || !username.trim()) {
      return null;
    }
    const cleanUsername = username.trim();
    if (isDBConnected()) {
      return await Admin.findOne({ username: cleanUsername }).select("+password +refreshTokenHash");
    }
    return mockStore.admins.find(
      (a) => a.username.toLowerCase() === cleanUsername.toLowerCase()
    );
  },

  async findById(id) {
    if (isDBConnected()) {
      return await Admin.findById(id).select("-password -refreshTokenHash");
    }
    const admin = mockStore.admins.find((a) => a._id === id || a.id === id);
    if (!admin) return null;
    const { password, refreshTokenHash, ...safeAdmin } = admin;
    return safeAdmin;
  },

  async updateLastLogin(id) {
    if (isDBConnected()) {
      return await Admin.findByIdAndUpdate(id, { lastLogin: new Date() }, { new: true });
    }
    const admin = mockStore.admins.find((a) => a._id === id || a.id === id);
    if (admin) {
      admin.lastLogin = new Date().toISOString();
    }
    return admin;
  },
};

// ==========================================
// 2. BOOKINGS & INQUIRIES SERVICE
// ==========================================
const bookingService = {
  async getAll(query = {}) {
    if (isDBConnected()) {
      const filter = {};
      if (query.status && query.status !== "all") filter.status = query.status;
      if (query.service && query.service !== "all") filter.service = query.service;
      return await Booking.find(filter).sort({ createdAt: -1 });
    }

    let results = [...mockStore.bookings];
    if (query.status && query.status !== "all") {
      results = results.filter((b) => b.status === query.status);
    }
    if (query.service && query.service !== "all") {
      results = results.filter((b) => b.service === query.service);
    }
    return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getById(id) {
    if (isDBConnected()) {
      return await Booking.findById(id);
    }
    return mockStore.bookings.find((b) => b._id === id || b.id === id);
  },

  async create(data) {
    if (isDBConnected()) {
      return await Booking.create(data);
    }
    const newBooking = {
      _id: `book-${Date.now()}`,
      status: "pending",
      adminNotes: "",
      createdAt: new Date().toISOString(),
      ...data,
    };
    mockStore.bookings.unshift(newBooking);
    return newBooking;
  },

  async updateStatus(id, status, adminNotes = null) {
    if (isDBConnected()) {
      const updateData = { status };
      if (adminNotes !== null) updateData.adminNotes = adminNotes;
      return await Booking.findByIdAndUpdate(id, updateData, { new: true });
    }
    const booking = mockStore.bookings.find((b) => b._id === id || b.id === id);
    if (booking) {
      booking.status = status;
      if (adminNotes !== null) booking.adminNotes = adminNotes;
    }
    return booking;
  },

  async delete(id) {
    if (isDBConnected()) {
      return await Booking.findByIdAndDelete(id);
    }
    const idx = mockStore.bookings.findIndex((b) => b._id === id || b.id === id);
    if (idx !== -1) {
      return mockStore.bookings.splice(idx, 1)[0];
    }
    return null;
  },
};

// ==========================================
// 3. BLOG POSTS SERVICE
// ==========================================
const blogService = {
  async getAll(query = {}) {
    const cleanCategory = typeof query.category === "string" ? query.category.trim() : undefined;
    const cleanSearch = typeof query.search === "string" ? query.search.trim().slice(0, 100) : undefined;

    if (isDBConnected()) {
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
    }

    let results = [...mockStore.blogs];
    if (query.published !== undefined) {
      const isPub = query.published === "true";
      results = results.filter((b) => Boolean(b.published) === isPub);
    }
    if (cleanCategory && cleanCategory !== "All") {
      results = results.filter((b) => b.category.toLowerCase() === cleanCategory.toLowerCase());
    }
    if (cleanSearch) {
      const s = cleanSearch.toLowerCase();
      results = results.filter(
        (b) =>
          b.title.toLowerCase().includes(s) ||
          b.excerpt.toLowerCase().includes(s) ||
          (b.tags && b.tags.some((t) => t.toLowerCase().includes(s)))
      );
    }
    return results;
  },

  async getBySlug(slug) {
    if (isDBConnected()) {
      const post = await BlogPost.findOne({ slug });
      if (post) {
        post.views = (post.views || 0) + 1;
        await post.save();
      }
      return post;
    }
    const post = mockStore.blogs.find((b) => b.slug === slug);
    if (post) post.views = (post.views || 0) + 1;
    return post;
  },

  async getById(id) {
    if (isDBConnected()) {
      return await BlogPost.findById(id);
    }
    return mockStore.blogs.find((b) => b._id === id || b.id === id);
  },

  async create(data) {
    if (isDBConnected()) {
      return await BlogPost.create(data);
    }
    const newBlog = {
      _id: `blog-${Date.now()}`,
      slug: data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      publishedDate: new Date().toISOString().split("T")[0],
      readTime: data.readTime || "4 min read",
      author: data.author || "RJ Anshuman",
      views: 0,
      published: data.published !== undefined ? data.published : true,
      featured: Boolean(data.featured),
      createdAt: new Date().toISOString(),
      ...data,
    };
    mockStore.blogs.unshift(newBlog);
    return newBlog;
  },

  async update(id, data) {
    if (isDBConnected()) {
      return await BlogPost.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }
    const idx = mockStore.blogs.findIndex((b) => b._id === id || b.id === id);
    if (idx !== -1) {
      mockStore.blogs[idx] = { ...mockStore.blogs[idx], ...data };
      return mockStore.blogs[idx];
    }
    return null;
  },

  async delete(id) {
    if (isDBConnected()) {
      return await BlogPost.findByIdAndDelete(id);
    }
    const idx = mockStore.blogs.findIndex((b) => b._id === id || b.id === id);
    if (idx !== -1) {
      return mockStore.blogs.splice(idx, 1)[0];
    }
    return null;
  },
};

// ==========================================
// 4. AUDIO TRACKS SERVICE
// ==========================================
const audioService = {
  async getAll(query = {}) {
    if (isDBConnected()) {
      const filter = {};
      if (query.active !== undefined) filter.active = query.active === "true";
      if (query.category && query.category !== "All") filter.category = query.category;
      return await AudioTrack.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    }

    let results = [...mockStore.audioTracks];
    if (query.active !== undefined) {
      results = results.filter((a) => Boolean(a.active) === (query.active === "true"));
    }
    if (query.category && query.category !== "All") {
      results = results.filter((a) => a.category.toLowerCase() === query.category.toLowerCase());
    }
    return results.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },

  async create(data) {
    if (isDBConnected()) {
      return await AudioTrack.create(data);
    }
    const newTrack = {
      _id: `track-${Date.now()}`,
      station: data.station || "92.7 BIG FM",
      badge: data.badge || "Live Radio",
      isSample: data.isSample !== undefined ? data.isSample : true,
      active: data.active !== undefined ? data.active : true,
      sortOrder: mockStore.audioTracks.length + 1,
      createdAt: new Date().toISOString(),
      ...data,
    };
    mockStore.audioTracks.push(newTrack);
    return newTrack;
  },

  async update(id, data) {
    if (isDBConnected()) {
      return await AudioTrack.findByIdAndUpdate(id, data, { new: true });
    }
    const idx = mockStore.audioTracks.findIndex((a) => a._id === id || a.id === id);
    if (idx !== -1) {
      mockStore.audioTracks[idx] = { ...mockStore.audioTracks[idx], ...data };
      return mockStore.audioTracks[idx];
    }
    return null;
  },

  async delete(id) {
    if (isDBConnected()) {
      return await AudioTrack.findByIdAndDelete(id);
    }
    const idx = mockStore.audioTracks.findIndex((a) => a._id === id || a.id === id);
    if (idx !== -1) {
      return mockStore.audioTracks.splice(idx, 1)[0];
    }
    return null;
  },
};

// ==========================================
// 5. GALLERY ITEMS SERVICE
// ==========================================
const galleryService = {
  async getAll(query = {}) {
    if (isDBConnected()) {
      const filter = {};
      if (query.category && query.category !== "All") filter.category = query.category;
      if (query.featured) filter.featured = query.featured === "true";
      return await GalleryItem.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    }

    let results = [...mockStore.gallery];
    if (query.category && query.category !== "All") {
      results = results.filter((g) => g.category.toLowerCase() === query.category.toLowerCase());
    }
    if (query.featured) {
      results = results.filter((g) => Boolean(g.featured) === (query.featured === "true"));
    }
    return results.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },

  async create(data) {
    if (isDBConnected()) {
      return await GalleryItem.create(data);
    }
    const newItem = {
      _id: `gal-${Date.now()}`,
      location: data.location || "Udaipur, Rajasthan",
      date: data.date || new Date().toISOString().split("T")[0],
      featured: Boolean(data.featured),
      sortOrder: mockStore.gallery.length + 1,
      createdAt: new Date().toISOString(),
      ...data,
    };
    mockStore.gallery.push(newItem);
    return newItem;
  },

  async update(id, data) {
    if (isDBConnected()) {
      return await GalleryItem.findByIdAndUpdate(id, data, { new: true });
    }
    const idx = mockStore.gallery.findIndex((g) => g._id === id || g.id === id);
    if (idx !== -1) {
      mockStore.gallery[idx] = { ...mockStore.gallery[idx], ...data };
      return mockStore.gallery[idx];
    }
    return null;
  },

  async delete(id) {
    if (isDBConnected()) {
      return await GalleryItem.findByIdAndDelete(id);
    }
    const idx = mockStore.gallery.findIndex((g) => g._id === id || g.id === id);
    if (idx !== -1) {
      return mockStore.gallery.splice(idx, 1)[0];
    }
    return null;
  },
};

// ==========================================
// 6. VIDEO ITEMS SERVICE
// ==========================================
const videoService = {
  async getAll(query = {}) {
    if (isDBConnected()) {
      const filter = {};
      if (query.category && query.category !== "ALL") filter.category = query.category;
      return await VideoItem.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    }

    let results = [...mockStore.videos];
    if (query.category && query.category !== "ALL") {
      results = results.filter((v) => v.category.toLowerCase() === query.category.toLowerCase());
    }
    return results.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },

  async create(data) {
    if (isDBConnected()) {
      return await VideoItem.create(data);
    }
    const newItem = {
      _id: `vid-${Date.now()}`,
      views: data.views || "1.0K",
      location: data.location || "Udaipur",
      badge: data.badge || "Featured",
      date: data.date || "2026",
      sortOrder: mockStore.videos.length + 1,
      createdAt: new Date().toISOString(),
      ...data,
    };
    mockStore.videos.push(newItem);
    return newItem;
  },

  async update(id, data) {
    if (isDBConnected()) {
      return await VideoItem.findByIdAndUpdate(id, data, { new: true });
    }
    const idx = mockStore.videos.findIndex((v) => v._id === id || v.id === id);
    if (idx !== -1) {
      mockStore.videos[idx] = { ...mockStore.videos[idx], ...data };
      return mockStore.videos[idx];
    }
    return null;
  },

  async delete(id) {
    if (isDBConnected()) {
      return await VideoItem.findByIdAndDelete(id);
    }
    const idx = mockStore.videos.findIndex((v) => v._id === id || v.id === id);
    if (idx !== -1) {
      return mockStore.videos.splice(idx, 1)[0];
    }
    return null;
  },
};

// ==========================================
// 7. WORK / PORTFOLIO SERVICE
// ==========================================
const workService = {
  async getAll(query = {}) {
    if (isDBConnected()) {
      const filter = {};
      if (query.category && query.category !== "ALL") filter.category = query.category;
      return await WorkItem.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    }

    let results = [...mockStore.work];
    if (query.category && query.category !== "ALL") {
      results = results.filter((w) => w.category === query.category);
    }
    return results;
  },

  async create(data) {
    if (isDBConnected()) {
      return await WorkItem.create(data);
    }
    const newItem = {
      _id: `work-${Date.now()}`,
      sortOrder: mockStore.work.length + 1,
      createdAt: new Date().toISOString(),
      ...data,
    };
    mockStore.work.push(newItem);
    return newItem;
  },

  async update(id, data) {
    if (isDBConnected()) {
      return await WorkItem.findByIdAndUpdate(id, data, { new: true });
    }
    const idx = mockStore.work.findIndex((w) => w._id === id || w.id === id);
    if (idx !== -1) {
      mockStore.work[idx] = { ...mockStore.work[idx], ...data };
      return mockStore.work[idx];
    }
    return null;
  },

  async delete(id) {
    if (isDBConnected()) {
      return await WorkItem.findByIdAndDelete(id);
    }
    const idx = mockStore.work.findIndex((w) => w._id === id || w.id === id);
    if (idx !== -1) {
      return mockStore.work.splice(idx, 1)[0];
    }
    return null;
  },
};

// ==========================================
// 8. ACHIEVEMENTS & MILESTONES SERVICE
// ==========================================
const achievementService = {
  async getAll() {
    if (isDBConnected()) {
      return await Achievement.find().sort({ sortOrder: 1, createdAt: -1 });
    }
    return [...mockStore.achievements].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },

  async create(data) {
    if (isDBConnected()) {
      return await Achievement.create(data);
    }
    const newItem = {
      _id: `ach-${Date.now()}`,
      sortOrder: mockStore.achievements.length + 1,
      createdAt: new Date().toISOString(),
      ...data,
    };
    mockStore.achievements.push(newItem);
    return newItem;
  },

  async update(id, data) {
    if (isDBConnected()) {
      return await Achievement.findByIdAndUpdate(id, data, { new: true });
    }
    const idx = mockStore.achievements.findIndex((a) => a._id === id || a.id === id);
    if (idx !== -1) {
      mockStore.achievements[idx] = { ...mockStore.achievements[idx], ...data };
      return mockStore.achievements[idx];
    }
    return null;
  },

  async delete(id) {
    if (isDBConnected()) {
      return await Achievement.findByIdAndDelete(id);
    }
    const idx = mockStore.achievements.findIndex((a) => a._id === id || a.id === id);
    if (idx !== -1) {
      return mockStore.achievements.splice(idx, 1)[0];
    }
    return null;
  },
};

// ==========================================
// 9. DASHBOARD STATS AGGREGATOR
// ==========================================
const dashboardService = {
  async getStats() {
    if (isDBConnected()) {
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
        databaseMode: "MongoDB Atlas Connected",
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
    }

    return {
      databaseMode: "Mock Development Store (In-Memory)",
      counts: {
        totalBookings: mockStore.bookings.length,
        pendingBookings: mockStore.bookings.filter((b) => b.status === "pending").length,
        confirmedBookings: mockStore.bookings.filter((b) => b.status === "confirmed").length,
        totalBlogs: mockStore.blogs.length,
        totalAudio: mockStore.audioTracks.length,
        totalGallery: mockStore.gallery.length,
        totalVideos: mockStore.videos.length,
      },
      recentBookings: [...mockStore.bookings]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    };
  },
};

module.exports = {
  isDBConnected,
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

