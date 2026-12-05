const Joi = require("joi");
const { paginationQuerySchema } = require("./shared.validation");

const listNotificationsQuerySchema = paginationQuerySchema(50);

const markNotificationsReadSchema = Joi.object({
  ids: Joi.array().items(Joi.string().trim().min(1)).optional(),
});

module.exports = {
  listNotificationsQuerySchema,
  markNotificationsReadSchema,
};
