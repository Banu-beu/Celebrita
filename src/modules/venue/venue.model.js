const { DataTypes } = require("sequelize");
const Joi = require("joi");
const { sequelize } = require("../../config/connection");

const Venues = sequelize.define("venues", {
  id: { type: DataTypes.STRING(60), primaryKey: true }, // "grand", "sahil" kimi qısa ad
  name: { type: DataTypes.STRING(100), allowNull: false },
  region: { type: DataTypes.STRING(50), allowNull: false },
  type: { type: DataTypes.STRING(50), allowNull: false }, // Şadlıq sarayı / Açıq hava / Restoran
  price: { type: DataTypes.INTEGER, allowNull: false }, // bir nəfər üçün başlanğıc qiymət (₼)
  capacity: { type: DataTypes.INTEGER, allowNull: false },
  rating: { type: DataTypes.DECIMAL(2, 1), allowNull: false, defaultValue: 0 },
  events: { type: DataTypes.JSON, allowNull: false }, // ["Toy","Nişan",...]
  images: { type: DataTypes.JSON, allowNull: false }, // [{url, alt}]
  description: { type: DataTypes.TEXT, allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
});

const base = {
  name: Joi.string().trim().min(2).max(100).required(),
  region: Joi.string().trim().max(50).required(),
  type: Joi.string().trim().max(50).required(),
  price: Joi.number().integer().min(1).required(),
  capacity: Joi.number().integer().min(1).required(),
  rating: Joi.number().min(0).max(5).precision(1),
  events: Joi.array().items(Joi.string().trim().max(30)).min(1),
  images: Joi.array().items(
    Joi.object({ url: Joi.string().max(500).required(), alt: Joi.string().allow("").max(300) })
  ),
  description: Joi.string().allow("").max(2000),
  isActive: Joi.boolean(),
  sortOrder: Joi.number().integer(),
};

const createSchema = Joi.object(base);
const updateSchema = createSchema.fork(Object.keys(base), (field) => field.optional());

const validateVenue = (data) => createSchema.validate(data);
const validateVenueUpdate = (data) => updateSchema.validate(data);

// Frontend-in gözlədiyi formaya salır (description -> desc, rating -> "4.9")
const toClientVenue = (v) => ({
  id: v.id,
  name: v.name,
  region: v.region,
  type: v.type,
  price: v.price,
  capacity: v.capacity,
  rating: Number(v.rating).toFixed(1),
  events: v.events,
  images: v.images,
  desc: v.description || "",
  isActive: v.isActive,
});

module.exports = { Venues, validateVenue, validateVenueUpdate, toClientVenue };
