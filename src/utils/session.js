const crypto = require("crypto");
const { generateAccessToken, generateRefreshToken } = require("./generateToken");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const cookieBase = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax", // lax lazımdır ki, Google ilə girişdən qayıdanda cookie işləsin
});

// Giriş uğurlu olanda çağırılır: token-ləri yaradır, cookie-yə yazır
const startSession = async (res, user) => {
  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id, user.role);

  await user.update({ refreshTokenHash: hashToken(refreshToken), lastLoginAt: new Date() });

  res.cookie("accessToken", accessToken, { ...cookieBase(), maxAge: 60 * 60 * 1000 });
  res.cookie("refreshToken", refreshToken, {
    ...cookieBase(),
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return accessToken;
};

const endSession = (res) => {
  res.clearCookie("accessToken", cookieBase());
  res.clearCookie("refreshToken", { ...cookieBase(), path: "/api/auth" });
};

module.exports = { startSession, endSession, hashToken, cookieBase };
