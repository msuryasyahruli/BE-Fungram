const Joi = require("joi");

const createConversationSchema = Joi.object({
  participant_id: Joi.string().required().messages({
    "string.empty": "Participant ID is not allowed to be empty",
    "any.required": "Participant ID is required",
  }),
});

const sendMessageSchema = Joi.object({
  body: Joi.string().max(4000).allow("", null).optional(),
  media_url: Joi.string().uri({ scheme: ["http", "https"] }).max(2048).allow("", null).optional(),
}).or("body", "media_url");

module.exports = {
  createConversationSchema,
  sendMessageSchema,
};
