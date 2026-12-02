// throw new HttpError(404, "Tapılmadı") -> errorHandler avtomatik JSON cavab qaytarır
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = HttpError;
