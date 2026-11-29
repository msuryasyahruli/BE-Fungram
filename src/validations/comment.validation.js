const Joi = require("joi");

const createCommentSchema = Joi.object({
  comment_text: Joi.string().trim().min(1).required().messages({
    "string.empty": "Comment text is not allowed to be empty",
    "string.min": "Comment text is not allowed to be empty",
    "any.required": "Comment text is required",
  }),
  post_id: Joi.string().required().messages({
    "string.empty": "Post ID is not allowed to be empty",
    "any.required": "Post ID is required",
  }),
  user_nickname: Joi.string().optional().messages({
    "string.base": "Nickname must be a string",
  }),
});

module.exports = {
  createCommentSchema,
};
