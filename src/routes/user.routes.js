const express = require("express");
const router = express.Router();
const usersController = require("../controllers/user.controller");
const { protect } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  getAllUsersQuerySchema,
  updateUserSchema,
} = require("../validations/user.validation");

router
  .get("/me", protect, usersController.profile)
  .get(
    "/",
    validate(getAllUsersQuerySchema, "query"),
    usersController.getAllUsers,
  )
  .get("/:nick", usersController.getDetailUser)
  .put(
    "/:id",
    protect,
    upload.single("user_photo"),
    validate(updateUserSchema),
    usersController.updateUser,
  );

module.exports = router;
