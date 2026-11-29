const {
  selectByPost,
  insertComment,
  deleteComment,
  findId,
} = require("../models/comment.model");
const { findId: findPostById } = require("../models/post.model");
const { findEmail } = require("../models/user.model");
const { v4: uuidv4 } = require("uuid");
const commonHelper = require("../helpers/common.helper");

async function resolveAuthUser(req) {
  if (!req.payload?.user_email) return null;
  const {
    rows: [user],
  } = await findEmail(req.payload.user_email);
  return user || null;
}

const commentsController = {
  getByPost: async (req, res) => {
    try {
      const post_id = String(req.params.id);
      const result = await selectByPost(post_id);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Comments retrieved successfully"
      );
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  createComment: async (req, res) => {
    try {
      const authUser = await resolveAuthUser(req);
      if (!authUser) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }

      const { comment_text, post_id } = req.body;
      const { rowCount: postExists } = await findPostById(post_id);
      if (!postExists) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Post not found",
        });
      }

      const comment_id = `comment-${uuidv4()}`;
      const result = await insertComment({
        comment_id,
        comment_text: comment_text.trim(),
        post_id,
        user_nickname: authUser.user_nickname,
      });
      return commonHelper.response(
        res,
        result.rows[0],
        201,
        "Comment created successfully"
      );
    } catch (err) {
      return commonHelper.failed(res, {
        code: 500,
        message: err.message || "Internal server error",
      });
    }
  },

  deleteComment: async (req, res) => {
    try {
      const authUser = await resolveAuthUser(req);
      if (!authUser) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }

      const comment_id = String(req.params.id);
      const { rows, rowCount } = await findId(comment_id);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Comment not found",
        });
      }
      if (rows[0].user_nickname !== authUser.user_nickname) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not allowed to delete this comment",
        });
      }

      const result = await deleteComment(comment_id);
      return commonHelper.response(
        res,
        result.rows[0],
        200,
        "Comment deleted successfully"
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },
};

module.exports = commentsController;
