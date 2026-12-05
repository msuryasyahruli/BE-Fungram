const Joi = require("joi");
const {
  emailField,
  displayNameField,
  usernameField,
} = require("./shared.validation");

const registerSchema = Joi.object({
  email: emailField({ required: true }),
  display_name: displayNameField({ required: true }),
  username: usernameField({ required: true }),
  password: Joi.string().min(6).max(128).required().messages({
    "string.empty": "Password is not allowed to be empty",
    "string.min": "Password must be at least 6 characters long",
    "string.max": "Password must be at most 128 characters long",
    "any.required": "Password is required",
  }),
});

const loginSchema = Joi.object({
  email: emailField({ required: true }),
  password: Joi.string().required().messages({
    "string.empty": "Password is not allowed to be empty",
    "any.required": "Password is required",
  }),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().trim().min(1).required().messages({
    "string.empty": "Refresh token is not allowed to be empty",
    "any.required": "Refresh token is required",
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema: refreshTokenSchema,
};
