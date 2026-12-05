const Joi = require("joi");
const {
  emailField,
  displayNameField,
  usernameField,
} = require("./shared.validation");

const getAllUsersQuerySchema = Joi.object({
  p: Joi.string().valid("all").required().messages({
    "any.only": "Query parameter 'p' must be 'all'",
    "any.required": "Query parameter 'p=all' is required",
    "string.empty": "Query parameter 'p' is not allowed to be empty",
  }),
});

const searchUsersQuerySchema = Joi.object({
  q: Joi.string().trim().max(100).allow("").optional().messages({
    "string.max": "Search query must be at most 100 characters",
  }),
  limit: Joi.number().integer().min(1).max(50).optional().messages({
    "number.base": "Limit must be a number",
    "number.min": "Limit must be at least 1",
    "number.max": "Limit must be at most 50",
  }),
});

const updateUserSchema = Joi.object({
  email: emailField(),
  display_name: displayNameField(),
  username: usernameField(),
  bio: Joi.string().trim().max(150).allow("", null).optional().messages({
    "string.base": "Bio must be a string",
    "string.max": "Bio must be at most 150 characters",
  }),
});

module.exports = {
  getAllUsersQuerySchema,
  searchUsersQuerySchema,
  updateUserSchema,
};
