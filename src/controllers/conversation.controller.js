const {
  isParticipant,
  getConversationById,
  findOrCreateConversation,
  selectConversations,
  selectMessages,
  insertMessage,
  markConversationRead,
} = require("../models/conversation.model");
const { createNotification } = require("../models/notification.model");
const { findId: findUserById } = require("../models/user.model");
const { resolveAuthUserId } = require("../helpers/authUser.helper");
const commonHelper = require("../helpers/common.helper");

const conversationController = {
  listConversations: async (req, res) => {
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

      const items = await selectConversations(authUserId, limit, offset);
      return commonHelper.response(
        res,
        items,
        200,
        "Conversations retrieved successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  createConversation: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const participantId = String(req.body.participant_id);
      if (participantId === authUserId) {
        return commonHelper.failed(res, {
          code: 400,
          message: "Cannot create a conversation with yourself",
        });
      }
      const { rowCount } = await findUserById(participantId);
      if (!rowCount) {
        return commonHelper.failed(res, {
          code: 404,
          message: "Participant user not found",
        });
      }

      const { conversation, created } = await findOrCreateConversation(
        authUserId,
        participantId,
      );
      return commonHelper.response(
        res,
        conversation,
        created ? 201 : 200,
        created ? "Conversation created" : "Conversation retrieved",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  listMessages: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const conversationId = String(req.params.id);
      const allowed = await isParticipant(conversationId, authUserId);
      if (!allowed) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not a participant of this conversation",
        });
      }

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 30));
      const offset = (page - 1) * limit;

      const result = await selectMessages(conversationId, limit, offset);
      return commonHelper.response(
        res,
        result.rows,
        200,
        "Messages retrieved successfully",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },

  sendMessage: async (req, res) => {
    try {
      const authUserId = await resolveAuthUserId(req);
      if (!authUserId) {
        return commonHelper.failed(res, {
          code: 401,
          message: "Unauthorized user",
        });
      }
      const conversationId = String(req.params.id);
      const allowed = await isParticipant(conversationId, authUserId);
      if (!allowed) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not a participant of this conversation",
        });
      }

      const cleanBody = req.body.body?.trim() || null;
      const cleanMedia = req.body.media_url?.trim() || null;
      if (!cleanBody && !cleanMedia) {
        return commonHelper.failed(res, {
          code: 400,
          message: "Message body or media_url is required",
        });
      }

      const message = await insertMessage({
        conversationId,
        senderId: authUserId,
        body: cleanBody,
        mediaUrl: cleanMedia,
      });

      const targetConv = await getConversationById(conversationId);
      if (targetConv?.participants) {
        await Promise.all(
          targetConv.participants
            .filter((p) => p.user_id !== authUserId)
            .map((p) =>
              createNotification({
                recipient_id: p.user_id,
                actor_id: authUserId,
                kind: "dm",
                target_id: conversationId,
              }).catch(() => {}),
            ),
        );
      }

      return commonHelper.response(
        res,
        message,
        201,
        "Message sent successfully",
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
      const conversationId = String(req.params.id);
      const allowed = await isParticipant(conversationId, authUserId);
      if (!allowed) {
        return commonHelper.failed(res, {
          code: 403,
          message: "You are not a participant of this conversation",
        });
      }

      await markConversationRead(conversationId, authUserId);
      return commonHelper.response(
        res,
        null,
        200,
        "Conversation marked as read",
      );
    } catch (error) {
      return commonHelper.failed(res, {
        code: 500,
        message: error.message || "Internal server error",
      });
    }
  },
};

module.exports = conversationController;
