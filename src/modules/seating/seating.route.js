const express = require("express");
const { authMiddleware } = require("../../middleware/auth");
const { getSeating, saveSeating } = require("./seating.controller");

const router = express.Router();

router.get("/", authMiddleware, getSeating);
router.put("/", authMiddleware, saveSeating);

module.exports = router;
