const {
  updateUser,
  findByUsername,
  findId,
  selectAllUser,
  selectUser,
  selectFollowCounts,
  toggleFollow,
  selectFollowers,
  selectFollowing,
  searchUsers,
} = require("../models/user.model");
const { createNotification } = require("../models/notification.model");
const {
  resolveAuthUser,
  resolveAuthUserId,
} = require("../helpers/authUser.helper");
const {
  extractCloudinaryPublicId,
  destroyCloudinaryAssets,
} = require("../helpers/cloudinary.helper");
const commonHelper = require("../helpers/common.helper");
const cloudinary = require("../config/cloudinary");

const usersController = {
  profile: async (req, res) => {
    try {
      const user = await resolveAuthUser(req);
      if (!user) {
        return commonHelper.failed(res, {
          code: 404,
          message: "User not found",
        });
      }
      delete user.password_hash;
      const {
        rows: [counts],
      } = await selectFollowCounts(user.id);
      return commonHelper.response(
        res,
        {
          ...user,
          followers_count: counts?.followers_count ?? 0,
          following_count: counts?.following_count ?? 0,
        },
        200,
        "User profile retrieved",
      );
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  updateUser: async (req, res) => {
    let uploadedPublicId = "";
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }

      const id = String(req.params.id);
      if (authUserId !== id) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not allowed to update this profile",
        });
      }

      const { email, display_name, username, bio } = req.body;
      const hasBodyField =
        email !== undefined ||
        display_name !== undefined ||
        username !== undefined ||
        bio !== undefined;

      if (!hasBodyField && !req.file) {
        return commonHelper.failed(res, {
          code: 400,
          message: "At least one field or profile photo is required to update",
        });
      }

      const { rows, rowCount } = await findId(id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "User not found",
        });
      }

      const oldPhotoPublicId = extractCloudinaryPublicId(rows[0]?.avatar_url);
      let avatar_url;

      if (req.file) {
        const uploadResult = await cloudinary.uploader.upload(req.file.path, {
          folder: "Fungram/Profile",
        });
        uploadedPublicId = uploadResult.public_id;
        avatar_url = uploadResult.secure_url;
      }

      const result = await updateUser({
        id,
        email,
        display_name,
        username,
        bio,
        avatar_url,
      });

      if (!result.rowCount) {
        return commonHelper.failed(res, {
          code: 400,
          message: "No valid profile fields provided to update",
        });
      }

      if (
        req.file &&
        oldPhotoPublicId &&
        oldPhotoPublicId !== uploadedPublicId
      ) {
        await destroyCloudinaryAssets([oldPhotoPublicId]).catch(() => {});
      }

      return commonHelper.response(
        res,
        result.rows[0],
        200,
        "User updated successfully",
      );
    } catch (error) {
      if (uploadedPublicId) {
        await destroyCloudinaryAssets([uploadedPublicId]).catch(() => {});
      }
      if (error.code === "23505") {
        return commonHelper.failed(res, {
          code: 409,
          message: "Username or email is already taken",
        });
      }
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  getAllUsers: async (req, res) => {
    try {
      const viewerUserId = await resolveAuthUserId(req);
      const result = await selectAllUser(viewerUserId);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Users retrieved successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  searchUsers: async (req, res) => {
    try {
      const query = req.query.q || "";
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
      const result = await searchUsers(query, limit);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Users searched successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  getDetailUser: async (req, res) => {
    try {
      const viewerUserId = await resolveAuthUserId(req);
      const username = String(req.params.nick);
      const { rowCount } = await findByUsername(username);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "User not found",
        });
      }
      const result = await selectUser(username, viewerUserId);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "User retrieved successfully",
      );
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  toggleFollowUser: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const targetUserId = String(req.params.id);
      if (authUserId === targetUserId) {
        return commonHelper.failed(res, {
          code: 400,
          message: "You cannot follow yourself",
        });
      }
      const { rowCount } = await findId(targetUserId);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "User not found",
        });
      }
      const { following, newlyFollowed, followers_count } = await toggleFollow(
        authUserId,
        targetUserId,
      );
      if (newlyFollowed) {
        await createNotification({
          recipient_id: targetUserId,
          actor_id: authUserId,
          kind: "follow",
        }).catch(() => {});
      }
      return commonHelper.response(
        res,
        { following, followers_count },
        200,
        following ? "User followed" : "User unfollowed",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  getFollowers: async (req, res) => {
    try {
      const targetUserId = String(req.params.id);
      const result = await selectFollowers(targetUserId);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Followers retrieved successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  getFollowing: async (req, res) => {
    try {
      const targetUserId = String(req.params.id);
      const result = await selectFollowing(targetUserId);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Following retrieved successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },
};

module.exports = usersController;
