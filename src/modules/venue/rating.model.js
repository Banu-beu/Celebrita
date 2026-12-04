const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

const VenueRatings = sequelize.define("venue_ratings", {
  score: { type: DataTypes.INTEGER, allowNull: false },
  comment: { type: DataTypes.STRING(500), allowNull: true },
}, {
  indexes: [{ unique: true, fields: ["venueId", "userId"] }],
});

const validateRating = (data) => Joi.object({
  score: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().trim().max(500).allow("").optional(),
}).validate(data);

module.exports = { VenueRatings, validateRating };
