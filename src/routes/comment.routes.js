const express = require("express");
const router = express.Router();
const commentsController = require("../controllers/comment.controller");
const { protect } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const { createCommentSchema } = require("../validations/comment.validation");

router
  .get("/:id", commentsController.getByPost)
  .post(
    "/",
    protect,
    validate(createCommentSchema),
    commentsController.createComment
  )
  .delete("/:id", protect, commentsController.deleteComment);

module.exports = router;
