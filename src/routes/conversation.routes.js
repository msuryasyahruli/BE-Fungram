const express = require("express");
const router = express.Router();
const conversationController = require("../controllers/conversation.controller");
const { protect } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  listConversationQuerySchema,
  createConversationSchema,
  sendMessageSchema,
} = require("../validations/conversation.validation");

router
  .get(
    "/",
    protect,
    validate(listConversationQuerySchema, "query"),
    conversationController.listConversations,
  )
  .post(
    "/",
    protect,
    validate(createConversationSchema),
    conversationController.createConversation,
  )
  .get(
    "/:id/messages",
    protect,
    validate(listConversationQuerySchema, "query"),
    conversationController.listMessages,
  )
  .post(
    "/:id/messages",
    protect,
    validate(sendMessageSchema),
    conversationController.sendMessage,
  )
  .patch("/:id/read", protect, conversationController.markRead);

module.exports = router;
