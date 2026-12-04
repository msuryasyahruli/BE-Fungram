const { v4: uuidv4 } = require("uuid");
const {
  selectActiveStories,
  selectStoryById,
  insertStory,
  deleteStory,
} = require("../models/story.model");
const { resolveAuthUserId } = require("../helpers/authUser.helper");
const { destroyCloudinaryAssets } = require("../helpers/cloudinary.helper");
const commonHelper = require("../helpers/common.helper");
const cloudinary = require("../config/cloudinary");

const storyController = {
  getActiveStories: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const result = await selectActiveStories(authUserId);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Stories retrieved successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  createStory: async (req, res) => {
    let uploadedPublicId = "";
    try {
      const user_id = await resolveAuthUserId(req);
      if (!user_id) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }

      if (!req.file) {
        return commonHelper.failed(res, {
          code: 400,
          message: "Story image is required",
        });
      }

      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "Fungram/Stories",
      });
      uploadedPublicId = uploadResult.public_id;

      const story_id = uuidv4();
      const { story_caption } = req.body;
      const result = await insertStory({
        story_id,
        user_id,
        story_image: uploadResult.secure_url,
        public_id: uploadedPublicId,
        story_caption,
      });

      return commonHelper.response(
        res,
        result.rows[0],
        201,
        "Story created successfully",
      );
    } catch (error) {
      if (uploadedPublicId) {
        await destroyCloudinaryAssets([uploadedPublicId]).catch(() => {});
      }
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  deleteStory: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }

      const story_id = String(req.params.id);
      const { rows, rowCount } = await selectStoryById(story_id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Story not found",
        });
      }

      if (rows[0].user_id !== authUserId) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not allowed to delete this story",
        });
      }

      if (rows[0].public_id) {
        await destroyCloudinaryAssets([rows[0].public_id]).catch(() => {});
      }

      const result = await deleteStory(story_id);
      return commonHelper.response(
        res,
        result.rows[0],
        200,
        "Story deleted successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },
};

module.exports = storyController;
