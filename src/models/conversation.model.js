const { v4: uuidv4 } = require("uuid");
const Pool = require("../config/db");

const isParticipant = async (conversationId, userId) => {
  const { rowCount } = await Pool.query(
    `SELECT 1 FROM conversation_participants
     WHERE conversation_id = $1 AND user_id = $2`,
    [conversationId, userId],
  );
  return rowCount > 0;
};

const getConversationById = async (conversationId) => {
  const { rows: [conv] } = await Pool.query(
    `SELECT id, created_at, updated_at FROM conversations WHERE id = $1`,
    [conversationId],
  );
  if (!conv) return null;

  const { rows: participants } = await Pool.query(
    `SELECT cp.user_id, u.username, u.display_name, u.avatar_url, cp.last_read_at
     FROM conversation_participants cp
     INNER JOIN users u ON u.id = cp.user_id
     WHERE cp.conversation_id = $1`,
    [conversationId],
  );

  const { rows: [lastMessage] } = await Pool.query(
    `SELECT id, conversation_id, sender_id, body, media_url, created_at
     FROM messages
     WHERE conversation_id = $1 AND deleted_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [conversationId],
  );

  return {
    ...conv,
    participants,
    last_message: lastMessage || null,
  };
};

const findOrCreateConversation = async (userAId, userBId) => {
  const existing = await Pool.query(
    `SELECT cp1.conversation_id
     FROM conversation_participants cp1
     INNER JOIN conversation_participants cp2
       ON cp2.conversation_id = cp1.conversation_id
     WHERE cp1.user_id = $1 AND cp2.user_id = $2
       AND (
         SELECT COUNT(*) FROM conversation_participants cp3
         WHERE cp3.conversation_id = cp1.conversation_id
       ) = 2
     LIMIT 1`,
    [userAId, userBId],
  );

  if (existing.rowCount > 0) {
    const conversation = await getConversationById(
      existing.rows[0].conversation_id,
    );
    return { conversation, created: false };
  }

  const client = await Pool.connect();
  const convId = uuidv4();
  try {
    await client.query("BEGIN");
    await client.query("INSERT INTO conversations(id) VALUES($1)", [convId]);
    await client.query(
      `INSERT INTO conversation_participants(conversation_id, user_id)
       VALUES($1, $2), ($1, $3)`,
      [convId, userAId, userBId],
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  const conversation = await getConversationById(convId);
  return { conversation, created: true };
};

const selectConversations = async (userId, limit = 20, offset = 0) => {
  const { rows: convs } = await Pool.query(
    `SELECT c.id, c.created_at, c.updated_at
     FROM conversations c
     INNER JOIN conversation_participants cp ON cp.conversation_id = c.id
     WHERE cp.user_id = $1
     ORDER BY c.updated_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset],
  );

  const items = await Promise.all(convs.map((c) => getConversationById(c.id)));
  return items.filter(Boolean);
};

const selectMessages = (conversationId, limit = 30, offset = 0) => {
  return Pool.query(
    `SELECT id, conversation_id, sender_id, body, media_url, created_at
     FROM messages
     WHERE conversation_id = $1 AND deleted_at IS NULL
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [conversationId, limit, offset],
  );
};

const insertMessage = async ({
  conversationId,
  senderId,
  body = null,
  mediaUrl = null,
}) => {
  const client = await Pool.connect();
  const id = uuidv4();
  try {
    await client.query("BEGIN");
    const { rows: [msg] } = await client.query(
      `INSERT INTO messages(id, conversation_id, sender_id, body, media_url)
       VALUES($1, $2, $3, $4, $5)
       RETURNING id, conversation_id, sender_id, body, media_url, created_at`,
      [id, conversationId, senderId, body, mediaUrl],
    );
    await client.query(
      "UPDATE conversations SET updated_at = NOW() WHERE id = $1",
      [conversationId],
    );
    await client.query("COMMIT");
    return msg;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

const markConversationRead = (conversationId, userId) => {
  return Pool.query(
    `UPDATE conversation_participants
     SET last_read_at = NOW()
     WHERE conversation_id = $1 AND user_id = $2
     RETURNING conversation_id, user_id, last_read_at`,
    [conversationId, userId],
  );
};

module.exports = {
  isParticipant,
  getConversationById,
  findOrCreateConversation,
  selectConversations,
  selectMessages,
  insertMessage,
  markConversationRead,
};
