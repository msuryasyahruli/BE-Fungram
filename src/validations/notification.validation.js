const Joi = require("joi");

const markNotificationsReadSchema = Joi.object({
  ids: Joi.array().items(Joi.string().min(1)).optional(),
});

module.exports = {
  markNotificationsReadSchema,
};
