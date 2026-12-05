const {
  createUser,
  findEmail,
  findByUsername,
} = require("../models/user.model");
const {
  insertRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
} = require("../models/refreshToken.model");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const authHelper = require("../helpers/auth.helper");
const { extractTokenIdentity } = require("../helpers/authUser.helper");
const commonHelper = require("../helpers/common.helper");

const REFRESH_TTL_MS = 24 * 60 * 60 * 1000;

const authController = {
  registerUser: async (req, res) => {
    try {
      const { email, display_name, username, password } = req.body;
      const { rowCount } = await findEmail(email);
      if (rowCount) {
        return commonHelper.failed(res, {
          code: 409,
          message: "Email is already taken",
        });
      }
      const {
        rows: [user],
      } = await findByUsername(username);
      if (user) {
        return commonHelper.failed(res, {
          code: 409,
          message: "Username is already taken",
        });
      }

      const passwordHash = bcrypt.hashSync(password);
      const id = uuidv4();
      const result = await createUser({
        id,
        email,
        display_name,
        username,
        passwordHash,
      });
      return commonHelper.response(
        res,
        result.rows,
        201,
        "User registered successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  loginUser: async (req, res) => {
    try {
      const { email, password } = req.body;
      const {
        rows: [user],
      } = await findEmail(email);
      if (!user) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Invalid email",
        });
      }
      const validPassword = bcrypt.compareSync(password, user.password_hash);
      if (!validPassword) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Invalid password",
        });
      }
      if (!user.verify) {
        return commonHelper.failed(res, {
          code: 403,
          message: "Account is not verified. Please verify your account first",
        });
      }
      delete user.password_hash;
      const payload = {
        id: user.id,
        email: user.email,
      };
      const accessToken = authHelper.generateToken(payload);
      const refreshTokenValue = authHelper.refreshToken(payload);

      await insertRefreshToken({
        user_id: user.id,
        token: refreshTokenValue,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      });

      user.token = accessToken;
      user.refreshToken = refreshTokenValue;
      return commonHelper.response(res, user, 201, "Login successful");
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  refreshToken: async (req, res) => {
    try {
      const { refreshToken } = req.body;
      const decoded = authHelper.verifyRefreshToken(refreshToken);

      const {
        rows: [stored],
      } = await findRefreshToken(refreshToken);
      if (stored && (stored.revoked_at || new Date(stored.expires_at) <= new Date())) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Invalid or expired refresh token",
        });
      }

      const { id: userId, email: userEmail } = extractTokenIdentity(decoded);
      const payload = {
        id: userId,
        email: userEmail,
      };
      const newAccessToken = authHelper.generateToken(payload);
      const newRefreshToken = authHelper.refreshToken(payload);

      if (stored) {
        await revokeRefreshToken(refreshToken);
      }
      await insertRefreshToken({
        user_id: userId,
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      });

      const result = {
        token: newAccessToken,
        refreshToken: newRefreshToken,
      };
      return commonHelper.response(
        res,
        result,
        200,
        "Token refreshed successfully",
      );
    } catch (err) {
      return commonHelper.failed(res, {
        code: 401,
        message: "Invalid or expired refresh token",
      });
    }
  },

  logout: async (req, res) => {
    try {
      const { refreshToken } = req.body;
      await revokeRefreshToken(refreshToken);
      return commonHelper.response(res, null, 200, "Logged out successfully");
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },
};

module.exports = authController;
