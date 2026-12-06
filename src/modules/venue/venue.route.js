const express = require("express");
const { authMiddleware, optionalAuth, isAdmin } = require("../../middleware/auth");
const { upload } = require("../../middleware/uploadFile");
const c = require("./venue.controller");

const router = express.Router();

router.get("/", c.listVenues);
router.get("/:id", c.getVenue);
router.get("/:id/rating", optionalAuth, c.getMyRating);
router.post("/:id/rating", authMiddleware, c.rateVenue);

router.post("/", authMiddleware, isAdmin, c.createVenue);
router.put("/:id", authMiddleware, isAdmin, c.updateVenue);
router.delete("/:id", authMiddleware, isAdmin, c.deleteVenue);
router.post("/:id/images", authMiddleware, isAdmin, upload.array("images", 8), c.uploadVenueImages);

module.exports = router;
