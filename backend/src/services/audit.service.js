const AuditLog = require('../models/AuditLog');

exports.logAction = async (action, entityId, actorId, changes = {}) => {
  try {
    await AuditLog.create({
      action,
      entityId,
      actor: actorId,
      changes
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw error to prevent interrupting the main request flow
  }
};

exports.getLogsForEntity = async (entityId) => {
  return await AuditLog.find({ entityId })
    .populate('actor', 'name email role')
    .sort({ timestamp: -1 });
};
