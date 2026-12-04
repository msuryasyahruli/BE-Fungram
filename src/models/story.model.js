const Pool = require("../config/db");

const selectActiveStories = (viewerUserId) => {
  return Pool.query(
    `SELECT stories.story_id, stories.user_id, stories.story_image, stories.story_caption,
            stories.created_at, stories.expires_at,
            users.username AS user_nickname, users.avatar_url AS user_photo, users.is_verified_badge
     FROM stories
     INNER JOIN users ON users.id = stories.user_id
     WHERE stories.expires_at > CURRENT_TIMESTAMP
       AND (
         stories.user_id = $1
         OR EXISTS (
           SELECT 1 FROM follows
           WHERE follows.follower_id = $1
             AND follows.following_id = stories.user_id
         )
       )
     ORDER BY stories.created_at ASC`,
    [viewerUserId],
  );
};

const selectStoryById = (story_id) => {
  return Pool.query(
    `SELECT story_id, user_id, story_image, public_id, story_caption, created_at, expires_at
     FROM stories
     WHERE story_id = $1`,
    [story_id],
  );
};

const insertStory = ({
  story_id,
  user_id,
  story_image,
  public_id,
  story_caption,
}) => {
  return Pool.query(
    `INSERT INTO stories(story_id, user_id, story_image, public_id, story_caption)
     VALUES($1, $2, $3, $4, $5)
     RETURNING story_id, user_id, story_image, story_caption, created_at, expires_at`,
    [story_id, user_id, story_image, public_id, story_caption || null],
  );
};

const deleteStory = (story_id) => {
  return Pool.query(
    "DELETE FROM stories WHERE story_id = $1 RETURNING story_id",
    [story_id],
  );
};

module.exports = {
  selectActiveStories,
  selectStoryById,
  insertStory,
  deleteStory,
};
