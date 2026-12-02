const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { bookingLimiter } = require("../middleware/rateLimiter");

// Public: Submit booking inquiry (rate limited)
router.post("/", bookingLimiter, bookingController.createBooking);

// Protected: Admin Management
router.get("/", requireAuth, requireAdmin, bookingController.getAllBookings);
router.get("/:id", requireAuth, requireAdmin, bookingController.getBookingById);
router.patch("/:id/status", requireAuth, requireAdmin, bookingController.updateBookingStatus);
router.delete("/:id", requireAuth, requireAdmin, bookingController.deleteBooking);

module.exports = router;

