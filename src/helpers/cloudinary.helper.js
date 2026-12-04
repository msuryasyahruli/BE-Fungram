const cloudinary = require("../config/cloudinary");

function extractCloudinaryPublicId(imageUrl, fallback = "") {
  if (typeof imageUrl === "string" && imageUrl.includes("/upload/")) {
    const afterUpload = imageUrl.split("/upload/")[1] || "";
    const withoutVersion = afterUpload.replace(/^v\d+\//, "");
    const withoutExt = withoutVersion.replace(/\.[^/.]+$/, "");
    if (withoutExt) return withoutExt;
  }
  return fallback;
}

async function destroyCloudinaryAssets(publicIds = []) {
  const unique = [...new Set(publicIds.filter(Boolean))];
  if (unique.length === 0) return [];
  return Promise.all(
    unique.map((publicId) =>
      cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true,
      }),
    ),
  );
}

module.exports = {
  extractCloudinaryPublicId,
  destroyCloudinaryAssets,
};
