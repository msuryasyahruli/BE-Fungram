const express = require("express");
const router = express.Router();
const storyController = require("../controllers/story.controller");
const { protect } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");
const validate = require("../middlewares/validate.middleware");
const { createStorySchema } = require("../validations/story.validation");

router
  .get("/", protect, storyController.getActiveStories)
  .post(
    "/",
    protect,
    upload.single("story_image"),
    validate(createStorySchema),
    storyController.createStory,
  )
  .delete("/:id", protect, storyController.deleteStory);

module.exports = router;
