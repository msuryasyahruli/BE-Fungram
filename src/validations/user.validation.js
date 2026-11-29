const Joi = require("joi");

const getAllUsersQuerySchema = Joi.object({
  p: Joi.string().valid("all").required().messages({
    "any.only": "Query parameter 'p' must be 'all'",
    "any.required": "Query parameter 'p=all' is required",
    "string.empty": "Query parameter 'p' is not allowed to be empty",
  }),
});

const updateUserSchema = Joi.object({
  user_email: Joi.string().email().allow(null).optional().messages({
    "string.empty": "Email is not allowed to be empty",
    "string.email": "Email must be a valid email",
  }),
  user_fullname: Joi.string().allow(null).optional().messages({
    "string.empty": "Fullname is not allowed to be empty",
  }),
  user_nickname: Joi.string().max(16).allow(null).optional().messages({
    "string.empty": "Nickname is not allowed to be empty",
    "string.max": "Nickname must be at most 16 characters",
  }),
  user_bio: Joi.string().allow("").optional().messages({
    "string.base": "Bio must be a string",
  }),
});

module.exports = {
  getAllUsersQuerySchema,
  updateUserSchema,
};
