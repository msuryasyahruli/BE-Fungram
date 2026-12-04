const Pool = require("../config/db");

const selectByPost = (post_id) => {
  return Pool.query(
    `SELECT comments.id AS comment_id, comments.body AS comment_text, comments.post_id,
            comments.user_id,
            COALESCE(users.username, comments.user_nickname) AS user_nickname,
            users.avatar_url AS user_photo,
            users.is_verified_badge,
            comments.created_at, comments.updated_at
     FROM comments
     LEFT JOIN users ON users.id = comments.user_id
     WHERE comments.post_id = $1 AND comments.deleted_at IS NULL
     ORDER BY comments.created_at DESC`,
    [post_id],
  );
};

const insertComment = (data) => {
  const { comment_id, comment_text, post_id, user_id, user_nickname } = data;
  return Pool.query(
    `INSERT INTO comments(id, body, post_id, user_id, user_nickname)
     VALUES($1, $2, $3, $4, $5)
     RETURNING id AS comment_id, body AS comment_text, post_id, user_id, user_nickname, created_at, updated_at`,
    [comment_id, comment_text, post_id, user_id, user_nickname || null],
  );
};

const deleteComment = (comment_id) => {
  return Pool.query(
    `UPDATE comments
     SET deleted_at = NOW(), updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id AS comment_id, body AS comment_text, post_id, user_id, user_nickname, created_at, updated_at, deleted_at`,
    [comment_id],
  );
};

const findPostId = (post_id) => {
  return Pool.query(
    "SELECT post_id FROM comments WHERE post_id = $1 AND deleted_at IS NULL",
    [post_id],
  );
};

const findId = (comment_id) => {
  return Pool.query(
    `SELECT comments.id AS comment_id, comments.body AS comment_text, comments.post_id,
            comments.user_id,
            COALESCE(users.username, comments.user_nickname) AS user_nickname,
            comments.created_at, comments.updated_at
     FROM comments
     LEFT JOIN users ON users.id = comments.user_id
     WHERE comments.id = $1 AND comments.deleted_at IS NULL`,
    [comment_id],
  );
};

module.exports = {
  selectByPost,
  insertComment,
  deleteComment,
  findPostId,
  findId,
};
