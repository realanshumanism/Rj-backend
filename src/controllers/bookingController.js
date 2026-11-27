const { bookingService } = require("../services/dataService");
const { success, error } = require("../utils/apiResponse");
const { asQueryString } = require("../utils/pickFields");

/**
 * Submit Booking Inquiry (Public)
 * POST /api/v1/bookings
 */
const createBooking = async (req, res) => {
  try {
    const { fullName, email, phone, service, date, location, message } = req.body;

    const stringFields = [fullName, email, phone, service, date, location, message];
    if (stringFields.some((val) => typeof val !== "string" || !val.trim())) {
      return error(res, "All fields (fullName, email, phone, service, date, location, message) are required.", 400);
    }

    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email.trim())) {
      return error(res, "Please provide a valid email address.", 400);
    }

    const bookingData = {
      fullName: fullName.trim().slice(0, 120),
      email: email.trim().toLowerCase().slice(0, 160),
      phone: phone.trim().slice(0, 30),
      service: service.trim(),
      date: date.trim().slice(0, 40),
      location: location.trim().slice(0, 200),
      message: message.trim().slice(0, 2000),
      ipAddress: req.ip || req.connection?.remoteAddress,
    };

    const newBooking = await bookingService.create(bookingData);

    return success(
      res,
      newBooking,
      "Your event booking inquiry has been recorded successfully. RJ Anshuman's management team will connect with you shortly.",
      201
    );
  } catch (err) {
    console.error("Create Booking Error:", err);
    return error(res, "Failed to submit booking inquiry.", 500);
  }
};

/**
 * Get All Bookings (Admin)
 * GET /api/v1/bookings
 */
const getAllBookings = async (req, res) => {
  try {
    const status = asQueryString(req.query.status);
    const service = asQueryString(req.query.service);
    const bookings = await bookingService.getAll({ status, service });
    return success(res, bookings, `Found ${bookings.length} booking inquiries.`);
  } catch (err) {
    console.error("Get Bookings Error:", err);
    return error(res, "Failed to fetch bookings.", 500);
  }
};

/**
 * Get Single Booking (Admin)
 * GET /api/v1/bookings/:id
 */
const getBookingById = async (req, res) => {
  try {
    const booking = await bookingService.getById(req.params.id);
    if (!booking) {
      return error(res, "Booking inquiry not found.", 404);
    }
    return success(res, booking, "Booking inquiry details retrieved.");
  } catch (err) {
    return error(res, "Failed to fetch booking.", 500);
  }
};

/**
 * Update Booking Status (Admin)
 * PATCH /api/v1/bookings/:id/status
 */
const updateBookingStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const allowedStatuses = ["pending", "contacted", "confirmed", "declined", "archived"];

    if (!status || !allowedStatuses.includes(status)) {
      return error(res, `Status must be one of: ${allowedStatuses.join(", ")}`, 400);
    }

    const updated = await bookingService.updateStatus(req.params.id, status, adminNotes);
    if (!updated) {
      return error(res, "Booking inquiry not found.", 404);
    }

    return success(res, updated, `Booking inquiry status updated to '${status}'.`);
  } catch (err) {
    console.error("Update Booking Status Error:", err);
    return error(res, "Failed to update booking status.", 500);
  }
};

/**
 * Delete Booking (Admin)
 * DELETE /api/v1/bookings/:id
 */
const deleteBooking = async (req, res) => {
  try {
    const deleted = await bookingService.delete(req.params.id);
    if (!deleted) {
      return error(res, "Booking inquiry not found.", 404);
    }
    return success(res, null, "Booking inquiry deleted successfully.");
  } catch (err) {
    return error(res, "Failed to delete booking.", 500);
  }
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  deleteBooking,
};

