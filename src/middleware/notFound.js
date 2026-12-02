const notFoundHandler = (req, res) => {
  res.status(404).json({ message: `Belə route tapılmadı: ${req.originalUrl}` });
};

module.exports = { notFoundHandler };
