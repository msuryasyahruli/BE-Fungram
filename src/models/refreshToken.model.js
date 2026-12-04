const crypto = require("crypto");
const { v4: uuidv4 } = require("uuid");
const Pool = require("../config/db");

const hashRefreshToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

const insertRefreshToken = ({ user_id, token, expiresAt }) => {
  const id = uuidv4();
  const tokenHash = hashRefreshToken(token);
  const expiry = expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000);
  return Pool.query(
    `INSERT INTO refresh_tokens(id, user_id, token_hash, expires_at)
     VALUES($1, $2, $3, $4)
     ON CONFLICT (token_hash) DO NOTHING`,
    [id, user_id, tokenHash, expiry],
  );
};

const findRefreshToken = (token) => {
  const tokenHash = hashRefreshToken(token);
  return Pool.query(
    `SELECT id, user_id, expires_at, revoked_at
     FROM refresh_tokens
     WHERE token_hash = $1`,
    [tokenHash],
  );
};

const revokeRefreshToken = (token) => {
  const tokenHash = hashRefreshToken(token);
  return Pool.query(
    `UPDATE refresh_tokens
     SET revoked_at = NOW()
     WHERE token_hash = $1 AND revoked_at IS NULL`,
    [tokenHash],
  );
};

module.exports = {
  hashRefreshToken,
  insertRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
};
