const Pool = require("../config/db");

const selectAllUser = (viewerUserId = null) => {
  return Pool.query(
    `SELECT users.user_id, users.user_fullname, users.user_nickname, users.user_photo,
            users.verify, users.is_verified_badge,
            CASE
              WHEN $1::VARCHAR IS NULL THEN FALSE
              ELSE EXISTS(
                SELECT 1 FROM follows
                WHERE follows.follower_id = $1 AND follows.following_id = users.user_id
              )
            END AS is_following
     FROM users
     WHERE users.verify = TRUE`,
    [viewerUserId],
  );
};

const selectUser = (user_nickname, viewerUserId = null) => {
  return Pool.query(
    `SELECT users.user_id, users.user_fullname, users.user_nickname, users.user_photo,
            users.user_bio, users.is_verified_badge,
            (SELECT COUNT(*)::INT FROM follows WHERE follows.following_id = users.user_id) AS followers_count,
            (SELECT COUNT(*)::INT FROM follows WHERE follows.follower_id = users.user_id) AS following_count,
            CASE
              WHEN $2::VARCHAR IS NULL THEN FALSE
              ELSE EXISTS(
                SELECT 1 FROM follows
                WHERE follows.follower_id = $2 AND follows.following_id = users.user_id
              )
            END AS is_following
     FROM users
     WHERE users.user_nickname = $1 AND users.verify = TRUE`,
    [user_nickname, viewerUserId],
  );
};

const selectFollowCounts = (user_id) => {
  return Pool.query(
    `SELECT
      (SELECT COUNT(*)::INT FROM follows WHERE following_id = $1) AS followers_count,
      (SELECT COUNT(*)::INT FROM follows WHERE follower_id = $1) AS following_count`,
    [user_id],
  );
};

const toggleFollow = async (follower_id, following_id) => {
  const existing = await Pool.query(
    "SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2",
    [follower_id, following_id],
  );
  let following = false;
  if (existing.rowCount > 0) {
    await Pool.query(
      "DELETE FROM follows WHERE follower_id = $1 AND following_id = $2",
      [follower_id, following_id],
    );
    following = false;
  } else {
    await Pool.query(
      "INSERT INTO follows(follower_id, following_id) VALUES($1, $2) ON CONFLICT DO NOTHING",
      [follower_id, following_id],
    );
    following = true;
  }
  const {
    rows: [counts],
  } = await selectFollowCounts(following_id);
  return {
    following,
    followers_count: counts?.followers_count ?? 0,
  };
};

const selectFollowers = (user_id) => {
  return Pool.query(
    `SELECT users.user_id, users.user_nickname, users.user_fullname, users.user_photo, users.is_verified_badge
     FROM follows
     INNER JOIN users ON users.user_id = follows.follower_id
     WHERE follows.following_id = $1
     ORDER BY follows.created_at DESC`,
    [user_id],
  );
};

const selectFollowing = (user_id) => {
  return Pool.query(
    `SELECT users.user_id, users.user_nickname, users.user_fullname, users.user_photo, users.is_verified_badge
     FROM follows
     INNER JOIN users ON users.user_id = follows.following_id
     WHERE follows.follower_id = $1
     ORDER BY follows.created_at DESC`,
    [user_id],
  );
};

const createUser = (data) => {
  const { user_id, user_email, passwordHash, user_fullname, user_nickname } =
    data;
  return Pool.query(
    "INSERT INTO users(user_id, user_email, user_password, user_fullname, user_nickname) VALUES($1, $2, $3, $4, $5)",
    [user_id, user_email, passwordHash, user_fullname, user_nickname],
  );
};

const UPDATABLE_USER_FIELDS = [
  "user_email",
  "user_fullname",
  "user_nickname",
  "user_bio",
  "user_photo",
];

const updateUser = (data) => {
  const { user_id } = data;
  const setClauses = [];
  const values = [];

  for (const field of UPDATABLE_USER_FIELDS) {
    if (
      data[field] !== undefined &&
      (field === "user_bio" || field === "user_photo" || data[field] !== null)
    ) {
      values.push(data[field]);
      setClauses.push(`${field} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return Promise.resolve({ rows: [], rowCount: 0 });
  }

  setClauses.push("updated_at = CURRENT_TIMESTAMP");
  values.push(user_id);
  return Pool.query(
    `UPDATE users SET ${setClauses.join(", ")} WHERE user_id = $${values.length} RETURNING user_id, user_email, user_fullname, user_nickname, user_photo, user_bio, verify, is_verified_badge, created_at, updated_at`,
    values,
  );
};

const findEmail = (user_email) => {
  return Pool.query("SELECT * FROM users WHERE user_email = $1", [user_email]);
};

const findNick = (user_nickname) => {
  return Pool.query("SELECT * FROM users WHERE user_nickname = $1", [
    user_nickname,
  ]);
};

const findId = (user_id) => {
  return Pool.query("SELECT user_id, user_photo FROM users WHERE user_id = $1", [
    user_id,
  ]);
};

module.exports = {
  createUser,
  updateUser,
  findEmail,
  findNick,
  findId,
  selectAllUser,
  selectUser,
  selectFollowCounts,
  toggleFollow,
  selectFollowers,
  selectFollowing,
};
