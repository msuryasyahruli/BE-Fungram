const Joi = require("joi");
const { paginationQuerySchema } = require("./shared.validation");

const getAllPostsQuerySchema = paginationQuerySchema(100).keys({
  sortby: Joi.string()
    .valid("created_at", "updated_at", "id", "user_id", "caption")
    .optional()
    .messages({
      "any.only":
        "Sortby must be one of created_at, updated_at, id, user_id, caption",
    }),
  sort: Joi.string()
    .valid("ASC", "DESC", "asc", "desc")
    .optional()
    .messages({
      "any.only": "Sort must be ASC or DESC",
    }),
});

const createPostSchema = Joi.object({
  caption: Joi.string().trim().max(2200).allow("", null).optional().messages({
    "string.base": "Caption must be a string",
    "string.max": "Caption must be at most 2200 characters",
  }),
});

const updatePostSchema = Joi.object({
  caption: Joi.string().trim().min(1).max(2200).required().messages({
    "string.empty": "Caption is not allowed to be empty",
    "string.min": "Caption is not allowed to be empty",
    "string.max": "Caption must be at most 2200 characters",
    "any.required": "Caption is required",
  }),
});

module.exports = {
  getAllPostsQuerySchema,
  createPostSchema,
  updatePostSchema,
};
