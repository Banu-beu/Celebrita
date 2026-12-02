const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/connection');
const PasswordResets = sequelize.define('password_resets', {
  userId: { type: DataTypes.INTEGER, allowNull: false },
  tokenHash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
  usedAt: { type: DataTypes.DATE, allowNull: true },
}, { indexes: [{ fields: ['userId'] }] });
module.exports = { PasswordResets };
