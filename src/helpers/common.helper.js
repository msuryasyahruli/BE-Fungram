const response = (res, result, status, message, pagination) => {
  const resultPrint = {};
  resultPrint.status = "success";
  resultPrint.statusCode = status;
  resultPrint.data = result;
  resultPrint.message = message || null;
  resultPrint.pagination = pagination || {};
  res.status(status).json(resultPrint);
};

const failed = (res, payload = {}) => {
  const statusCode = payload.code || 500;
  res.status(statusCode).json({
    status: payload.status || "error",
    statusCode,
    message: payload.message || "Internal server error",
    error: payload.error ?? [],
  });
};

module.exports = { response, failed };
