const jwt = require("jsonwebtoken");

const generateAccessToken = (id, role) =>
  jwt.sign({ id, role, type: "access" }, process.env.JWT_SECRET, { expiresIn: "1h" });

const generateRefreshToken = (id, role) =>
  jwt.sign({ id, role, type: "refresh" }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

// Ödəniş OTP-si təsdiqləndikdən sonra verilən qısa ömürlü "icazə" tokeni (rezervasiya üçün)
const otpSecret = () => process.env.JWT_SECRET + ":otp";

const generateOtpToken = (otpId, userId) =>
  jwt.sign({ otpId, userId, type: "otp" }, otpSecret(), { expiresIn: "10m" });

const verifyOtpToken = (token) => jwt.verify(token, otpSecret());

module.exports = { generateAccessToken, generateRefreshToken, generateOtpToken, verifyOtpToken };
