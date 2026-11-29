const { createUser, findEmail, findNick } = require("../models/user.model");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const authHelper = require("../helpers/auth.helper");
const commonHelper = require("../helpers/common.helper");

const authController = {
  registerUser: async (req, res) => {
    try {
      const { user_email, user_fullname, user_nickname, user_password } =
        req.body;
      const { rowCount } = await findEmail(user_email);
      if (rowCount) {
        return commonHelper.failed(res, {
          code: 409,
          message: "Email is already taken",
        });
      }
      const {
        rows: [user],
      } = await findNick(user_nickname);
      if (user) {
        return commonHelper.failed(res, {
          code: 409,
          message: "Nickname is already taken",
        });
      }

      const passwordHash = bcrypt.hashSync(user_password);
      const user_id = uuidv4();
      const result = await createUser({
        user_id,
        user_email,
        user_fullname,
        user_nickname,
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
      const { user_email, user_password } = req.body;
      const {
        rows: [user],
      } = await findEmail(user_email);
      if (!user) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Invalid email",
        });
      }
      const validPassword = bcrypt.compareSync(
        user_password,
        user.user_password,
      );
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
      delete user.user_password;
      const payload = {
        user_id: user.user_id,
        user_email: user.user_email,
      };
      user.token = authHelper.generateToken(payload);
      user.refreshToken = authHelper.refreshToken(payload);
      return commonHelper.response(res, user, 201, "Login successful");
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  refreshToken: (req, res) => {
    try {
      const { refreshToken } = req.body;
      const decoded = authHelper.verifyRefreshToken(refreshToken);
      const payload = {
        user_id: decoded.user_id,
        user_email: decoded.user_email,
      };
      const result = {
        token: authHelper.generateToken(payload),
        refreshToken: authHelper.refreshToken(payload),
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
};

module.exports = authController;
