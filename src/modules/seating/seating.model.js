const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

// Hər istifadəçi üçün plan variantında masa -> fərdi qonaq tokenləri
// assignments nümunə: { "1": ["12:0","12:2"], "2": ["12:1"] }
const Seatings = sequelize.define(
  "seatings",
  {
    // userId relations.js-də əlavə olunur
    planKey: { type: DataTypes.STRING(191), allowNull: false },
    assignments: { type: DataTypes.JSON, allowNull: false },
  },
  { indexes: [{ unique: true, fields: ["userId", "planKey"] }] }
);

const validateSeating = (data) =>
  Joi.object({
    planKey: Joi.string().max(191).required(),
    map: Joi.object()
      .pattern(/^\d{1,4}$/, Joi.array().items(Joi.string().pattern(/^\d+(?::\d+)?$/)).max(50))
      .required(),
  }).validate(data);

module.exports = { Seatings, validateSeating };
