const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

// Hər istifadəçi hər məkana 1 dəfə ulduz verir (təkrar verəndə yenilənir)
const VenueRatings = sequelize.define(
  "venue_ratings",
  {
    // userId və venueId relations.js-də əlavə olunur
    stars: { type: DataTypes.TINYINT, allowNull: false },
  },
  { indexes: [{ unique: true, fields: ["userId", "venueId"] }] }
);

const validateRating = (data) =>
  Joi.object({ stars: Joi.number().integer().min(1).max(5).required() }).validate(data);

module.exports = { VenueRatings, validateRating };
