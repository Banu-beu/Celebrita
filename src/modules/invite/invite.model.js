const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

const Invites = sequelize.define("invites", {
  // Təsadüfi id: dəvətnamə linki paylaşılır, ardıcıl rəqəm olsa başqası tapıb baxa bilər
  id: { type: DataTypes.STRING(24), primaryKey: true },
  // userId və bookingId relations.js-də əlavə olunur (bookingId boş ola bilər)
  title: { type: DataTypes.STRING(120), allowNull: false },
  host: { type: DataTypes.STRING(120), allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  time: { type: DataTypes.TIME, allowNull: false },
  venueName: { type: DataTypes.STRING(150), allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  color: { type: DataTypes.STRING(7), allowNull: false, defaultValue: "#f7eee0" },
  design: { type: DataTypes.ENUM("royal", "editorial", "botanical"), allowNull: false, defaultValue: "royal" },
});

const schema = Joi.object({
  bookingId: Joi.number().integer().min(1).allow(null).optional(),
  title: Joi.string().trim().min(1).max(120).required(),
  host: Joi.string().trim().min(1).max(120).required(),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).required(),
  venue: Joi.string().trim().min(1).max(150).required(),
  message: Joi.string().trim().min(1).max(1000).required(),
  color: Joi.string().pattern(/^#[0-9a-fA-F]{6}$/).default("#f7eee0"),
  design: Joi.string().valid("royal", "editorial", "botanical").default("royal"),
});

const validateInvite = (data) => schema.validate(data);

// Dəvətnamənin sahibi üçün tam forma
const toClientInvite = (i) => ({
  id: i.id,
  bookingId: i.bookingId ? String(i.bookingId) : "",
  title: i.title,
  host: i.host,
  date: i.date,
  time: String(i.time).slice(0, 5),
  venue: i.venueName,
  message: i.message,
  color: i.color,
  design: i.design,
});

// Qonaqlara görünən forma (sahibin id-si, rezervasiya və s. yoxdur)
const toPublicInvite = (i) => ({ ...toClientInvite(i), bookingId: "" });

module.exports = { Invites, validateInvite, toClientInvite, toPublicInvite };
