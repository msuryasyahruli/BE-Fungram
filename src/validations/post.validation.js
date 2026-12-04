const Joi = require("joi");

const getAllPostsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional().messages({
    "number.base": "Page must be a number",
    "number.min": "Page must be at least 1",
  }),
  limit: Joi.number().integer().min(1).max(100).optional().messages({
    "number.base": "Limit must be a number",
    "number.min": "Limit must be at least 1",
    "number.max": "Limit must be at most 100",
  }),
  sortby: Joi.string()
    .valid("created_at", "updated_at", "post_id", "id", "user_id", "post_captions", "caption")
    .optional()
    .messages({
      "any.only":
        "Sortby must be one of created_at, updated_at, post_id, id, user_id, post_captions, caption",
    }),
  sort: Joi.string()
    .valid("ASC", "DESC", "asc", "desc")
    .optional()
    .messages({
      "any.only": "Sort must be ASC or DESC",
    }),
});

const createPostSchema = Joi.object({
  user_id: Joi.string().optional().messages({
    "string.base": "User ID must be a string",
  }),
  post_captions: Joi.string().allow("").optional().messages({
    "string.base": "Caption must be a string",
  }),
});

const updatePostSchema = Joi.object({
  post_captions: Joi.string().required().messages({
    "string.empty": "Caption is not allowed to be empty",
    "any.required": "Caption is required",
  }),
});

module.exports = {
  getAllPostsQuerySchema,
  createPostSchema,
  updatePostSchema,
};
