const multer = require("multer");
const { failed } = require("../helpers/common.helper");

const multerUpload = multer({
  storage: multer.diskStorage({}),
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "image/jpeg" ||
      file.mimetype === "image/png" ||
      file.mimetype === "image/jpg"
    ) {
      return cb(null, true);
    }
    return cb({ message: "File must be a JPEG, JPG, or PNG image" }, false);
  },
});

const handleMulter = (middleware) => (req, res, next) => {
  middleware(req, res, (err) => {
    if (err) {
      return failed(res, {
        code: 400,
        status: "error",
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "File size exceeds 2 MB"
            : err.message,
        error: [],
      });
    }
    return next();
  });
};

const upload = handleMulter(multerUpload.array("post_image", 10));
upload.single = (fieldName = "user_photo") =>
  handleMulter(multerUpload.single(fieldName));

module.exports = upload;
