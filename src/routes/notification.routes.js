const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notification.controller");
const { protect } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  markNotificationsReadSchema,
} = require("../validations/notification.validation");

router
  .get("/", protect, notificationController.list)
  .patch(
    "/read",
    protect,
    validate(markNotificationsReadSchema),
    notificationController.markRead,
  );

module.exports = router;
