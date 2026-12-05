const Pool = require("../config/db");

const USER_PUBLIC_COLUMNS = `
  users.id,
  users.email,
  users.display_name,
  users.username,
  users.avatar_url,
  users.bio,
  users.verify,
  users.is_verified_badge,
  users.created_at,
  users.updated_at
`;

const selectAllUser = (viewerUserId = null) => {
  return Pool.query(
    `SELECT users.id, users.display_name, users.username,
            users.avatar_url, users.verify, users.is_verified_badge,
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

const selectUser = (username, viewerUserId = null) => {
  return Pool.query(
    `SELECT users.id, users.display_name, users.username,
            users.avatar_url, users.bio, users.is_verified_badge,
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
    [username, viewerUserId],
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
    `SELECT users.id, users.username, users.display_name,
            users.avatar_url, users.is_verified_badge
     FROM follows
     INNER JOIN users ON users.id = follows.follower_id
     WHERE follows.following_id = $1
     ORDER BY follows.created_at DESC`,
    [user_id],
  );
};

const selectFollowing = (user_id) => {
  return Pool.query(
    `SELECT users.id, users.username, users.display_name,
            users.avatar_url, users.is_verified_badge
     FROM follows
     INNER JOIN users ON users.id = follows.following_id
     WHERE follows.follower_id = $1
     ORDER BY follows.created_at DESC`,
    [user_id],
  );
};

const createUser = (data) => {
  const { id, email, passwordHash, display_name, username } = data;
  return Pool.query(
    "INSERT INTO users(id, email, password_hash, display_name, username) VALUES($1, $2, $3, $4, $5)",
    [id, email, passwordHash, display_name, username],
  );
};

const USER_UPDATE_COLUMN_MAP = {
  email: "email",
  display_name: "display_name",
  username: "username",
  bio: "bio",
  avatar_url: "avatar_url",
};

const updateUser = (data) => {
  const { id } = data;
  const setClauses = [];
  const values = [];

  for (const [inputField, columnName] of Object.entries(
    USER_UPDATE_COLUMN_MAP,
  )) {
    if (
      data[inputField] !== undefined &&
      (inputField === "bio" ||
        inputField === "avatar_url" ||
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
  values.push(id);
  return Pool.query(
    `UPDATE users SET ${setClauses.join(", ")} WHERE id = $${values.length} RETURNING ${USER_PUBLIC_COLUMNS}`,
    values,
  );
};

const findEmail = (email) => {
  return Pool.query(
    `SELECT ${USER_PUBLIC_COLUMNS}, users.password_hash
     FROM users WHERE LOWER(users.email) = LOWER($1)`,
    [email],
  );
};

const findByUsername = (username) => {
  return Pool.query(
    `SELECT ${USER_PUBLIC_COLUMNS}, users.password_hash
     FROM users WHERE users.username = $1`,
    [username],
  );
};

const findId = (id) => {
  return Pool.query(
    "SELECT id, avatar_url FROM users WHERE id = $1",
    [id],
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
    `SELECT id, username, display_name,
            bio, avatar_url, is_verified_badge, created_at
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
  findByUsername,
  findId,
  selectAllUser,
  selectUser,
  selectFollowCounts,
  toggleFollow,
  selectFollowers,
  selectFollowing,
  searchUsers,
};
