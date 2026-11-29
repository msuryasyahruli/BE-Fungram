const jwt = require("jsonwebtoken");

const getAccessSecret = () => process.env.SECRETE_KEY_JWT;
const getRefreshSecret = () =>
  process.env.REFRESH_TOKEN_SECRET || process.env.SECRETE_KEY_JWT;

const generateToken = (payload) => {
  return jwt.sign({ ...payload, type: "access" }, getAccessSecret(), {
    expiresIn: "5h",
  });
};

const refreshToken = (payload) => {
  return jwt.sign({ ...payload, type: "refresh" }, getRefreshSecret(), {
    expiresIn: "1day",
  });
};

const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, getAccessSecret());
  if (decoded.type !== "access") {
    const err = new Error("Invalid access token");
    err.name = "JsonWebTokenError";
    throw err;
  }
  return decoded;
};

const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, getRefreshSecret());
  if (decoded.type !== "refresh") {
    const err = new Error("Invalid refresh token");
    err.name = "JsonWebTokenError";
    throw err;
  }
  return decoded;
};

module.exports = {
  generateToken,
  refreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
