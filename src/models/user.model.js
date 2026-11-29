const Pool = require("../config/db");

const selectAllUser = () => {
  return Pool.query(
    "SELECT user_fullname, user_nickname, user_photo, verify, is_verified_badge FROM users WHERE verify = TRUE",
  );
};

const selectUser = (user_nickname) => {
  return Pool.query(
    "SELECT user_id, user_fullname, user_photo, user_bio, is_verified_badge FROM users WHERE user_nickname = $1 AND verify = TRUE",
    [user_nickname],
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
};
