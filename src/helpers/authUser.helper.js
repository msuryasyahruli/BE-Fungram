const { findEmail } = require("../models/user.model");

function extractTokenIdentity(payload) {
  return {
    id: payload?.id || payload?.user_id || null,
    email: payload?.email || payload?.user_email || null,
  };
}

async function resolveAuthUser(req) {
  const { email } = extractTokenIdentity(req.payload);
  if (!email) return null;
  const {
    rows: [user],
  } = await findEmail(email);
  return user || null;
}

async function resolveAuthUserId(req) {
  const { id } = extractTokenIdentity(req.payload);
  if (id) return id;
  const user = await resolveAuthUser(req);
  return user?.id || null;
}

module.exports = {
  extractTokenIdentity,
  resolveAuthUser,
  resolveAuthUserId,
};
