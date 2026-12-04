const Pool = require("../config/db");

const SORT_BY_COLUMN_MAP = {
  created_at: "posts.created_at",
  updated_at: "posts.updated_at",
  post_id: "posts.id",
  id: "posts.id",
  user_id: "posts.user_id",
  post_captions: "posts.caption",
  caption: "posts.caption",
};
const ALLOWED_SORT_DIR = new Set(["ASC", "DESC"]);

const selectAllPosts = (limit, offset, sortby, sort, viewerUserId = null) => {
  const safeSortBy = SORT_BY_COLUMN_MAP[sortby] || "posts.created_at";
  const safeSort = ALLOWED_SORT_DIR.has(String(sort).toUpperCase())
    ? String(sort).toUpperCase()
    : "DESC";
  return Pool.query(
    `SELECT users.username AS user_nickname, users.avatar_url AS user_photo,
      users.verify, users.is_verified_badge,
      posts.id AS post_id, posts.user_id, posts.post_image, posts.caption AS post_captions,
      posts.created_at, posts.updated_at,
      COALESCE(
        ARRAY_AGG(post_media.media_url ORDER BY post_media.position ASC, post_media.created_at ASC)
        FILTER (WHERE post_media.media_url IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS post_images,
      (SELECT COUNT(*)::INT FROM likes WHERE likes.post_id = posts.id) AS likes_count,
      CASE
        WHEN $3::VARCHAR IS NULL THEN FALSE
        ELSE EXISTS(
          SELECT 1 FROM likes
          WHERE likes.post_id = posts.id AND likes.user_id = $3
        )
      END AS is_liked,
      CASE
        WHEN $3::VARCHAR IS NULL THEN FALSE
        ELSE EXISTS(
          SELECT 1 FROM saved_posts
          WHERE saved_posts.post_id = posts.id AND saved_posts.user_id = $3
        )
      END AS is_saved
     FROM users
     INNER JOIN posts ON posts.user_id = users.id
     LEFT JOIN post_media ON post_media.post_id = posts.id
     WHERE posts.deleted_at IS NULL
     GROUP BY users.id, posts.id
     ORDER BY ${safeSortBy} ${safeSort}
     LIMIT $1 OFFSET $2`,
    [limit, offset, viewerUserId],
  );
};

const selectPost = (post_id, viewerUserId = null) => {
  return Pool.query(
    `SELECT users.username AS user_nickname, users.avatar_url AS user_photo,
      users.is_verified_badge,
      posts.id AS post_id, posts.user_id, posts.post_image, posts.caption AS post_captions,
      posts.created_at, posts.updated_at,
      COALESCE(
        ARRAY_AGG(post_media.media_url ORDER BY post_media.position ASC, post_media.created_at ASC)
        FILTER (WHERE post_media.media_url IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS post_images,
      (SELECT COUNT(*)::INT FROM likes WHERE likes.post_id = posts.id) AS likes_count,
      CASE
        WHEN $2::VARCHAR IS NULL THEN FALSE
        ELSE EXISTS(
          SELECT 1 FROM likes
          WHERE likes.post_id = posts.id AND likes.user_id = $2
        )
      END AS is_liked,
      CASE
        WHEN $2::VARCHAR IS NULL THEN FALSE
        ELSE EXISTS(
          SELECT 1 FROM saved_posts
          WHERE saved_posts.post_id = posts.id AND saved_posts.user_id = $2
        )
      END AS is_saved
     FROM users
     INNER JOIN posts ON posts.user_id = users.id
     LEFT JOIN post_media ON post_media.post_id = posts.id
     WHERE posts.id = $1 AND posts.deleted_at IS NULL
     GROUP BY users.id, posts.id`,
    [post_id, viewerUserId],
  );
};

const selectByUser = (user_id) => {
  return Pool.query(
    `SELECT posts.id AS post_id, posts.user_id, posts.post_image, posts.caption AS post_captions,
      posts.created_at, posts.updated_at,
      COALESCE(
        ARRAY_AGG(post_media.media_url ORDER BY post_media.position ASC, post_media.created_at ASC)
        FILTER (WHERE post_media.media_url IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS post_images
     FROM posts
     LEFT JOIN post_media ON post_media.post_id = posts.id
     WHERE posts.user_id = $1 AND posts.deleted_at IS NULL
     GROUP BY posts.id
     ORDER BY posts.created_at DESC`,
    [user_id],
  );
};

