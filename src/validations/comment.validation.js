const Joi = require("joi");

const createCommentSchema = Joi.object({
  body: Joi.string().trim().min(1).max(1000).required().messages({
    "string.empty": "Comment text is not allowed to be empty",
    "string.min": "Comment text is not allowed to be empty",
    "string.max": "Comment must be at most 1000 characters",
    "any.required": "Comment text is required",
  }),
  post_id: Joi.string().trim().min(1).required().messages({
    "string.empty": "Post ID is not allowed to be empty",
    "any.required": "Post ID is required",
  }),
});

module.exports = {
  createCommentSchema,
};
