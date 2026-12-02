const Joi = require("joi");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const { Users, toClientUser } = require("../user/user.model");
const { Otps } = require("../otp/otp.model");
const { generateAccessToken, generateOtpToken } = require("../../utils/generateToken");
const { generateCode, hashCode, safeEqual, buildOtpEmail } = require("../../utils/otp");
const { sendEmail, isEmailConfigured } = require("../../utils/sendEmail");
const { startSession, endSession, hashToken, cookieBase } = require("../../utils/session");
const { isAdminEmail } = require("../../utils/adminEmails");
const crypto = require("crypto");
const { hashPassword, verifyPassword } = require("../../utils/password");
const { PasswordResets } = require("./passwordReset.model");

const OTP_TTL_MS = 5 * 60 * 1000; // kod 5 dəqiqə etibarlıdır
const RESEND_COOLDOWN_MS = 60 * 1000; // yeni kod üçün 60 san gözləmə
const MAX_SENDS_PER_HOUR = 5; // eyni email-ə saatda maksimum 5 kod
const MAX_ATTEMPTS = 5; // bir kod üçün maksimum 5 yanlış cəhd

const sendSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(191).required(),
  purpose: Joi.string().valid("login", "booking", "profile").default("login"),
});

const verifySchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(191).required(),
  code: Joi.string().pattern(/^\d{6}$/).required().messages({ "string.pattern.base": "6 rəqəmli kodu daxil edin" }),
  purpose: Joi.string().valid("login", "booking", "profile").default("login"),
});

// ---------- POST /api/auth/send-otp ----------
const sendOtp = async (req, res) => {
  const { error, value } = sendSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  const { email, purpose } = value;

  // login istisna olmaqla, qalan məqsədlər üçün istifadəçi artıq daxil olmalıdır
  if (purpose !== "login") {
    if (!req.user) return res.status(401).json({ message: "Əvvəlcə daxil olun" });
    if (purpose === "profile") {
      const me = await Users.findByPk(req.user.id);
      if (!me || me.email !== email) {
        return res.status(400).json({ message: "Yalnız öz email ünvanınızı təsdiqləyə bilərsiniz" });
      }
    }
  }

  // 60 saniyə ərzində təkrar göndərməyə icazə vermirik
  const last = await Otps.findOne({ where: { email, purpose }, order: [["createdAt", "DESC"]] });
  if (last) {
    const passed = Date.now() - new Date(last.createdAt).getTime();
    if (passed < RESEND_COOLDOWN_MS) {
      const wait = Math.ceil((RESEND_COOLDOWN_MS - passed) / 1000);
      return res.status(429).json({ message: `Yeni kod üçün ${wait} saniyə gözləyin`, retryAfter: wait });
    }
  }

  // Saatda maksimum limit (email spam-ın qarşısı)
  const sentLastHour = await Otps.count({
    where: { email, createdAt: { [Op.gt]: new Date(Date.now() - 60 * 60 * 1000) } },
  });
  if (sentLastHour >= MAX_SENDS_PER_HOUR) {
    return res.status(429).json({ message: "Çox sayda kod istənilib. Bir saatdan sonra yenidən cəhd edin" });
  }

  // Əvvəlki istifadə olunmamış kodları etibarsız edirik
  await Otps.update(
    { expiresAt: new Date() },
    { where: { email, purpose, verifiedAt: null, expiresAt: { [Op.gt]: new Date() } } }
  );

  const code = generateCode();
  const otp = await Otps.create({
    email,
    purpose,
    codeHash: hashCode(email, purpose, code),
    userId: req.user?.id || null,
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });

  if (isEmailConfigured()) {
    try {
      await sendEmail(email, "Celebrita təsdiq kodu", buildOtpEmail(code, purpose));
    } catch (err) {
      console.error("Email göndərilmədi:", err.message);
      await otp.destroy();
      return res.status(502).json({ message: "Email göndərilə bilmədi. Bir az sonra yenidən cəhd edin" });
    }
    return res.status(200).json({ message: "Təsdiq kodu email ünvanınıza göndərildi", expiresIn: 300 });
  }

  // Email konfiqurasiya olunmayıb: yalnız development-də kodu konsola və cavaba yazırıq
  if (process.env.NODE_ENV === "production") {
    await otp.destroy();
    return res.status(500).json({ message: "Email xidməti konfiqurasiya olunmayıb" });
  }
  console.log(`[DEV] OTP kodu (${purpose}) ${email}: ${code}`);
  return res.status(200).json({ message: "DEV rejimi: email qoşulmayıb, kod cavabdadır", devCode: code, expiresIn: 300 });
};

