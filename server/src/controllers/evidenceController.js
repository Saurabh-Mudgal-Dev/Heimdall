const Evidence = require('../models/Evidence');
const Case = require('../models/Case');
const ChainOfCustody = require('../models/ChainOfCustody');
const ApiError = require('../utils/ApiError');
const auditEmitter = require('../utils/auditEmitter');
const { emitActivity } = require('../config/socket');
const { generateEvidenceId } = require('../utils/generateId');
const {
  generateSHA256,
  generateMD5,
  generateFileSize,
  getMimeType,
  generateContent,
} = require('../utils/hashUtils');

const EVIDENCE_POPULATE = [
  { path: 'case', select: 'caseNumber title status department' },
  { path: 'addedBy', select: 'name email role badgeNumber' },
  { path: 'annotations.addedBy', select: 'name role' },
];

const create = async (req, res, next) => {
  try {
    const {
      type,
      title,
      description,
      source,
      case: caseBody,
      caseId,
      tags,
      content,
      metadata,
    } = req.body;
    const caseRef = caseId || caseBody;

    if (!type || !title || !source || !caseRef) {
      throw new ApiError(400, 'Type, title, source and case are required');
    }

    const parentCase = await Case.findById(caseRef);
    if (!parentCase) throw new ApiError(404, 'Case not found');

    const evidence = await Evidence.create({
      evidenceId: await generateEvidenceId(),
      type,
      title,
      description,
      source,
      case: caseRef,
      sha256Hash: generateSHA256(`${title}${caseRef}`),
      md5Hash: generateMD5(`${title}${caseRef}`),
      fileSize: generateFileSize(),
      mimeType: getMimeType(type),
      tags,
      content: content || generateContent(),
      metadata,
      addedBy: req.user._id,
    });

    await Case.findByIdAndUpdate(caseRef, { $push: { evidence: evidence._id } });

    await ChainOfCustody.create({
      evidence: evidence._id,
      entries: [
        {
          action: 'ingested',
          performedBy: req.user._id,
          notes: 'Evidence ingested into the system',
          department: req.user.department,
        },
      ],
      currentHolder: req.user._id,
    });

    auditEmitter.emit('audit', {
      action: 'EVIDENCE_CREATED',
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: req.user._id,
      details: { evidenceId: evidence.evidenceId, case: caseRef, type: evidence.type },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'EVIDENCE_INGESTED',
      message: `Evidence ${evidence.evidenceId} ingested by ${req.user.name}`,
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Evidence created',
      data: await Evidence.findById(evidence._id).populate(EVIDENCE_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { status, type, case: caseId, search } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (caseId) filter.case = caseId;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { evidenceId: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const [evidence, total] = await Promise.all([
      Evidence.find(filter)
        .populate(EVIDENCE_POPULATE)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Evidence.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Evidence retrieved',
      data: evidence,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const evidence = await Evidence.findById(req.params.id).populate(EVIDENCE_POPULATE);
    if (!evidence) throw new ApiError(404, 'Evidence not found');

    res.status(200).json({
      success: true,
      message: 'Evidence retrieved',
      data: evidence,
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { title, description, tags, content, metadata } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (tags !== undefined) updates.tags = tags;
    if (content !== undefined) updates.content = content;
    if (metadata !== undefined) updates.metadata = metadata;

    const evidence = await Evidence.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate(EVIDENCE_POPULATE);

    if (!evidence) throw new ApiError(404, 'Evidence not found');

    auditEmitter.emit('audit', {
      action: 'EVIDENCE_UPDATED',
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: req.user._id,
      details: { evidenceId: evidence.evidenceId, fields: Object.keys(req.body) },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'EVIDENCE_UPDATED',
      message: `Evidence ${evidence.evidenceId} updated by ${req.user.name}`,
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: 'Evidence updated',
      data: evidence,
    });
  } catch (err) {
    next(err);
  }
};

const analyze = async (req, res, next) => {
  try {
    const { status, confidence } = req.body;

    const allowed = ['under_review', 'verified', 'flagged', 'rejected'];
    if (status && !allowed.includes(status)) {
      throw new ApiError(400, `Invalid analysis status. Allowed: ${allowed.join(', ')}`);
    }
    if (confidence !== undefined && (confidence < 0 || confidence > 1)) {
      throw new ApiError(400, 'Confidence must be between 0 and 1');
    }

    const evidence = await Evidence.findById(req.params.id);
    if (!evidence) throw new ApiError(404, 'Evidence not found');

    const previousStatus = evidence.status;
    if (status) evidence.status = status;
    if (confidence !== undefined) evidence.confidence = confidence;
    await evidence.save();

    auditEmitter.emit('audit', {
      action: 'EVIDENCE_STATUS_CHANGED',
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: req.user._id,
      details: { evidenceId: evidence.evidenceId, from: previousStatus, to: evidence.status, confidence: evidence.confidence },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'EVIDENCE_STATUS_CHANGED',
      message: `Evidence ${evidence.evidenceId} marked ${evidence.status} by ${req.user.name}`,
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: 'Evidence analyzed',
      data: await Evidence.findById(evidence._id).populate(EVIDENCE_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

const flag = async (req, res, next) => {
  try {
    const { note } = req.body;

    const evidence = await Evidence.findById(req.params.id);
    if (!evidence) throw new ApiError(404, 'Evidence not found');

    evidence.status = 'flagged';
    if (note) {
      evidence.annotations.push({ text: note, addedBy: req.user._id, addedAt: new Date() });
    }
    await evidence.save();

    auditEmitter.emit('audit', {
      action: 'EVIDENCE_FLAGGED',
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: req.user._id,
      details: { evidenceId: evidence.evidenceId, note },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'EVIDENCE_FLAGGED',
      message: `Evidence ${evidence.evidenceId} flagged by ${req.user.name}`,
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: 'Evidence flagged',
      data: await Evidence.findById(evidence._id).populate(EVIDENCE_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

const addAnnotation = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) throw new ApiError(400, 'Annotation text is required');

    const evidence = await Evidence.findById(req.params.id);
    if (!evidence) throw new ApiError(404, 'Evidence not found');

    evidence.annotations.push({ text, addedBy: req.user._id, addedAt: new Date() });
    await evidence.save();

    res.status(201).json({
      success: true,
      message: 'Annotation added',
      data: await Evidence.findById(evidence._id).populate(EVIDENCE_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAll, getById, update, analyze, flag, addAnnotation };
