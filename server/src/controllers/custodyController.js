const ChainOfCustody = require('../models/ChainOfCustody');
const Evidence = require('../models/Evidence');
const ApiError = require('../utils/ApiError');
const auditEmitter = require('../utils/auditEmitter');
const { emitActivity } = require('../config/socket');

const ACTION_ROLES = {
  transfer: ['investigator', 'super_admin'],
  analyze: ['forensic_analyst', 'super_admin'],
  verify: ['forensic_analyst', 'super_admin'],
  review: ['prosecutor', 'super_admin'],
  seal: ['super_admin'],
};

const CUSTODY_POPULATE = [
  { path: 'entries.performedBy', select: 'name email role badgeNumber' },
  { path: 'entries.department', select: 'name code' },
  { path: 'currentHolder', select: 'name email role badgeNumber' },
];

const getByEvidence = async (req, res, next) => {
  try {
    const custody = await ChainOfCustody.findOne({ evidence: req.params.evidenceId })
      .populate(CUSTODY_POPULATE)
      .populate('evidence', 'evidenceId title type status');

    if (!custody) throw new ApiError(404, 'Chain of custody not found for this evidence');

    res.status(200).json({
      success: true,
      message: 'Chain of custody retrieved',
      data: custody,
    });
  } catch (err) {
    next(err);
  }
};

const addEntry = async (req, res, next) => {
  try {
    const { action, notes, department, currentHolder } = req.body;
    if (!action) throw new ApiError(400, 'Action is required');

    const allowedRoles = ACTION_ROLES[action];
    if (!allowedRoles) {
      throw new ApiError(
        400,
        `Invalid action. Allowed: ${Object.keys(ACTION_ROLES).join(', ')}`
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        403,
        `Role '${req.user.role}' cannot perform '${action}'. Allowed roles: [${allowedRoles.join(', ')}]`
      );
    }

    const evidence = await Evidence.findById(req.params.evidenceId);
    if (!evidence) throw new ApiError(404, 'Evidence not found');

    const custody = await ChainOfCustody.findOne({ evidence: evidence._id });
    if (custody && custody.isSealed) {
      throw new ApiError(400, 'Chain of custody is sealed and cannot be modified');
    }

    const entry = {
      action,
      performedBy: req.user._id,
      department: department || req.user.department,
      notes,
    };

    const updated = custody
      ? await ChainOfCustody.findByIdAndUpdate(
          custody._id,
          {
            $push: { entries: entry },
            currentHolder: currentHolder || req.user._id,
            ...(action === 'seal' ? { isSealed: true } : {}),
          },
          { new: true }
        )
      : await ChainOfCustody.create({
          evidence: evidence._id,
          entries: [entry],
          currentHolder: currentHolder || req.user._id,
          isSealed: action === 'seal',
        });

    auditEmitter.emit('audit', {
      action: 'CUSTODY_ENTRY_ADDED',
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: req.user._id,
      details: { evidenceId: evidence.evidenceId, action, notes },
      ipAddress: req.ip,
    });

    emitActivity({
      type: 'CUSTODY_ENTRY_ADDED',
      message: `${action} recorded on custody chain for ${evidence.evidenceId} by ${req.user.name}`,
      entity: 'Evidence',
      entityId: evidence._id,
      performedBy: { name: req.user.name, role: req.user.role },
      timestamp: new Date(),
    });

    if (action === 'seal') {
      auditEmitter.emit('audit', {
        action: 'CUSTODY_SEALED',
        entity: 'Evidence',
        entityId: evidence._id,
        performedBy: req.user._id,
        details: { evidenceId: evidence.evidenceId },
        ipAddress: req.ip,
      });

      emitActivity({
        type: 'CUSTODY_SEALED',
        message: `Custody chain for ${evidence.evidenceId} sealed by ${req.user.name}`,
        entity: 'Evidence',
        entityId: evidence._id,
        performedBy: { name: req.user.name, role: req.user.role },
        timestamp: new Date(),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Custody entry added',
      data: await ChainOfCustody.findById(updated._id).populate(CUSTODY_POPULATE),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getByEvidence, addEntry };
