const express = require("express");
const { passport, googleEnabled } = require("../../utils/passport");
const { authMiddleware, optionalAuth } = require("../../middleware/auth");
const { rateLimit } = require("../../middleware/rateLimit");
const { sendOtp, verifyOtp, register, passwordLogin, forgotPassword, resetPassword, refresh, me, logout, googleCallback } = require("./auth.controller");

const router = express.Router();

// IP başına 15 dəqiqədə maksimum 30 auth sorğusu
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, passwordLogin);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);
router.post("/send-otp", authLimiter, optionalAuth, sendOtp);
router.post("/verify-otp", authLimiter, optionalAuth, verifyOtp);
router.post("/refresh", refresh);
router.get("/me", authMiddleware, me);
router.post("/logout", optionalAuth, logout);

// ----- Google ilə giriş -----
const needGoogle = (req, res, next) => {
  if (!googleEnabled) return res.status(501).json({ message: "Google ilə giriş hələ qoşulmayıb (.env faylına baxın)" });
  next();
};

router.get(
  "/google",
  needGoogle,
  passport.authenticate("google", { scope: ["profile", "email"], session: false, prompt: "select_account" })
);

router.get(
  "/google/callback",
  needGoogle,
  passport.authenticate("google", { session: false, failureRedirect: "/?login=failed" }),
  googleCallback
);

module.exports = router;
