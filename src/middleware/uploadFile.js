const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const HttpError = require("../utils/HttpError");

const dir = path.join(__dirname, "..", "..", "uploads", "venues");
fs.mkdirSync(dir, { recursive: true });

const extByMime = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  // Faylın orijinal adına etibar etmirik, təsadüfi ad veririk
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${extByMime[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, cb) => {
    if (extByMime[file.mimetype]) return cb(null, true);
    cb(new HttpError(400, "Yalnız jpg, png və webp şəkillər yükləmək olar"));
  },
});

module.exports = { upload };