// ---------- POST /api/auth/verify-otp ----------
const verifyOtp = async (req, res) => {
  const { error, value } = verifySchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  const { email, code, purpose } = value;

  if (purpose !== "login" && !req.user) {
    return res.status(401).json({ message: "Əvvəlcə daxil olun" });
  }

  const otp = await Otps.findOne({
    where: { email, purpose, verifiedAt: null, expiresAt: { [Op.gt]: new Date() } },
    order: [["createdAt", "DESC"]],
  });
  if (!otp) return res.status(400).json({ message: "Kodun vaxtı bitib və ya kod istənilməyib. Yeni kod istəyin" });

  if (purpose !== "login" && otp.userId !== req.user.id) {
    return res.status(403).json({ message: "Bu kod sizin hesabınız üçün göndərilməyib" });
  }
  if (otp.attempts >= MAX_ATTEMPTS) {
    return res.status(429).json({ message: "Çox sayda yanlış cəhd. Yeni kod istəyin" });
  }

  if (!safeEqual(otp.codeHash, hashCode(email, purpose, code))) {
    const used = otp.attempts + 1;
    await otp.increment("attempts");
    const left = Math.max(0, MAX_ATTEMPTS - used);
    return res.status(400).json({
      message: left > 0 ? `Kod səhvdir. ${left} cəhd qaldı` : "Kod səhvdir. Yeni kod istəyin",
    });
  }

  // Kodu "istifadə olundu" kimi işarələyirik (eyni kod ikinci dəfə keçməsin)
  const [updated] = await Otps.update({ verifiedAt: new Date() }, { where: { id: otp.id, verifiedAt: null } });
  if (!updated) return res.status(400).json({ message: "Bu kod artıq istifadə olunub" });

  // ----- məqsədə görə davam -----
  if (purpose === "login") {
    // Email ilə ilk dəfə girən istifadəçi avtomatik qeydiyyatdan keçir
    const [user] = await Users.findOrCreate({
      where: { email },
      defaults: {
        fullname: email.split("@")[0],
        role: isAdminEmail(email) ? "admin" : "user",
        registerMethod: "otp",
        emailVerified: true,
      },
    });
    const changes = { emailVerified: true };
    if (isAdminEmail(email) && user.role !== "admin") changes.role = "admin";
    await user.update(changes);

    await startSession(res, user);
    return res.status(200).json({ message: "Daxil oldunuz", user: toClientUser(user) });
  }

  if (purpose === "booking") {
    // Rezervasiya yaradanda bu token tələb olunur (bir dəfə işləyir, 10 dəq etibarlıdır)
    const otpToken = generateOtpToken(otp.id, req.user.id);
    return res.status(200).json({ message: "Təsdiqləndi", otpToken });
  }

  // purpose === "profile"
  const me = await Users.findByPk(req.user.id);
  await me.update({ emailVerified: true });
  return res.status(200).json({ message: "Email ünvanı təsdiqləndi", user: toClientUser(me) });
};



const registerSchema = Joi.object({
  fullname: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().lowercase().email().max(191).required(),
  password: Joi.string().min(8).max(72).required(),
});
const passwordLoginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(191).required(),
  password: Joi.string().min(8).max(72).required(),
});
const forgotSchema = Joi.object({ email: Joi.string().trim().lowercase().email().max(191).required() });
const resetSchema = Joi.object({ token: Joi.string().min(32).required(), password: Joi.string().min(8).max(72).required() });

const register = async (req, res) => {
  const { error, value } = registerSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  const exists = await Users.findOne({ where: { email: value.email } });
  if (exists) return res.status(409).json({ message: "Bu email ilə hesab artıq mövcuddur. Daxil olun." });
  const user = await Users.create({
    fullname: value.fullname, email: value.email, passwordHash: await hashPassword(value.password),
    role: isAdminEmail(value.email) ? "admin" : "user", registerMethod: "otp", emailVerified: true,
  });
  await startSession(res, user);
  if (isEmailConfigured()) {
    sendEmail(user.email, "Celebrita hesabınız yaradıldı", `<p>Salam ${user.fullname},</p><p>Celebrita hesabınız uğurla yaradıldı.</p><p>Əgər bu əməliyyatı siz etməmisinizsə, parolunuzu dəyişin.</p>`).catch(e => console.error("Qeydiyyat bildirişi göndərilmədi:", e.message));
  }
  return res.status(201).json({ message: "Qeydiyyat tamamlandı", user: toClientUser(user) });
};

const passwordLogin = async (req, res) => {
  const { error, value } = passwordLoginSchema.validate(req.body);
  if (error) return res.status(400).json({ message: "Email və ən azı 8 simvolluq şifrə daxil edin" });
  const user = await Users.findOne({ where: { email: value.email } });
  if (!user || !(await verifyPassword(value.password, user.passwordHash))) {
    return res.status(401).json({ message: "Email və ya şifrə yanlışdır" });
  }
  if (isAdminEmail(user.email) && user.role !== "admin") await user.update({ role: "admin" });
  await startSession(res, user);
  if (isEmailConfigured()) {
    const when = new Date().toLocaleString("az-AZ", { timeZone: "Asia/Baku" });
    sendEmail(user.email, "Celebrita hesabınıza giriş edildi", `<p>Salam ${user.fullname},</p><p>Celebrita hesabınıza uğurla daxil olundu.</p><p>Tarix: ${when}</p><p>Əgər bu girişi siz etməmisinizsə, dərhal şifrənizi yeniləyin.</p>`).catch(e => console.error("Giriş bildirişi göndərilmədi:", e.message));
  }
  return res.status(200).json({ message: "Daxil oldunuz", user: toClientUser(user) });
};

