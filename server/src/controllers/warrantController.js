const WarrantRequest = require('../models/WarrantRequest');
const Case = require('../models/Case');
const ApiError = require('../utils/ApiError');
const auditEmitter = require('../utils/auditEmitter');
const { emitActivity, notifyUser } = require('../config/socket');
const { generateWarrantId } = require('../utils/generateId');

const WARRANT_POPULATE = [
  { path: 'case', select: 'caseNumber title status priority' },
  { path: 'requestedBy', select: 'name email role badgeNumber' },
  { path: 'reviewedBy', select: 'name email role' },
];

const create = async (req, res, next) => {
  try {
    const {
      case: caseBody,
      caseId,
      type,
      justification,
      targetDescription,
      urgency,
    } = req.body;

    const caseRef = caseId || caseBody;
    if (!caseRef || !type || !justification || !targetDescription) {
      throw new ApiError(400, 'Case, type, justification and targetDescription are required');
    }
    if (justification.trim().length < 20) {
      throw new ApiError(400, 'Justification must be at least 20 characters');
    }

    const parentCase = await Case.findById(caseRef);
    if (!parentCase) throw new ApiError(404, 'Case not found');

    const warrant = await WarrantRequest.create({
      requestId: await generateWarrantId(),
      case: parentCase._id,
      requestedBy: req.user._id,
      type,
      justification,
      targetDescription,
      urgency,
    });

    auditEmitter.emit('audit', {
      action: 'WARRANT_REQUESTED',
      entity: 'WarrantRequest',
      entityId: warrant._id,
      performedBy: req.user._id,
      details: { requestId: warrant.requestId, type: warrant.type, urgency: warrant.urgency },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'WARRANT_REQUESTED',
      message: `Warrant ${warrant.requestId} requested by ${req.user.name}`,
      entity: 'WarrantRequest',
      entityId: warrant._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    if (parentCase.assignedProsecutor) {
      notifyUser(parentCase.assignedProsecutor, {
        type: 'WARRANT_SUBMITTED',
        message: `Warrant ${warrant.requestId} awaits your review on case ${parentCase.caseNumber}`,
        entity: 'WarrantRequest',
        entityId: warrant._id,
        timestamp: new Date(),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Warrant request submitted',
      data: await WarrantRequest.findById(warrant._id).populate(WARRANT_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { status, type, urgency, case: caseId } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    const filter = {};
    const conditions = [];

    if (status) conditions.push({ status });
    if (type) conditions.push({ type });
    if (urgency) conditions.push({ urgency });
    if (caseId) conditions.push({ case: caseId });

    if (req.user.role === 'investigator') {
      conditions.push({ requestedBy: req.user._id });
    } else if (req.user.role === 'prosecutor') {
      conditions.push({ status: 'pending' });
    }

    if (conditions.length) filter.$and = conditions;

    const [warrants, total] = await Promise.all([
      WarrantRequest.find(filter)
        .populate(WARRANT_POPULATE)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      WarrantRequest.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Warrant requests retrieved',
      data: warrants,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const warrant = await WarrantRequest.findById(req.params.id).populate(WARRANT_POPULATE);
    if (!warrant) throw new ApiError(404, 'Warrant request not found');

    res.status(200).json({
      success: true,
      message: 'Warrant request retrieved',
      data: warrant,
    });
  } catch (err) {
    next(err);
  }
};

const review = async (req, res, next) => {
  try {
    const { status, reviewNotes, validUntil } = req.body;

    if (!['approved', 'denied'].includes(status)) {
      throw new ApiError(400, 'Decision must be approved or denied');
    }

    const warrant = await WarrantRequest.findById(req.params.id);
    if (!warrant) throw new ApiError(404, 'Warrant request not found');

    if (warrant.status !== 'pending') {
      throw new ApiError(400, `Warrant request is already '${warrant.status}'`);
    }

    warrant.status = status;
    warrant.reviewedBy = req.user._id;
    if (reviewNotes !== undefined) warrant.reviewNotes = reviewNotes;

    if (status === 'approved') {
      const expiry = validUntil ? new Date(validUntil) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      if (Number.isNaN(expiry.getTime())) throw new ApiError(400, 'Invalid validUntil date');
      warrant.validUntil = expiry;
    }

    await warrant.save();

    auditEmitter.emit('audit', {
      action: 'WARRANT_REVIEWED',
      entity: 'WarrantRequest',
      entityId: warrant._id,
      performedBy: req.user._id,
      details: { requestId: warrant.requestId, status, reviewNotes },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'WARRANT_REVIEWED',
      message: `Warrant ${warrant.requestId} ${status} by ${req.user.name}`,
      entity: 'WarrantRequest',
      entityId: warrant._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: `Warrant ${status}`,
      data: await WarrantRequest.findById(warrant._id).populate(WARRANT_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAll, getById, review };
