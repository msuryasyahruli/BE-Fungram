const Pool = require("../config/db");

const ALLOWED_SORT_BY = new Set([
  "created_at",
  "updated_at",
  "post_id",
  "user_id",
  "post_captions",
]);
const ALLOWED_SORT_DIR = new Set(["ASC", "DESC"]);

const selectAllPosts = (limit, offset, sortby, sort) => {
  const safeSortBy = ALLOWED_SORT_BY.has(sortby) ? sortby : "created_at";
  const safeSort = ALLOWED_SORT_DIR.has(String(sort).toUpperCase())
    ? String(sort).toUpperCase()
    : "DESC";
  return Pool.query(
    `SELECT users.user_nickname, users.user_photo, users.verify, users.is_verified_badge, posts.*,
      COALESCE(
        ARRAY_AGG(contentimg.img_url ORDER BY contentimg.created_at)
        FILTER (WHERE contentimg.img_url IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS post_images
     FROM users
     INNER JOIN posts ON posts.user_id = users.user_id
     LEFT JOIN contentimg ON contentimg.post_id = posts.post_id
     GROUP BY users.user_id, posts.post_id
     ORDER BY posts.${safeSortBy} ${safeSort}
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
};

const selectPost = (post_id) => {
  return Pool.query(
    `SELECT users.user_nickname, users.user_photo, users.is_verified_badge, posts.*,
      COALESCE(
        ARRAY_AGG(contentimg.img_url ORDER BY contentimg.created_at)
        FILTER (WHERE contentimg.img_url IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS post_images
     FROM users
     INNER JOIN posts ON posts.user_id = users.user_id
     LEFT JOIN contentimg ON contentimg.post_id = posts.post_id
     WHERE posts.post_id = $1
     GROUP BY users.user_id, posts.post_id`,
    [post_id]
  );
};

const selectByUser = (user_id) => {
  return Pool.query(
    `SELECT posts.*,
      COALESCE(
        ARRAY_AGG(contentimg.img_url ORDER BY contentimg.created_at)
        FILTER (WHERE contentimg.img_url IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS post_images
     FROM posts
     LEFT JOIN contentimg ON contentimg.post_id = posts.post_id
     WHERE posts.user_id = $1
     GROUP BY posts.post_id
     ORDER BY posts.created_at DESC`,
    [user_id]
  );
};

const insertPost = (data) => {
  const { post_id, user_id, post_image, post_captions } = data;
  return Pool.query(
    "INSERT INTO posts(post_id, post_image, post_captions, user_id) VALUES($1, $2, $3, $4) RETURNING *",
    [post_id, post_image, post_captions, user_id]
  );
};

const insertPostImages = (post_id, images) => {
  if (!images || images.length === 0) {
    return Promise.resolve({ rows: [] });
  }
  const values = [];
  const placeholders = images.map((img, i) => {
    const base = i * 4;
    values.push(img.img_id, post_id, img.img_url, img.public_id);
    return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
  });
  return Pool.query(
    `INSERT INTO contentimg(img_id, post_id, img_url, public_id) VALUES ${placeholders.join(", ")} RETURNING *`,
    values
  );
};

const selectPostImages = (post_id) => {
  return Pool.query(
    "SELECT img_id, img_url, public_id FROM contentimg WHERE post_id = $1",
    [post_id]
  );
};

const updatePost = (data) => {
  const { post_id, post_captions } = data;
  return Pool.query(
    "UPDATE posts SET post_captions = $1, updated_at = CURRENT_TIMESTAMP WHERE post_id = $2 RETURNING *",
    [post_captions, post_id]
  );
};

const deletePost = (post_id) => {
  return Pool.query("DELETE FROM posts WHERE post_id = $1", [post_id]);
};

const countData = () => {
  return Pool.query("SELECT COUNT(*) FROM posts");
};

const findId = (post_id) => {
  return Pool.query("SELECT post_id FROM posts WHERE post_id = $1", [post_id]);
};

module.exports = {
  selectAllPosts,
  selectPost,
  selectByUser,
  insertPost,
  insertPostImages,
  selectPostImages,
  updatePost,
  deletePost,
  countData,
  findId,
};
