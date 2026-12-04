const { findEmail } = require("../models/user.model");

async function resolveAuthUser(req) {
  if (!req.payload?.user_email) return null;
  const {
    rows: [user],
  } = await findEmail(req.payload.user_email);
  return user || null;
}

async function resolveAuthUserId(req) {
  if (req.payload?.user_id) return req.payload.user_id;
  const user = await resolveAuthUser(req);
  return user?.user_id || null;
}

module.exports = {
  resolveAuthUser,
  resolveAuthUserId,
};
