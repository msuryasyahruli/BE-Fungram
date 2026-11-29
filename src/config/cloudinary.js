const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
  secure: true,
  secure_distribution: process.env.CLOUDINARY_SECURE_DISTRIBUTION,
  upload_prefix: process.env.CLOUDINARY_UPLOAD_PREFIX,
});

module.exports = cloudinary;
