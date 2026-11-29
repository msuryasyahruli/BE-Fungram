const {
  selectAllPosts,
  selectPost,
  selectByUser,
  selectSavedByUser,
  togglePostLike,
  toggleSavedPost,
  insertPost,
  insertPostImages,
  selectPostImages,
  updatePost,
  deletePost,
  countData,
  findId,
} = require("../models/post.model");
const { v4: uuidv4 } = require("uuid");
const { findEmail } = require("../models/user.model");
const commonHelper = require("../helpers/common.helper");
const cloudinary = require("../config/cloudinary");

function extractCloudinaryPublicId(imageUrl, fallbackImg) {
  if (typeof imageUrl === "string" && imageUrl.includes("/upload/")) {
    const afterUpload = imageUrl.split("/upload/")[1] || "";
    const withoutVersion = afterUpload.replace(/^v\d+\//, "");
    const withoutExt = withoutVersion.replace(/\.[^/.]+$/, "");
    if (withoutExt) return withoutExt;
  }
  return fallbackImg || "";
}

async function resolveAuthUserId(req) {
  let userId = req.payload?.user_id;
  if (!userId && req.payload?.user_email) {
    const {
      rows: [authUser],
    } = await findEmail(req.payload.user_email);
    userId = authUser?.user_id;
  }
  return userId || null;
}

const postsController = {
  getAllPosts: async (req, res) => {
    try {
      const viewerUserId = await resolveAuthUserId(req);
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.max(1, Number(req.query.limit) || 10);
      const offset = (page - 1) * limit;
      const sortby = req.query.sortby || "created_at";
      const sort = req.query.sort || "DESC";
      const result = await selectAllPosts(
        limit,
        offset,
        sortby,
        sort,
        viewerUserId,
      );
      const {
        rows: [count],
      } = await countData();
      const totalData = parseInt(count.count, 10);
      const totalPage = Math.ceil(totalData / limit);
      const pagination = {
        currentPage: page,
        limit,
        totalData,
        totalPage,
      };
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Posts retrieved successfully",
        pagination,
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  getDetailPost: async (req, res) => {
    try {
      const viewerUserId = await resolveAuthUserId(req);
      const post_id = String(req.params.id);
      const { rowCount } = await findId(post_id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Post not found",
        });
      }
      const result = await selectPost(post_id, viewerUserId);
      return commonHelper.response(
        res,
        result.rows[0],
        200,
        "Post retrieved successfully",
      );
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  getDetailByUser: async (req, res) => {
    try {
      const user_id = String(req.params.id);
      const result = await selectByUser(user_id);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "User posts retrieved successfully",
      );
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  createPost: async (req, res) => {
    let uploadedPublicIds = [];
    try {
      const user_id = await resolveAuthUserId(req);
      if (!user_id) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const files = req.files?.length ? req.files : req.file ? [req.file] : [];
      if (files.length === 0) {
        return commonHelper.failed(res, {
          code: 400,
          message: "Post image is required",
        });
      }
      const uploadResults = await Promise.all(
        files.map((file) =>
          cloudinary.uploader.upload(file.path, {
            folder: "Fungram/Posts",
          }),
        ),
      );
      uploadedPublicIds = uploadResults.map((r) => r.public_id);
      const post_image = uploadResults[0].secure_url;
      const { post_captions } = req.body;
      const length = 8;
      let post_id = "";
      const characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
      for (let i = 0; i < length; i++) {
        post_id += characters.charAt(
          Math.floor(Math.random() * characters.length),
        );
      }
      const result = await insertPost({
        post_id,
        user_id,
        post_image,
        post_captions,
      });
      await insertPostImages(
        post_id,
        uploadResults.map((r) => ({
          img_id: uuidv4(),
          img_url: r.secure_url,
          public_id: r.public_id,
        })),
      );
      const created = {
        ...result.rows[0],
        post_images: uploadResults.map((r) => r.secure_url),
      };
      return commonHelper.response(
        res,
        created,
        201,
        "Post created successfully",
      );
    } catch (err) {
      if (uploadedPublicIds.length > 0) {
        await Promise.all(
          uploadedPublicIds.map((publicId) =>
            cloudinary.uploader
              .destroy(publicId, {
                resource_type: "image",
                invalidate: true,
              })
              .catch(() => {}),
          ),
        );
      }
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  updatePost: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const post_id = String(req.params.id);
      const { post_captions } = req.body;
      const { rows, rowCount } = await selectPost(post_id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Post not found",
        });
      }
      if (rows[0].user_id !== authUserId) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not allowed to update this post",
        });
      }
      const result = await updatePost({ post_id, post_captions });
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Post updated successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  deletePost: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const post_id = String(req.params.id);
      const { rows, rowCount } = await selectPost(post_id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Post not found",
        });
      }
      if (rows[0].user_id !== authUserId) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not allowed to delete this post",
        });
      }
      const { rows: storedImages } = await selectPostImages(post_id);
      const publicIds = new Set(
        storedImages
          .map(
            (img) =>
              img.public_id || extractCloudinaryPublicId(img.img_url, ""),
          )
          .filter(Boolean),
      );
      const coverPublicId = extractCloudinaryPublicId(rows[0]?.post_image, "");
      if (coverPublicId) {
        publicIds.add(coverPublicId);
      }
      if (publicIds.size > 0) {
        const destroyResults = await Promise.all(
          Array.from(publicIds).map((publicId) =>
            cloudinary.uploader.destroy(publicId, {
              resource_type: "image",
              invalidate: true,
            }),
          ),
        );
        const hasFailure = destroyResults.some(
          (r) => r.result !== "ok" && r.result !== "not found",
        );
        if (hasFailure) {
          return commonHelper.failed(res, {
            code: 502,
            message: "Failed to delete image from Cloudinary",
          });
        }
      }
      const result = await deletePost(post_id);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Post deleted successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },
  getSavedPosts: async (req, res) => {
    try {
      const userId = await resolveAuthUserId(req);
      if (!userId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const result = await selectSavedByUser(userId);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Saved posts retrieved successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  toggleLike: async (req, res) => {
    try {
      const userId = await resolveAuthUserId(req);
      if (!userId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const post_id = String(req.params.id);
      const { rowCount } = await findId(post_id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Post not found",
        });
      }
      const result = await togglePostLike(post_id, userId);
      return commonHelper.response(
        res,
        result,
        200,
        result.liked ? "Post liked" : "Post unliked",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  toggleSave: async (req, res) => {
    try {
      const userId = await resolveAuthUserId(req);
      if (!userId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const post_id = String(req.params.id);
      const { rowCount } = await findId(post_id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Post not found",
        });
      }
      const result = await toggleSavedPost(post_id, userId);
      return commonHelper.response(
        res,
        result,
        200,
        result.saved ? "Post saved" : "Removed from saved",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },
};

module.exports = postsController;
