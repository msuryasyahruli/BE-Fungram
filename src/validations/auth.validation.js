const Joi = require("joi");

const registerSchema = Joi.object({
  user_email: Joi.string()
    .email({
      minDomainSegments: 2,
      tlds: { allow: ["com", "net"] },
    })
    .required()
    .messages({
      "string.empty": "Email is not allowed to be empty",
      "string.email": "Email must be a valid email (.com or .net)",
      "any.required": "Email is required",
    }),
  user_fullname: Joi.string().required().messages({
    "string.empty": "Fullname is not allowed to be empty",
    "any.required": "Fullname is required",
  }),
  user_nickname: Joi.string().max(16).required().messages({
    "string.empty": "Nickname is not allowed to be empty",
    "string.max": "Nickname must be at most 16 characters",
    "any.required": "Nickname is required",
  }),
  user_password: Joi.string().min(4).required().messages({
    "string.empty": "Password is not allowed to be empty",
    "string.min": "Password must be at least 4 characters long",
    "any.required": "Password is required",
  }),
});

const loginSchema = Joi.object({
  user_email: Joi.string().email().required().messages({
    "string.empty": "Email is not allowed to be empty",
    "string.email": "Email must be a valid email",
    "any.required": "Email is required",
  }),
  user_password: Joi.string().required().messages({
    "string.empty": "Password is not allowed to be empty",
    "any.required": "Password is required",
  }),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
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
