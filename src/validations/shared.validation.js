const Joi = require("joi");

const USERNAME_PATTERN = /^[a-zA-Z0-9._]+$/;

const emailField = ({ required = false } = {}) => {
  const schema = Joi.string()
    .trim()
    .lowercase()
    .email()
    .max(255)
    .messages({
      "string.empty": "Email is not allowed to be empty",
      "string.email": "Email must be a valid email address",
      "string.max": "Email must be at most 255 characters",
      "any.required": "Email is required",
    });
  return required ? schema.required() : schema.optional();
};

const displayNameField = ({ required = false } = {}) => {
  const schema = Joi.string()
    .trim()
    .min(1)
    .max(255)
    .messages({
      "string.empty": "Fullname is not allowed to be empty",
      "string.min": "Fullname is not allowed to be empty",
      "string.max": "Fullname must be at most 255 characters",
      "any.required": "Fullname is required",
    });
  return required ? schema.required() : schema.optional();
};

const usernameField = ({ required = false } = {}) => {
  const schema = Joi.string()
    .trim()
    .min(3)
    .max(16)
    .pattern(USERNAME_PATTERN)
    .messages({
      "string.empty": "Username is not allowed to be empty",
      "string.min": "Username must be at least 3 characters",
      "string.max": "Username must be at most 16 characters",
      "string.pattern.base":
        "Username can only contain letters, numbers, dots, and underscores",
      "any.required": "Username is required",
    });
  return required ? schema.required() : schema.optional();
};

const paginationQuerySchema = (maxLimit = 50) =>
  Joi.object({
    page: Joi.number().integer().min(1).optional().messages({
      "number.base": "Page must be a number",
      "number.min": "Page must be at least 1",
    }),
    limit: Joi.number().integer().min(1).max(maxLimit).optional().messages({
      "number.base": "Limit must be a number",
      "number.min": "Limit must be at least 1",
      "number.max": `Limit must be at most ${maxLimit}`,
    }),
  });

module.exports = {
  USERNAME_PATTERN,
  emailField,
  displayNameField,
  usernameField,
  paginationQuerySchema,
};
