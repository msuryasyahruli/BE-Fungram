const express = require("express");
const router = express.Router();
const postsController = require("../controllers/post.controller");
const { protect, optionalProtect } = require("../middlewares/auth.middleware");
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
    optionalProtect,
    validate(getAllPostsQuerySchema, "query"),
    postsController.getAllPosts,
  )
  .get("/saved/me", protect, postsController.getSavedPosts)
  .get("/user/:id", postsController.getDetailByUser)
  .get("/:id", optionalProtect, postsController.getDetailPost)
  .post(
    "/",
    protect,
    upload,
    validate(createPostSchema),
    postsController.createPost,
  )
  .post("/:id/like", protect, postsController.toggleLike)
  .post("/:id/save", protect, postsController.toggleSave)
  .put("/:id", protect, validate(updatePostSchema), postsController.updatePost)
  .delete("/:id", protect, postsController.deletePost);

module.exports = router;
