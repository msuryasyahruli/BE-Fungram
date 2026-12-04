const {
  selectNotifications,
  countNotifications,
  markNotificationsRead,
} = require("../models/notification.model");
const { resolveAuthUserId } = require("../helpers/authUser.helper");
const commonHelper = require("../helpers/common.helper");

const notificationController = {
  list: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
      const offset = (page - 1) * limit;

      const result = await selectNotifications(authUserId, limit, offset);
      const {
        rows: [count],
      } = await countNotifications(authUserId);
      const totalData = count?.count ?? 0;

      return commonHelper.response(
        res,
        result.rows,
        200,
        "Notifications retrieved successfully",
        {
          currentPage: page,
          limit,
          totalData,
          totalPage: Math.ceil(totalData / limit),
        },
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  markRead: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const { ids } = req.body || {};
      await markNotificationsRead(authUserId, ids);
      return commonHelper.response(
        res,
        null,
        200,
        "Notifications marked as read",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },
};

module.exports = notificationController;
