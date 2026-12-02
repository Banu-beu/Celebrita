const express = require("express");
const { authMiddleware } = require("../../middleware/auth");
const { rateLimit } = require("../../middleware/rateLimit");
const c = require("./invite.controller");

const router = express.Router();

// Qonaq cavabları: IP başına 10 dəqiqədə maksimum 20 sorğu (spam-ın qarşısı)
const rsvpLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 20 });

// Sahib üçün
router.post("/", authMiddleware, c.createInvite);
router.get("/my", authMiddleware, c.myInvites);
router.put("/:id", authMiddleware, c.updateInvite);
router.delete("/:id", authMiddleware, c.deleteInvite);

// Qonaqlar üçün (login yoxdur)
router.get("/:id/public", c.getPublicInvite);
router.post("/:id/rsvp", rsvpLimiter, c.submitRsvp);

module.exports = router;
