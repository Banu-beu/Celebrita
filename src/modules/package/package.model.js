const { DataTypes } = require("sequelize");
const { sequelize } = require("../../config/connection");

// Menyu paketləri (Sadə, Klassik, Premium, Zirvə). Qiymət = məkan qiyməti x multiplier
const MenuPackages = sequelize.define("menu_packages", {
  name: { type: DataTypes.STRING(80), allowNull: false },
  multiplier: { type: DataTypes.DECIMAL(4, 2), allowNull: false },
  services: { type: DataTypes.TEXT, allowNull: false },
  menu: { type: DataTypes.TEXT, allowNull: false },
  sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
});

const toClientPackage = (p) => ({
  id: p.id,
  name: p.name,
  multiplier: Number(p.multiplier),
  services: p.services,
  menu: p.menu,
});

module.exports = { MenuPackages, toClientPackage };
