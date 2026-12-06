const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

// Hər istifadəçi hər məkana bir qiymət verir (təkrar verəndə yenilənir)
const VenueRatings = sequelize.define(
  "venue_ratings",
  {
    // userId və venueId relations.js-də əlavə olunur
    score: { type: DataTypes.INTEGER, allowNull: false },
    comment: { type: DataTypes.STRING(300), allowNull: true },
  },
  { indexes: [{ unique: true, fields: ["userId", "venueId"] }] }
);

// Frontend əlavə sahələr (venueId, userId) göndərir, onları nəzərə almırıq
const validateRating = (data) =>
  Joi.object({
    score: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().trim().allow("", null).max(300),
  })
    .unknown(true)
    .validate(data);

module.exports = { VenueRatings, validateRating };
