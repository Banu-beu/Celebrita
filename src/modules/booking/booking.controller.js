const { sequelize } = require("../../config/connection");
const { Bookings, validateBooking, toClientBooking } = require("./booking.model");
const { Venues } = require("../venue/venue.model");
const { MenuPackages } = require("../package/package.model");
const { Otps } = require("../otp/otp.model");
const { Users } = require("../user/user.model");
const { verifyOtpToken } = require("../../utils/generateToken");
const { todayBaku } = require("../../utils/dates");
const HttpError = require("../../utils/HttpError");
const { createMessage } = require("../../utils/infoMessages");

// POST /api/bookings
const createBooking = async (req, res) => {
  const { error, value } = validateBooking(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  // 1) Ödəniş OTP-si təsdiqlənibmi?
  let otpPayload;
  try {
    otpPayload = verifyOtpToken(value.otpToken);
  } catch {
    return res.status(403).json({ message: "Təsdiq kodu yoxlanılmayıb və ya vaxtı bitib. Yenidən təsdiqləyin" });
  }
  if (otpPayload.type !== "otp" || otpPayload.userId !== req.user.id) {
    return res.status(403).json({ message: "Təsdiq kodu bu hesaba aid deyil" });
  }

  if (value.date < todayBaku()) return res.status(400).json({ message: "Gələcək tarix seçin" });

  // 2) Hər şey bir transaction-dadır: ya hamısı yazılır, ya heç biri
  const booking = await sequelize.transaction(async (t) => {
    const otp = await Otps.findByPk(otpPayload.otpId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!otp || otp.purpose !== "booking" || !otp.verifiedAt || otp.consumedAt || otp.userId !== req.user.id) {
      throw new HttpError(403, "Təsdiq kodu artıq istifadə olunub. Yeni kod istəyin");
    }

    // Məkan sətrini kilidləyirik ki, eyni anda iki nəfər eyni tarixi götürə bilməsin
    const venue = await Venues.findOne({ where: { id: value.venue, isActive: true }, transaction: t, lock: t.LOCK.UPDATE });
    if (!venue) throw new HttpError(404, "Məkan tapılmadı");
    if (value.guests > venue.capacity) {
      throw new HttpError(400, `Qonaq sayı 1–${venue.capacity} arasında olmalıdır`);
    }

    const pack = await MenuPackages.findByPk(value.packageId, { transaction: t });
    if (!pack) throw new HttpError(404, "Menyu paketi tapılmadı");

    const busy = await Bookings.findOne({
      where: { venueId: venue.id, date: value.date, status: "confirmed" },
      transaction: t,
    });
    if (busy) throw new HttpError(409, "Bu tarixdə seçilmiş məkan artıq rezerv olunub. Başqa tarix seçin");

    // Qiyməti HƏMİŞƏ serverdə hesablayırıq (frontend-dən gələn qiymətə etibar yoxdur)
    const pricePerGuest = Math.round(venue.price * Number(pack.multiplier));

    const created = await Bookings.create(
      {
        userId: req.user.id,
        venueId: venue.id,
        packageId: pack.id,
        date: value.date,
        time: value.time,
        guests: value.guests,
        eventType: value.event,
        contactName: value.name,
        contactEmail: value.email,
        contactPhone: value.phone,
        pricePerGuest,
        totalPrice: pricePerGuest * value.guests,
      },
      { transaction: t }
    );

    await otp.update({ consumedAt: new Date() }, { transaction: t });
    return created;
  });

  res.status(201).json(createMessage("Rezervasiya", toClientBooking(booking)));
};

// GET /api/bookings/my  (ləğv olunmuşlar göstərilmir)
const myBookings = async (req, res) => {
  const bookings = await Bookings.findAll({
    where: { userId: req.user.id, status: "confirmed" },
    order: [["date", "ASC"], ["time", "ASC"]],
  });
  res.status(200).json({ data: bookings.map(toClientBooking) });
};

// PATCH /api/bookings/:id/cancel
const cancelBooking = async (req, res) => {
  const booking = await Bookings.findOne({ where: { id: Number(req.params.id) || 0, userId: req.user.id } });
  if (!booking) return res.status(404).json({ message: "Rezervasiya tapılmadı" });
  if (booking.status === "cancelled") return res.status(400).json({ message: "Rezervasiya artıq ləğv olunub" });
  if (booking.date < todayBaku()) return res.status(400).json({ message: "Keçmiş rezervasiyanı ləğv etmək olmaz" });

  await booking.update({ status: "cancelled" });
  res.status(200).json({ message: "Rezervasiya ləğv olundu", data: toClientBooking(booking) });
};

// GET /api/bookings  (admin: bütün rezervasiyalar)
const allBookings = async (req, res) => {
  const bookings = await Bookings.findAll({
    include: [{ model: Users, as: "user", attributes: ["id", "email", "fullname"] }],
    order: [["createdAt", "DESC"]],
  });
  res.status(200).json({
    data: bookings.map((b) => ({ ...toClientBooking(b), user: b.user })),
  });
};

module.exports = { createBooking, myBookings, cancelBooking, allBookings };
