const express = require("express");
const router = express.Router();
const authRouter = require("./auth.routes");
const usersRouter = require("./user.routes");
const postsRouter = require("./post.routes");
const commentsRouter = require("./comment.routes");
const storyRouter = require("./story.routes");

router.use("/auth", authRouter);
router.use("/user", usersRouter);
router.use("/post", postsRouter);
router.use("/comment", commentsRouter);
router.use("/story", storyRouter);

module.exports = router;
