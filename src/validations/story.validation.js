const Joi = require("joi");

const createStorySchema = Joi.object({
  story_caption: Joi.string().trim().max(200).allow("", null).optional().messages({
    "string.base": "Caption must be a string",
    "string.max": "Caption must be at most 200 characters",
  }),
});

module.exports = {
  createStorySchema,
};
