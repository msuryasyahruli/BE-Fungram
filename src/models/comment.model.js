const Pool = require("../config/db");

const selectByPost = (post_id) => {
  return Pool.query(
    "SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at DESC",
    [post_id]
  );
};

const insertComment = (data) => {
  const { comment_id, comment_text, post_id, user_nickname } = data;
  return Pool.query(
    "INSERT INTO comments(comment_id, comment_text, post_id, user_nickname) VALUES($1, $2, $3, $4) RETURNING *",
    [comment_id, comment_text, post_id, user_nickname]
  );
};

const deleteComment = (comment_id) => {
  return Pool.query(
    "DELETE FROM comments WHERE comment_id = $1 RETURNING *",
    [comment_id]
  );
};

const findPostId = (post_id) => {
  return Pool.query("SELECT post_id FROM comments WHERE post_id = $1", [
    post_id,
  ]);
};

const findId = (comment_id) => {
  return Pool.query("SELECT * FROM comments WHERE comment_id = $1", [
    comment_id,
  ]);
};

module.exports = {
  selectByPost,
  insertComment,
  deleteComment,
  findPostId,
  findId,
};
