const commonHelper = require("../helpers/common.helper");

const validate = (schema, source = "body") => (req, res, next) => {
  const { error } = schema.validate(req[source], { abortEarly: false });
  if (error) {
    return commonHelper.failed(res, {
      code: 400,
      message: error.details[0].message,
    });
  }
  return next();
};

module.exports = validate;
