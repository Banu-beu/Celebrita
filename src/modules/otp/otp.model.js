const { DataTypes } = require("sequelize");
const { sequelize } = require("../../config/connection");

// Hər göndərilən OTP bir sətirdir. Kodun özü yox, hash-i saxlanır.
const Otps = sequelize.define(
  "otps",
  {
    email: { type: DataTypes.STRING(191), allowNull: false },
    purpose: { type: DataTypes.ENUM("login", "booking", "profile"), allowNull: false },
    codeHash: { type: DataTypes.STRING(64), allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    verifiedAt: { type: DataTypes.DATE, allowNull: true }, // kod düzgün daxil ediləndə
    consumedAt: { type: DataTypes.DATE, allowNull: true }, // booking üçün: icazə artıq işlədilib
  },
  { indexes: [{ fields: ["email", "purpose"] }] }
);

module.exports = { Otps };
