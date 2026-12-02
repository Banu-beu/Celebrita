const fs = require("fs");
const path = require("path");

const uploadsRoot = path.join(__dirname, "..", "..", "uploads");

// "/uploads/venues/abc.jpg" kimi yolu real fayla çevirib silir (yalnız uploads qovluğu daxilində)
const deleteSingleOldImage = (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith("/uploads/")) return;
  const full = path.join(uploadsRoot, imageUrl.replace("/uploads/", ""));
  if (!full.startsWith(uploadsRoot)) return;
  fs.unlink(full, (err) => {
    if (err && err.code !== "ENOENT") console.log("Şəkil silinərkən xəta:", err.message);
  });
};

const deleteManyOldImages = (urls) => {
  if (!Array.isArray(urls)) return;
  urls.forEach(deleteSingleOldImage);
};

module.exports = { deleteSingleOldImage, deleteManyOldImages };
