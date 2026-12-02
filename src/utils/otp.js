const crypto = require("crypto");

const secret = () => process.env.OTP_SECRET || process.env.JWT_SECRET;

// 6 rəqəmli təsadüfi kod (crypto ilə, Math.random yox)
const generateCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, "0");

// Kod bazada açıq saxlanmır, yalnız hash-i saxlanır
const hashCode = (email, purpose, code) =>
  crypto.createHmac("sha256", secret()).update(`${email}:${purpose}:${code}`).digest("hex");

const safeEqual = (a, b) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

const titles = {
  login: "Daxil olmaq üçün təsdiq kodu",
  booking: "Rezervasiya ödənişinin təsdiq kodu",
  profile: "Email ünvanının təsdiq kodu",
};

const buildOtpEmail = (code, purpose) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #eadfcb;border-radius:12px">
    <h2 style="margin:0 0 8px;color:#8a6d2f">Celebrita ✦</h2>
    <p style="color:#333">${titles[purpose] || titles.login}:</p>
    <p style="font-size:34px;letter-spacing:8px;font-weight:bold;margin:16px 0;color:#222">${code}</p>
    <p style="color:#666;font-size:13px">Kod 5 dəqiqə ərzində etibarlıdır. Bu kodu heç kimlə paylaşmayın.
    Əgər bu sorğunu siz göndərməmisinizsə, bu emaili nəzərə almayın.</p>
  </div>`;

module.exports = { generateCode, hashCode, safeEqual, buildOtpEmail };
