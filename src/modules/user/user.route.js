const express = require("express");
const { authMiddleware, isAdmin } = require("../../middleware/auth");
const { getMe, updateMe, allUsers } = require("./user.controller");

const router = express.Router();

router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateMe);
router.get("/", authMiddleware, isAdmin, allUsers);

module.exports = router;
