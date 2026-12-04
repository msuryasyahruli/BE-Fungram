const Pool = require("../config/db");

const USER_PUBLIC_COLUMNS = `
  users.id AS user_id,
  users.email AS user_email,
  users.display_name AS user_fullname,
  users.username AS user_nickname,
  users.avatar_url AS user_photo,
  users.bio AS user_bio,
  users.verify,
  users.is_verified_badge,
  users.created_at,
  users.updated_at
`;

const selectAllUser = (viewerUserId = null) => {
  return Pool.query(
    `SELECT users.id AS user_id, users.display_name AS user_fullname, users.username AS user_nickname,
            users.avatar_url AS user_photo, users.verify, users.is_verified_badge,
            CASE
              WHEN $1::VARCHAR IS NULL THEN FALSE
              ELSE EXISTS(
                SELECT 1 FROM follows
                WHERE follows.follower_id = $1 AND follows.following_id = users.id
              )
            END AS is_following
     FROM users
     WHERE users.verify = TRUE`,
    [viewerUserId],
  );
};

const selectUser = (user_nickname, viewerUserId = null) => {
  return Pool.query(
    `SELECT users.id AS user_id, users.display_name AS user_fullname, users.username AS user_nickname,
            users.avatar_url AS user_photo, users.bio AS user_bio, users.is_verified_badge,
            (SELECT COUNT(*)::INT FROM follows WHERE follows.following_id = users.id) AS followers_count,
            (SELECT COUNT(*)::INT FROM follows WHERE follows.follower_id = users.id) AS following_count,
            CASE
              WHEN $2::VARCHAR IS NULL THEN FALSE
              ELSE EXISTS(
                SELECT 1 FROM follows
                WHERE follows.follower_id = $2 AND follows.following_id = users.id
              )
            END AS is_following
     FROM users
     WHERE users.username = $1 AND users.verify = TRUE`,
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
  let newlyFollowed = false;
  if (existing.rowCount > 0) {
    await Pool.query(
      "DELETE FROM follows WHERE follower_id = $1 AND following_id = $2",
      [follower_id, following_id],
    );
    following = false;
  } else {
    const inserted = await Pool.query(
      "INSERT INTO follows(follower_id, following_id) VALUES($1, $2) ON CONFLICT DO NOTHING",
      [follower_id, following_id],
    );
    following = true;
    newlyFollowed = inserted.rowCount > 0;
  }
  const {
    rows: [counts],
  } = await selectFollowCounts(following_id);
  return {
    following,
    newlyFollowed,
    followers_count: counts?.followers_count ?? 0,
  };
};

const selectFollowers = (user_id) => {
  return Pool.query(
    `SELECT users.id AS user_id, users.username AS user_nickname, users.display_name AS user_fullname,
            users.avatar_url AS user_photo, users.is_verified_badge
     FROM follows
     INNER JOIN users ON users.id = follows.follower_id
     WHERE follows.following_id = $1
     ORDER BY follows.created_at DESC`,
    [user_id],
  );
};

const selectFollowing = (user_id) => {
  return Pool.query(
    `SELECT users.id AS user_id, users.username AS user_nickname, users.display_name AS user_fullname,
            users.avatar_url AS user_photo, users.is_verified_badge
     FROM follows
     INNER JOIN users ON users.id = follows.following_id
     WHERE follows.follower_id = $1
     ORDER BY follows.created_at DESC`,
    [user_id],
  );
};

const createUser = (data) => {
  const { user_id, user_email, passwordHash, user_fullname, user_nickname } =
    data;
  return Pool.query(
    "INSERT INTO users(id, email, password_hash, display_name, username) VALUES($1, $2, $3, $4, $5)",
    [user_id, user_email, passwordHash, user_fullname, user_nickname],
  );
};

const USER_UPDATE_COLUMN_MAP = {
  user_email: "email",
  user_fullname: "display_name",
  user_nickname: "username",
  user_bio: "bio",
  user_photo: "avatar_url",
};

const updateUser = (data) => {
  const { user_id } = data;
  const setClauses = [];
  const values = [];

  for (const [inputField, columnName] of Object.entries(
    USER_UPDATE_COLUMN_MAP,
  )) {
    if (
      data[inputField] !== undefined &&
      (inputField === "user_bio" ||
        inputField === "user_photo" ||
        data[inputField] !== null)
    ) {
      values.push(data[inputField]);
      setClauses.push(`${columnName} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return Promise.resolve({ rows: [], rowCount: 0 });
  }

  setClauses.push("updated_at = CURRENT_TIMESTAMP");
  values.push(user_id);
  return Pool.query(
    `UPDATE users SET ${setClauses.join(", ")} WHERE id = $${values.length} RETURNING ${USER_PUBLIC_COLUMNS}`,
    values,
  );
};

const findEmail = (user_email) => {
  return Pool.query(
    `SELECT ${USER_PUBLIC_COLUMNS}, users.password_hash AS user_password
     FROM users WHERE LOWER(users.email) = LOWER($1)`,
    [user_email],
  );
};

const findNick = (user_nickname) => {
  return Pool.query(
    `SELECT ${USER_PUBLIC_COLUMNS}, users.password_hash AS user_password
     FROM users WHERE users.username = $1`,
    [user_nickname],
  );
};

const findId = (user_id) => {
  return Pool.query(
    "SELECT id AS user_id, avatar_url AS user_photo FROM users WHERE id = $1",
    [user_id],
  );
};

const searchUsers = (query = "", limit = 20) => {
  const trimmed = String(query).trim();
  if (!trimmed) {
    return Promise.resolve({ rows: [] });
  }
  const escaped = trimmed.replace(/[\\%_]/g, "\\$&");
  const pattern = `%${escaped}%`;
  return Pool.query(
    `SELECT id AS user_id, username AS user_nickname, display_name AS user_fullname,
            bio AS user_bio, avatar_url AS user_photo, is_verified_badge, created_at
     FROM users
     WHERE (username ILIKE $1 ESCAPE '\\' OR display_name ILIKE $1 ESCAPE '\\')
       AND verify = TRUE
     ORDER BY created_at DESC
     LIMIT $2`,
    [pattern, limit],
  );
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
  searchUsers,
};
