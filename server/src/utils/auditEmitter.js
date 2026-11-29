const EventEmitter = require('events');
const AuditLog = require('../models/AuditLog');

class AuditEmitter extends EventEmitter {}

const auditEmitter = new AuditEmitter();

auditEmitter.on('audit', async ({ action, entity, entityId, performedBy, details, ipAddress }) => {
  try {
    await AuditLog.create({
      action,
      entity,
      entityId,
      performedBy,
      details,
      ipAddress,
      timestamp: new Date(),
    });
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
});

module.exports = auditEmitter;
