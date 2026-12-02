const express = require("express");
const { authMiddleware } = require("../../middleware/auth");
const { myRsvps, deleteRsvp } = require("./rsvp.controller");

const router = express.Router();

router.get("/my", authMiddleware, myRsvps);
router.delete("/:id", authMiddleware, deleteRsvp);

module.exports = router;
