const { v4: uuidv4 } = require("uuid");
const Pool = require("../config/db");

const createNotification = ({ recipient_id, actor_id, kind, target_id = null }) => {
  if (!recipient_id || !actor_id || recipient_id === actor_id) {
    return Promise.resolve({ rows: [] });
  }
  const id = uuidv4();
  return Pool.query(
    `INSERT INTO notifications(id, recipient_id, actor_id, kind, target_id)
     VALUES($1, $2, $3, $4, $5)
     RETURNING id, recipient_id, actor_id, kind, target_id, read_at, created_at`,
    [id, recipient_id, actor_id, kind, target_id],
  );
};

const selectNotifications = (recipient_id, limit = 20, offset = 0) => {
  return Pool.query(
    `SELECT n.id, n.recipient_id, n.actor_id, n.kind, n.target_id, n.read_at, n.created_at,
            u.username AS actor_username, u.display_name AS actor_display_name,
            u.avatar_url AS actor_avatar_url, u.is_verified_badge AS actor_verified
     FROM notifications n
     INNER JOIN users u ON u.id = n.actor_id
     WHERE n.recipient_id = $1
     ORDER BY n.created_at DESC
     LIMIT $2 OFFSET $3`,
    [recipient_id, limit, offset],
  );
};

const countNotifications = (recipient_id) => {
  return Pool.query(
    "SELECT COUNT(*)::INT AS count FROM notifications WHERE recipient_id = $1",
    [recipient_id],
  );
};

const markNotificationsRead = (recipient_id, ids = null) => {
  if (Array.isArray(ids) && ids.length > 0) {
    return Pool.query(
      `UPDATE notifications
       SET read_at = NOW()
       WHERE recipient_id = $1 AND id = ANY($2::VARCHAR[]) AND read_at IS NULL`,
      [recipient_id, ids],
    );
  }
  return Pool.query(
    `UPDATE notifications
     SET read_at = NOW()
     WHERE recipient_id = $1 AND read_at IS NULL`,
    [recipient_id],
  );
};

module.exports = {
  createNotification,
  selectNotifications,
  countNotifications,
  markNotificationsRead,
};
