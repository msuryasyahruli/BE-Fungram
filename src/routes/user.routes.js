const express = require("express");
const router = express.Router();
const usersController = require("../controllers/user.controller");
const { protect, optionalProtect } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  getAllUsersQuerySchema,
  searchUsersQuerySchema,
  updateUserSchema,
} = require("../validations/user.validation");

router
  .get("/me", protect, usersController.profile)
  .get(
    "/search",
    validate(searchUsersQuerySchema, "query"),
    usersController.searchUsers,
  )
  .get(
    "/",
    optionalProtect,
    validate(getAllUsersQuerySchema, "query"),
    usersController.getAllUsers,
  )
  .get("/:id/followers", usersController.getFollowers)
  .get("/:id/following", usersController.getFollowing)
  .get("/:nick", optionalProtect, usersController.getDetailUser)
  .post("/:id/follow", protect, usersController.toggleFollowUser)
  .put(
    "/:id",
    protect,
    upload.single("avatar_url"),
    validate(updateUserSchema),
    usersController.updateUser,
  );

module.exports = router;
