const ForensicReport = require('../models/ForensicReport');
const Evidence = require('../models/Evidence');
const Case = require('../models/Case');
const ApiError = require('../utils/ApiError');
const auditEmitter = require('../utils/auditEmitter');
const { emitActivity, notifyUser } = require('../config/socket');
const { generateReportId } = require('../utils/generateId');

const REPORT_POPULATE = [
  { path: 'analyst', select: 'name email role badgeNumber' },
  { path: 'evidence', select: 'evidenceId title type status sha256Hash' },
  { path: 'case', select: 'caseNumber title status' },
  { path: 'reviewedBy', select: 'name email role' },
];

const create = async (req, res, next) => {
  try {
    const {
      evidenceId,
      evidence: evidenceBody,
      caseId,
      case: caseBody,
      findings,
      methodology,
      conclusion,
      confidence,
      anomalies,
      status,
    } = req.body;

    const evidenceRef = evidenceId || evidenceBody;
    if (!evidenceRef || !findings || !conclusion || confidence === undefined) {
      throw new ApiError(400, 'Evidence, findings, conclusion and confidence are required');
    }
    if (confidence < 0 || confidence > 1) {
      throw new ApiError(400, 'Confidence must be between 0 and 1');
    }
    if (status && !['draft', 'submitted'].includes(status)) {
      throw new ApiError(400, 'Status must be draft or submitted');
    }

    const evidence = await Evidence.findById(evidenceRef);
    if (!evidence) throw new ApiError(404, 'Evidence not found');

    const caseRef = caseId || caseBody || evidence.case;
    const parentCase = await Case.findById(caseRef);
    if (!parentCase) throw new ApiError(404, 'Case not found');

    const report = await ForensicReport.create({
      reportId: await generateReportId(),
      evidence: evidence._id,
      case: parentCase._id,
      analyst: req.user._id,
      findings,
      methodology,
      conclusion,
      confidence,
      anomalies,
      status,
    });

    auditEmitter.emit('audit', {
      action: 'REPORT_CREATED',
      entity: 'ForensicReport',
      entityId: report._id,
      performedBy: req.user._id,
      details: { reportId: report.reportId, evidence: evidence._id, conclusion: report.conclusion },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'REPORT_SUBMITTED',
      message: `Forensic report ${report.reportId} submitted by ${req.user.name}`,
      entity: 'ForensicReport',
      entityId: report._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    if (parentCase.assignedProsecutor) {
      notifyUser(parentCase.assignedProsecutor, {
        type: 'REPORT_SUBMITTED',
        message: `Report ${report.reportId} is ready for review on case ${parentCase.caseNumber}`,
        entity: 'ForensicReport',
        entityId: report._id,
        timestamp: new Date(),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Forensic report created',
      data: await ForensicReport.findById(report._id).populate(REPORT_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { status, conclusion, evidence, case: caseId, search } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    const filter = {};
    const conditions = [];

    if (status) conditions.push({ status });
    if (conclusion) conditions.push({ conclusion });
    if (evidence) conditions.push({ evidence });
    if (caseId) conditions.push({ case: caseId });

    if (req.user.role === 'forensic_analyst') {
      conditions.push({ analyst: req.user._id });
    } else if (req.user.role === 'prosecutor') {
      conditions.push({ status: { $in: ['submitted', 'reviewed', 'approved'] } });
    }

    if (conditions.length) filter.$and = conditions;

    if (search) {
      filter.$or = [
        { findings: { $regex: search, $options: 'i' } },
        { methodology: { $regex: search, $options: 'i' } },
        { reportId: { $regex: search, $options: 'i' } },
      ];
    }

    const [reports, total] = await Promise.all([
      ForensicReport.find(filter)
        .populate(REPORT_POPULATE)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      ForensicReport.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Forensic reports retrieved',
      data: reports,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const report = await ForensicReport.findById(req.params.id).populate(REPORT_POPULATE);
    if (!report) throw new ApiError(404, 'Forensic report not found');

    res.status(200).json({
      success: true,
      message: 'Forensic report retrieved',
      data: report,
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { findings, methodology, conclusion, confidence, anomalies, status } = req.body;

    const report = await ForensicReport.findById(req.params.id);
    if (!report) throw new ApiError(404, 'Forensic report not found');

    if (String(report.analyst) !== String(req.user._id)) {
      throw new ApiError(403, 'You can only update your own reports');
    }
    if (report.status !== 'draft') {
      throw new ApiError(400, 'Only draft reports can be updated');
    }
    if (status && !['draft', 'submitted'].includes(status)) {
      throw new ApiError(400, 'Status must be draft or submitted');
    }
    if (confidence !== undefined && (confidence < 0 || confidence > 1)) {
      throw new ApiError(400, 'Confidence must be between 0 and 1');
    }

    if (findings !== undefined) report.findings = findings;
    if (methodology !== undefined) report.methodology = methodology;
    if (conclusion !== undefined) report.conclusion = conclusion;
    if (confidence !== undefined) report.confidence = confidence;
    if (anomalies !== undefined) report.anomalies = anomalies;
    if (status !== undefined) report.status = status;

    await report.save();

    auditEmitter.emit('audit', {
      action: 'REPORT_UPDATED',
      entity: 'ForensicReport',
      entityId: report._id,
      performedBy: req.user._id,
      details: { reportId: report.reportId, status: report.status, fields: Object.keys(req.body) },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Forensic report updated',
      data: await ForensicReport.findById(report._id).populate(REPORT_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

const review = async (req, res, next) => {
  try {
    const { status, reviewNotes } = req.body;

    if (!['reviewed', 'approved'].includes(status)) {
      throw new ApiError(400, 'Review status must be reviewed or approved');
    }

    const report = await ForensicReport.findById(req.params.id);
    if (!report) throw new ApiError(404, 'Forensic report not found');

    if (!['submitted', 'reviewed'].includes(report.status)) {
      throw new ApiError(400, `Report with status '${report.status}' cannot be reviewed`);
    }

    report.status = status;
    report.reviewedBy = req.user._id;
    if (reviewNotes !== undefined) report.reviewNotes = reviewNotes;
    await report.save();

    auditEmitter.emit('audit', {
      action: 'REPORT_REVIEWED',
      entity: 'ForensicReport',
      entityId: report._id,
      performedBy: req.user._id,
      details: { reportId: report.reportId, status, reviewNotes },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'REPORT_REVIEWED',
      message: `Forensic report ${report.reportId} ${status} by ${req.user.name}`,
      entity: 'ForensicReport',
      entityId: report._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: `Report ${status}`,
      data: await ForensicReport.findById(report._id).populate(REPORT_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAll, getById, update, review };
