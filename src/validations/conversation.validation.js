const Joi = require("joi");
const { paginationQuerySchema } = require("./shared.validation");

const listConversationQuerySchema = paginationQuerySchema(50);

const createConversationSchema = Joi.object({
  participant_id: Joi.string().trim().min(1).required().messages({
    "string.empty": "Participant ID is not allowed to be empty",
    "any.required": "Participant ID is required",
  }),
});

const sendMessageSchema = Joi.object({
  body: Joi.string().trim().max(4000).allow("", null).optional().messages({
    "string.max": "Message must be at most 4000 characters",
  }),
  media_url: Joi.string()
    .trim()
    .uri({ scheme: ["http", "https"] })
    .max(2048)
    .allow("", null)
    .optional()
    .messages({
      "string.uri": "Media URL must be a valid HTTP or HTTPS URL",
      "string.max": "Media URL must be at most 2048 characters",
    }),
})
  .custom((value, helpers) => {
    const hasBody = Boolean(value.body && value.body.trim());
    const hasMedia = Boolean(value.media_url && value.media_url.trim());
    if (!hasBody && !hasMedia) {
      return helpers.error("object.missing");
    }
    return value;
  })
  .messages({
    "object.missing": "Message body or media_url is required",
  });

module.exports = {
  listConversationQuerySchema,
  createConversationSchema,
  sendMessageSchema,
};
