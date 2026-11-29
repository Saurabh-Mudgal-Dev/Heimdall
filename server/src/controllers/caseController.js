const Case = require('../models/Case');
const Department = require('../models/Department');
const ApiError = require('../utils/ApiError');
const auditEmitter = require('../utils/auditEmitter');
const { emitActivity, notifyUser } = require('../config/socket');
const { generateCaseNumber } = require('../utils/generateId');

const STATUS_TRANSITIONS = {
  open: ['under_investigation', 'archived'],
  under_investigation: ['pending_review', 'closed', 'archived'],
  pending_review: ['under_investigation', 'closed', 'archived'],
  closed: ['archived'],
  archived: [],
};

const CASE_POPULATE = [
  { path: 'assignedInvestigators', select: 'name email role badgeNumber' },
  { path: 'assignedProsecutor', select: 'name email role badgeNumber' },
  { path: 'department', select: 'name code' },
  { path: 'createdBy', select: 'name email role' },
];

const buildFilter = (req) => {
  const { status, priority, category, department, search } = req.query;
  const filter = {};
  const conditions = [];

  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (department) filter.department = department;

  if (status) conditions.push({ status });

  if (req.user.role === 'investigator') {
    conditions.push({
      $or: [{ createdBy: req.user._id }, { assignedInvestigators: req.user._id }],
    });
  } else if (req.user.role === 'prosecutor') {
    conditions.push({ assignedProsecutor: req.user._id });
  }

  if (conditions.length) filter.$and = conditions;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { caseNumber: { $regex: search, $options: 'i' } },
    ];
  }

  return filter;
};

const create = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      department,
      assignedInvestigators,
      assignedProsecutor,
      notes,
    } = req.body;

    if (!title || !description || !category || !department) {
      throw new ApiError(400, 'Title, description, category and department are required');
    }

    const departmentExists = await Department.findById(department);
    if (!departmentExists) throw new ApiError(404, 'Department not found');

    const investigators = assignedInvestigators && assignedInvestigators.length
      ? assignedInvestigators
      : [req.user._id];

    const newCase = await Case.create({
      caseNumber: await generateCaseNumber(),
      title,
      description,
      category,
      priority,
      department,
      assignedInvestigators: investigators,
      assignedProsecutor,
      createdBy: req.user._id,
      notes,
    });

    const populated = await Case.findById(newCase._id).populate(CASE_POPULATE);

    auditEmitter.emit('audit', {
      action: 'CASE_CREATED',
      entity: 'Case',
      entityId: newCase._id,
      performedBy: req.user._id,
      details: { caseNumber: newCase.caseNumber, title: newCase.title, priority: newCase.priority },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'CASE_CREATED',
      message: `Case ${newCase.caseNumber} created by ${req.user.name}`,
      entity: 'Case',
      entityId: newCase._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Case created',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const filter = buildFilter(req);

    const [cases, total] = await Promise.all([
      Case.find(filter)
        .populate(CASE_POPULATE)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Case.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Cases retrieved',
      data: cases,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const foundCase = await Case.findById(req.params.id).populate([
      ...CASE_POPULATE,
      {
        path: 'evidence',
        select: 'evidenceId type title status sha256Hash confidence createdAt',
      },
    ]);
    if (!foundCase) throw new ApiError(404, 'Case not found');

    res.status(200).json({
      success: true,
      message: 'Case retrieved',
      data: foundCase,
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      department,
      assignedInvestigators,
      assignedProsecutor,
      notes,
    } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (category !== undefined) updates.category = category;
    if (priority !== undefined) updates.priority = priority;
    if (department !== undefined) updates.department = department;
    if (assignedInvestigators !== undefined) updates.assignedInvestigators = assignedInvestigators;
    if (assignedProsecutor !== undefined) updates.assignedProsecutor = assignedProsecutor;
    if (notes !== undefined) updates.notes = notes;

    const updated = await Case.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate(CASE_POPULATE);

    if (!updated) throw new ApiError(404, 'Case not found');

    auditEmitter.emit('audit', {
      action: 'CASE_UPDATED',
      entity: 'Case',
      entityId: updated._id,
      performedBy: req.user._id,
      details: { caseNumber: updated.caseNumber, fields: Object.keys(req.body) },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'CASE_UPDATED',
      message: `Case ${updated.caseNumber} updated by ${req.user.name}`,
      entity: 'Case',
      entityId: updated._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: 'Case updated',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) throw new ApiError(400, 'Status is required');

    const foundCase = await Case.findById(req.params.id);
    if (!foundCase) throw new ApiError(404, 'Case not found');

    if (!STATUS_TRANSITIONS[foundCase.status]) {
      throw new ApiError(400, `Unknown current status: ${foundCase.status}`);
    }

    if (!STATUS_TRANSITIONS[foundCase.status].includes(status)) {
      throw new ApiError(
        400,
        `Invalid status transition: ${foundCase.status} -> ${status}`
      );
    }

    const previousStatus = foundCase.status;
    foundCase.status = status;
    foundCase.closedAt = status === 'closed' ? new Date() : null;
    await foundCase.save();

    auditEmitter.emit('audit', {
      action: 'CASE_STATUS_CHANGED',
      entity: 'Case',
      entityId: foundCase._id,
      performedBy: req.user._id,
      details: { caseNumber: foundCase.caseNumber, from: previousStatus, to: status },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'CASE_STATUS_CHANGED',
      message: `Case ${foundCase.caseNumber} moved from ${previousStatus} to ${status} by ${req.user.name}`,
      entity: 'Case',
      entityId: foundCase._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    if (status === 'pending_review' && foundCase.assignedProsecutor) {
      notifyUser(foundCase.assignedProsecutor, {
        type: 'CASE_PENDING_REVIEW',
        message: `Case ${foundCase.caseNumber} is awaiting your review`,
        entity: 'Case',
        entityId: foundCase._id,
        timestamp: new Date(),
      });
    }

    res.status(200).json({
      success: true,
      message: `Case status changed to ${status}`,
      data: await Case.findById(foundCase._id).populate(CASE_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const archived = await Case.findByIdAndUpdate(
      req.params.id,
      { status: 'archived' },
      { new: true }
    );
    if (!archived) throw new ApiError(404, 'Case not found');

    auditEmitter.emit('audit', {
      action: 'CASE_ARCHIVED',
      entity: 'Case',
      entityId: archived._id,
      performedBy: req.user._id,
      details: { caseNumber: archived.caseNumber },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'CASE_ARCHIVED',
      message: `Case ${archived.caseNumber} archived by ${req.user.name}`,
      entity: 'Case',
      entityId: archived._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: 'Case archived',
      data: { _id: archived._id, caseNumber: archived.caseNumber, status: archived.status },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAll, getById, update, updateStatus, remove };
