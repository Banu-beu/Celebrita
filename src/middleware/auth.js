const jwt = require("jsonwebtoken");

const readToken = (req) => req.cookies?.accessToken || (req.headers.authorization || "").split(" ")[1];

const decode = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.type !== "access") throw new Error("Wrong token type");
  return decoded;
};

// Giriş məcburidir
const authMiddleware = (req, res, next) => {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: "Əvvəlcə daxil olun" });

  try {
    const decoded = decode(token);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    return res.status(401).json({ message: "Sessiyanın vaxtı bitib, yenidən daxil olun" });
  }
};

// Giriş məcburi deyil: token varsa req.user doldurulur, yoxdursa davam edir
const optionalAuth = (req, res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      const decoded = decode(token);
      req.user = { id: decoded.id, role: decoded.role };
    } catch {
      /* token səhvdirsə, qonaq kimi davam edir */
    }
  }
  next();
};

const isAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Bu əməliyyat üçün admin icazəsi lazımdır" });
  }
  next();
};

module.exports = { authMiddleware, optionalAuth, isAdmin };
