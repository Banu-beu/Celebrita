const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

const Users = sequelize.define("users", {
  fullname: { type: DataTypes.STRING(100), allowNull: false },
  passwordHash: { type: DataTypes.STRING(200), allowNull: true },
  email: { type: DataTypes.STRING(191), allowNull: false, unique: true },
  phone: { type: DataTypes.STRING(30), allowNull: true },
  role: { type: DataTypes.ENUM("user", "admin"), allowNull: false, defaultValue: "user" },
  registerMethod: { type: DataTypes.ENUM("otp", "googleAuth"), allowNull: false, defaultValue: "otp" },
  emailVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  image: { type: DataTypes.STRING(500), allowNull: true },
  refreshTokenHash: { type: DataTypes.STRING(64), allowNull: true },
  lastLoginAt: { type: DataTypes.DATE, allowNull: true },
});

const validateUserUpdate = (data) =>
  Joi.object({
    fullname: Joi.string().trim().min(2).max(100).optional(),
    phone: Joi.string().trim().pattern(/^[0-9+()\-\s]{7,30}$/).allow("", null).optional(),
  }).validate(data);

// Frontend-ə yalnız lazım olan sahələri göndəririk (refreshTokenHash və s. getmir)
const toClientUser = (u) => ({
  id: u.id,
  email: u.email,
  name: u.fullname,
  phone: u.phone,
  role: u.role,
  emailVerified: u.emailVerified,
  image: u.image,
});

module.exports = { Users, validateUserUpdate, toClientUser };