const selectSavedByUser = (user_id) => {
  return Pool.query(
    `SELECT posts.id AS post_id, posts.user_id, posts.post_image, posts.caption AS post_captions,
      posts.created_at, posts.updated_at,
      users.username AS user_nickname, users.avatar_url AS user_photo, users.is_verified_badge,
      COALESCE(
        ARRAY_AGG(post_media.media_url ORDER BY post_media.position ASC, post_media.created_at ASC)
        FILTER (WHERE post_media.media_url IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS post_images,
      (SELECT COUNT(*)::INT FROM likes WHERE likes.post_id = posts.id) AS likes_count,
      TRUE AS is_saved
     FROM saved_posts
     INNER JOIN posts ON posts.id = saved_posts.post_id
     INNER JOIN users ON users.id = posts.user_id
     LEFT JOIN post_media ON post_media.post_id = posts.id
     WHERE saved_posts.user_id = $1 AND posts.deleted_at IS NULL
     GROUP BY posts.id, users.id, saved_posts.created_at
     ORDER BY saved_posts.created_at DESC`,
    [user_id],
  );
};

const togglePostLike = async (post_id, user_id) => {
  const existing = await Pool.query(
    "SELECT 1 FROM likes WHERE post_id = $1 AND user_id = $2",
    [post_id, user_id],
  );
  let liked = false;
  let newlyLiked = false;
  if (existing.rowCount > 0) {
    await Pool.query(
      "DELETE FROM likes WHERE post_id = $1 AND user_id = $2",
      [post_id, user_id],
    );
    liked = false;
  } else {
    const inserted = await Pool.query(
      "INSERT INTO likes(post_id, user_id) VALUES($1, $2) ON CONFLICT DO NOTHING",
      [post_id, user_id],
    );
    liked = true;
    newlyLiked = inserted.rowCount > 0;
  }
  const {
    rows: [countRow],
  } = await Pool.query(
    "SELECT COUNT(*)::INT AS likes_count FROM likes WHERE post_id = $1",
    [post_id],
  );
  return { liked, newlyLiked, likes_count: countRow?.likes_count ?? 0 };
};

const toggleSavedPost = async (post_id, user_id) => {
  const existing = await Pool.query(
    "SELECT 1 FROM saved_posts WHERE post_id = $1 AND user_id = $2",
    [post_id, user_id],
  );
  if (existing.rowCount > 0) {
    await Pool.query(
      "DELETE FROM saved_posts WHERE post_id = $1 AND user_id = $2",
      [post_id, user_id],
    );
    return { saved: false };
  }
  await Pool.query(
    "INSERT INTO saved_posts(post_id, user_id) VALUES($1, $2) ON CONFLICT DO NOTHING",
    [post_id, user_id],
  );
  return { saved: true };
};

const insertPost = (data) => {
  const { post_id, user_id, post_image, post_captions } = data;
  return Pool.query(
    `INSERT INTO posts(id, post_image, caption, user_id)
     VALUES($1, $2, $3, $4)
     RETURNING id AS post_id, user_id, post_image, caption AS post_captions, created_at, updated_at`,
    [post_id, post_image, post_captions || "", user_id],
  );
};

const insertPostImages = (post_id, images) => {
  if (!images || images.length === 0) {
    return Promise.resolve({ rows: [] });
  }
  const values = [];
  const placeholders = images.map((img, i) => {
    const base = i * 8;
    values.push(
      img.img_id,
      post_id,
      img.img_url,
      img.media_type || "image/jpeg",
      img.width ?? null,
      img.height ?? null,
      img.position ?? i,
      img.public_id ?? null,
    );
    return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8})`;
  });
  return Pool.query(
    `INSERT INTO post_media(id, post_id, media_url, media_type, width, height, position, public_id)
     VALUES ${placeholders.join(", ")}
     RETURNING id AS img_id, post_id, media_url AS img_url, media_type, width, height, position, public_id, created_at, updated_at`,
    values,
  );
};

const selectPostImages = (post_id) => {
  return Pool.query(
    `SELECT id AS img_id, media_url AS img_url, media_type, width, height, position, public_id
     FROM post_media WHERE post_id = $1 ORDER BY position ASC, created_at ASC`,
    [post_id],
  );
};

const updatePost = (data) => {
  const { post_id, post_captions } = data;
  return Pool.query(
    `UPDATE posts SET caption = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2 AND deleted_at IS NULL
     RETURNING id AS post_id, user_id, post_image, caption AS post_captions, created_at, updated_at`,
    [post_captions, post_id],
  );
};

const deletePost = (post_id) => {
  return Pool.query(
    "DELETE FROM posts WHERE id = $1 RETURNING id AS post_id",
    [post_id],
  );
};

const countData = () => {
  return Pool.query("SELECT COUNT(*) FROM posts WHERE deleted_at IS NULL");
};

const findId = (post_id) => {
  return Pool.query(
    "SELECT id AS post_id, user_id FROM posts WHERE id = $1 AND deleted_at IS NULL",
    [post_id],
  );
};

module.exports = {
  selectAllPosts,
  selectPost,
  selectByUser,
  selectSavedByUser,
  togglePostLike,
  toggleSavedPost,
  insertPost,
  insertPostImages,
  selectPostImages,
  updatePost,
  deletePost,
  countData,
  findId,
};
