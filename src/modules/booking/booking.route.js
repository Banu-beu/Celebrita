const express = require("express");
const { authMiddleware, isAdmin } = require("../../middleware/auth");
const { createBooking, myBookings, cancelBooking, allBookings } = require("./booking.controller");

const router = express.Router();

router.post("/", authMiddleware, createBooking);
router.get("/my", authMiddleware, myBookings);
router.patch("/:id/cancel", authMiddleware, cancelBooking);
router.get("/", authMiddleware, isAdmin, allBookings);

module.exports = router;
