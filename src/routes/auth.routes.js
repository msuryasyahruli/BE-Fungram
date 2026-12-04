const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const validate = require("../middlewares/validate.middleware");
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema,
} = require("../validations/auth.validation");

router
  .post("/register", validate(registerSchema), authController.registerUser)
  .post("/login", validate(loginSchema), authController.loginUser)
  .post(
    "/refreshToken",
    validate(refreshTokenSchema),
    authController.refreshToken,
  )
  .post("/logout", validate(logoutSchema), authController.logout);

module.exports = router;
