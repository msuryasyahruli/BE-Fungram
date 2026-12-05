const commonHelper = require("../helpers/common.helper");

const validate = (schema, source = "body") => (req, res, next) => {
  const { error, value } = schema.validate(req[source] || {}, {
    abortEarly: false,
  });
  if (error) {
    return commonHelper.failed(res, {
      code: 400,
      message: error.details[0].message,
      error: error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      })),
    });
  }
  req[source] = value;
  return next();
};

module.exports = validate;
