require("dotenv").config();

const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const { Op } = require("sequelize");

// ---- .env yoxlaması ----
["JWT_SECRET", "JWT_REFRESH_SECRET"].forEach((key) => {
  if (!process.env[key]) {
    console.error(`.env faylında ${key} yoxdur. .env.example faylından kopyalayıb doldurun.`);
    process.exit(1);
  }
});

const { sequelize, connectDatabase } = require("./config/connection");
const { passport } = require("./utils/passport");
const { relations } = require("./config/relations");
relations();

const { Otps } = require("./modules/otp/otp.model");
const { seedIfEmpty } = require("./utils/seedData");

const authRoute = require("./modules/auth/auth.route");
const userRoute = require("./modules/user/user.route");
const venueRoute = require("./modules/venue/venue.route");
const packageRoute = require("./modules/package/package.route");
const bookingRoute = require("./modules/booking/booking.route");
const inviteRoute = require("./modules/invite/invite.route");
const rsvpRoute = require("./modules/rsvp/rsvp.route");
const seatingRoute = require("./modules/seating/seating.route");

const { notFoundHandler } = require("./middleware/notFound");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

// Nginx / hosting arxasında işləyirsə .env-ə TRUST_PROXY=true yazın (düzgün IP üçün)
if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000").split(",").map((s) => s.trim());
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" }));
// Express 5-də body boş gələndə req.body undefined olur, buna görə boş obyekt veririk
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});
app.use(cookieParser());
app.use(passport.initialize());

// Yüklənmiş şəkillər və frontend (public/index.html)
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/config/public", (req, res) =>
  res.json({
    instagramUrl: process.env.INSTAGRAM_URL || "",
    facebookUrl: process.env.FACEBOOK_URL || "",
    phone: process.env.CONTACT_PHONE || "",
    email: process.env.CONTACT_EMAIL || "celebritaevent@gmail.com",
  })
);

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/venues", venueRoute);
app.use("/api/packages", packageRoute);
app.use("/api/bookings", bookingRoute);
app.use("/api/invites", inviteRoute);
app.use("/api/rsvps", rsvpRoute);
app.use("/api/seating", seatingRoute);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await connectDatabase();
    await sequelize.sync(); // olmayan cədvəlləri yaradır
    // Mövcud users cədvəlinə parol sahəsini təhlükəsiz əlavə et
    const userColumns = await sequelize.getQueryInterface().describeTable("users");
    if (!userColumns.passwordHash) {
      const { DataTypes } = require("sequelize");
      await sequelize.getQueryInterface().addColumn("users", "passwordHash", {
        type: DataTypes.STRING(200),
        allowNull: true,
      });
    }
    await seedIfEmpty();

    // Vaxtı keçmiş OTP-ləri saatda bir təmizləyirik
    setInterval(() => {
      Otps.destroy({
        where: { expiresAt: { [Op.lt]: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      }).catch(() => {});
    }, 60 * 60 * 1000).unref();

    app.listen(PORT, () => console.log(`Celebrita server işləyir: http://localhost:${PORT}`));
  } catch (err) {
    console.error("Server başlamadı:", err);
    process.exit(1);
  }
};

if (require.main === module) start();

module.exports = { app, start };