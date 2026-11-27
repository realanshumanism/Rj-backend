const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const { requireAuth } = require("../middleware/authMiddleware");
const { bookingLimiter } = require("../middleware/rateLimiter");

// Public: Submit booking inquiry (rate limited)
router.post("/", bookingLimiter, bookingController.createBooking);

// Protected: Admin Management
router.get("/", requireAuth, bookingController.getAllBookings);
router.get("/:id", requireAuth, bookingController.getBookingById);
router.patch("/:id/status", requireAuth, bookingController.updateBookingStatus);
router.delete("/:id", requireAuth, bookingController.deleteBooking);

module.exports = router;

