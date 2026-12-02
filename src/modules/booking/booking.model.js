const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

const EVENT_TYPES = ["Toy", "Ad günü", "Nişan", "Korporativ", "Digər"];

const Bookings = sequelize.define("bookings", {
  // userId, venueId, packageId relations.js-də əlavə olunur
  date: { type: DataTypes.DATEONLY, allowNull: false },
  time: { type: DataTypes.TIME, allowNull: false },
  guests: { type: DataTypes.INTEGER, allowNull: false },
  eventType: { type: DataTypes.STRING(30), allowNull: false },
  contactName: { type: DataTypes.STRING(100), allowNull: false },
  contactEmail: { type: DataTypes.STRING(191), allowNull: false },
  contactPhone: { type: DataTypes.STRING(30), allowNull: false },
  pricePerGuest: { type: DataTypes.INTEGER, allowNull: false }, // rezervasiya anındakı qiymət
  totalPrice: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM("confirmed", "cancelled"), allowNull: false, defaultValue: "confirmed" },
  // Ödəniş hələ demo-dur. Real ödəniş qoşulanda "paid" olacaq.
  paymentStatus: { type: DataTypes.ENUM("demo", "paid", "refunded"), allowNull: false, defaultValue: "demo" },
});

const validateBooking = (data) =>
  Joi.object({
    venue: Joi.string().trim().max(60).required(),
    packageId: Joi.number().integer().min(1).required(),
    date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).required(),
    guests: Joi.number().integer().min(1).max(5000).required(),
    event: Joi.string().valid(...EVENT_TYPES).required(),
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().lowercase().email().max(191).required(),
    phone: Joi.string().trim().pattern(/^[0-9+()\-\s]{7,30}$/).required(),
    otpToken: Joi.string().required(),
  }).validate(data);

const toClientBooking = (b) => ({
  id: String(b.id),
  venue: b.venueId,
  packageId: b.packageId,
  date: b.date,
  time: String(b.time).slice(0, 5),
  guests: b.guests,
  event: b.eventType,
  name: b.contactName,
  email: b.contactEmail,
  phone: b.contactPhone,
  pricePerGuest: b.pricePerGuest,
  totalPrice: b.totalPrice,
  status: b.status,
  paymentStatus: b.paymentStatus,
  createdAt: b.createdAt,
});

module.exports = { Bookings, validateBooking, toClientBooking, EVENT_TYPES };
