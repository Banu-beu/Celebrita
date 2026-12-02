const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

const Rsvps = sequelize.define("rsvps", {
  // inviteId relations.js-də əlavə olunur
  answer: { type: DataTypes.ENUM("yes", "no"), allowNull: false },
  names: { type: DataTypes.JSON, allowNull: false }, // ["Ad Soyad", ...] (maksimum 5)
});

const validateRsvp = (data) =>
  Joi.object({
    answer: Joi.string().valid("yes", "no").required(),
    names: Joi.when("answer", {
      is: "yes",
      // Hər qonaq üçün ad VƏ soyad (frontend ilə eyni qayda), maksimum 5 nəfər
      then: Joi.array().items(Joi.string().trim().max(80).pattern(/\S+\s+\S+/)).min(1).max(5).required(),
      otherwise: Joi.array().max(0).default([]),
    }),
  }).validate(data);

const toClientRsvp = (r) => ({
  id: String(r.id),
  inviteId: r.inviteId,
  bookingId: r.invite?.bookingId ? String(r.invite.bookingId) : "",
  answer: r.answer,
  names: r.names,
});

module.exports = { Rsvps, validateRsvp, toClientRsvp };
