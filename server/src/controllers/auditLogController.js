const AuditLog = require('../models/AuditLog');

const getAll = async (req, res, next) => {
  try {
    const { action, entity, performedBy, startDate, endDate, from, to } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

    const filter = {};
    if (action) filter.action = action;
    if (entity) filter.entity = entity;
    if (performedBy) filter.performedBy = performedBy;

    const start = startDate || from;
    const end = endDate || to;
    if (start || end) {
      filter.timestamp = {};
      if (start) filter.timestamp.$gte = new Date(start);
      if (end) filter.timestamp.$lte = new Date(end);
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('performedBy', 'name email role')
        .sort({ timestamp: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      AuditLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Audit logs retrieved',
      data: logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getByEntity = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);

    const logs = await AuditLog.find({ entityId: req.params.entityId })
      .populate('performedBy', 'name email role')
      .sort({ timestamp: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      message: 'Entity audit logs retrieved',
      data: logs,
      count: logs.length,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getByEntity };
