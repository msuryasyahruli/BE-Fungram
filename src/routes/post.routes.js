const express = require("express");
const router = express.Router();
const postsController = require("../controllers/post.controller");
const { protect } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  getAllPostsQuerySchema,
  createPostSchema,
  updatePostSchema,
} = require("../validations/post.validation");

router
  .get(
    "/",
    validate(getAllPostsQuerySchema, "query"),
    postsController.getAllPosts
  )
  .get("/:id", postsController.getDetailPost)
  .get("/user/:id", postsController.getDetailByUser)
  .post(
    "/",
    protect,
    upload,
    validate(createPostSchema),
    postsController.createPost
  )
  .put("/:id", protect, validate(updatePostSchema), postsController.updatePost)
  .delete("/:id", protect, postsController.deletePost);

module.exports = router;
