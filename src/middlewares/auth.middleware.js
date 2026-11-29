const createError = require("http-errors");
const authHelper = require("../helpers/auth.helper");

const protect = (req, res, next) => {
  try {
    if (req.headers.authorization) {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = authHelper.verifyAccessToken(token);
      req.payload = decoded;
      return next();
    }
    return res.status(401).json({
      message: "server need token",
    });
  } catch (error) {
    if (error && error.name === "JsonWebTokenError") {
      return next(new createError(400, "Token invalid"));
    }
    if (error && error.name === "TokenExpiredError") {
      return next(new createError(400, "Token expired"));
    }
    return next(new createError(400, "Token not active"));
  }
};

const optionalProtect = (req, res, next) => {
  try {
    if (req.headers.authorization) {
      const token = req.headers.authorization.split(" ")[1];
      if (token) {
        req.payload = authHelper.verifyAccessToken(token);
      }
    }
  } catch {
    // ignore invalid/expired token on optional auth routes
  }
  return next();
};

module.exports = { protect, optionalProtect };
