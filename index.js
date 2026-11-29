const express = require("express");
require("dotenv").config();
const app = express();
// const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");
const createError = require("http-errors");
const xss = require("xss-clean");
const mainRouter = require("./src/routes/index");
const commonHelper = require("./src/helpers/common.helper");
const port = process.env.PORT || 2525;

app.use(express.json());
// app.use(morgan("dev"));
app.use(cors());
app.use(xss());
app.use("/api/v1", mainRouter);
app.use(helmet());
app.use("/img", express.static("upload"));
app.all("*", (req, res, next) => {
  next(
    new createError.NotFound(
      `Route not found: ${req.method} ${req.originalUrl}`,
    ),
  );
});
app.use((err, req, res, next) => {
  const statusCode = err.status || 500;
  return commonHelper.failed(res, {
    code: statusCode,
    message: err.message || "Internal server error",
    error:
      statusCode === 404 ? [{ method: req.method, path: req.originalUrl }] : [],
  });
});

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});
