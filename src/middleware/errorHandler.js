const multer = require("multer");

const errorHandler = (err, req, res, next) => {
  // JSON formatı səhvdirsə / çox böyükdürsə
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Göndərilən JSON yanlışdır" });
  if (err.type === "entity.too.large") return res.status(413).json({ message: "Göndərilən məlumat çox böyükdür" });

  // throw new HttpError(status, message)
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });

  if (err.name === "SequelizeUniqueConstraintError") {
    const field = err.errors?.[0]?.path || "dəyər";
    return res.status(400).json({ message: `Bu ${field} artıq istifadə olunub` });
  }
  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({ message: err.errors?.map((e) => e.message).join(", ") || "Validasiya xətası" });
  }
  if (err.name === "SequelizeForeignKeyConstraintError") {
    return res.status(400).json({ message: "Əlaqəli məlumat tapılmadı və ya silinə bilmir" });
  }
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: `Fayl xətası: ${err.message}` });
  }

  console.error("Global error:", err);
  res.status(500).json({ message: "Serverdə xəta baş verdi" });
};

module.exports = { errorHandler };