const forgotPassword = async (req, res) => {
  const { error, value } = forgotSchema.validate(req.body);
  if (error) return res.status(400).json({ message: "Düzgün email ünvanı daxil edin" });
  const user = await Users.findOne({ where: { email: value.email } });
  // Hesabın olub-olmamasını açıqlamırıq.
  if (user && isEmailConfigured()) {
    await PasswordResets.update({ usedAt: new Date() }, { where: { userId: user.id, usedAt: null } });
    const token = crypto.randomBytes(32).toString("hex");
    await PasswordResets.create({ userId: user.id, tokenHash: crypto.createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 30 * 60 * 1000) });
    const base = (process.env.CLIENT_URL || "http://localhost:3000").split(",")[0].trim();
    const link = `${base}/?resetToken=${encodeURIComponent(token)}`;
    await sendEmail(user.email, "Celebrita şifrə yeniləmə", `<p>Şifrənizi yeniləmək üçün aşağıdakı linkə keçin. Link 30 dəqiqə etibarlıdır.</p><p><a href="${link}">Şifrəni yenilə</a></p><p>Əgər bu sorğunu siz etməmisinizsə, məktubu nəzərə almayın.</p>`);
  }
  return res.status(200).json({ message: "Əgər bu email qeydiyyatdan keçibsə, şifrə yeniləmə linki göndərildi." });
};

const resetPassword = async (req, res) => {
  const { error, value } = resetSchema.validate(req.body);
  if (error) return res.status(400).json({ message: "Token və ən azı 8 simvolluq yeni şifrə daxil edin" });
  const tokenHash = crypto.createHash("sha256").update(value.token).digest("hex");
  const record = await PasswordResets.findOne({ where: { tokenHash, usedAt: null, expiresAt: { [Op.gt]: new Date() } } });
  if (!record) return res.status(400).json({ message: "Link etibarsızdır və ya vaxtı bitib. Yenidən şifrə bərpası istəyin." });
  const user = await Users.findByPk(record.userId);
  if (!user) return res.status(400).json({ message: "İstifadəçi tapılmadı" });
  await user.update({ passwordHash: await hashPassword(value.password), refreshTokenHash: null });
  await record.update({ usedAt: new Date() });
  await PasswordResets.update({ usedAt: new Date() }, { where: { userId: user.id, usedAt: null } });
  return res.status(200).json({ message: "Şifrəniz yeniləndi. İndi yeni şifrənizlə daxil ola bilərsiniz." });
};

// ---------- POST /api/auth/refresh ----------
const refresh = async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) return res.status(401).json({ message: "Refresh token tapılmadı" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    if (decoded.type !== "refresh") throw new Error("Wrong type");

    const user = await Users.findByPk(decoded.id);
    if (!user || user.refreshTokenHash !== hashToken(token)) {
      return res.status(401).json({ message: "Refresh token yanlışdır" });
    }

    // Rolu token-dən yox, bazadan götürürük (admin rolu dəyişibsə dərhal tətbiq olunsun)
    const accessToken = generateAccessToken(user.id, user.role);
    res.cookie("accessToken", accessToken, { ...cookieBase(), maxAge: 60 * 60 * 1000 });
    return res.status(200).json({ message: "Token yeniləndi", user: toClientUser(user) });
  } catch {
    return res.status(401).json({ message: "Refresh token yanlışdır və ya vaxtı bitib" });
  }
};

// ---------- GET /api/auth/me ----------
const me = async (req, res) => {
  const user = await Users.findByPk(req.user.id);
  if (!user) return res.status(401).json({ message: "İstifadəçi tapılmadı" });
  return res.status(200).json({ user: toClientUser(user) });
};

// ---------- POST /api/auth/logout ----------
const logout = async (req, res) => {
  if (req.user) await Users.update({ refreshTokenHash: null }, { where: { id: req.user.id } });
  endSession(res);
  return res.status(200).json({ message: "Çıxış etdiniz" });
};

// ---------- GET /api/auth/google/callback (Google-dan qayıdış) ----------
const googleCallback = async (req, res) => {
  await startSession(res, req.user);
  if (isEmailConfigured() && req.user?.email) {
    const when = new Date().toLocaleString("az-AZ", { timeZone: "Asia/Baku" });
    sendEmail(req.user.email, "Celebrita hesabınıza Google ilə giriş edildi", `<p>Salam ${req.user.fullname},</p><p>Celebrita hesabınıza Google vasitəsilə uğurla daxil olundu.</p><p>Tarix: ${when}</p><p>Əgər bu girişi siz etməmisinizsə, Google hesabınızın təhlükəsizlik parametrlərini yoxlayın.</p>`).catch(e => console.error("Google giriş bildirişi göndərilmədi:", e.message));
  }
  const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").split(",")[0].trim();
  res.redirect(`${clientUrl}/?login=google`);
};

module.exports = { sendOtp, verifyOtp, register, passwordLogin, forgotPassword, resetPassword, refresh, me, logout, googleCallback };
