const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ userId, action, entityType, entityId = null, details = '' }) => {
  try {
    if (!userId || !action || !entityType) return;
    await ActivityLog.create({
      userId,
      action,
      entityType,
      entityId,
      details,
      timestamp: new Date()
    });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

module.exports = { logActivity };
