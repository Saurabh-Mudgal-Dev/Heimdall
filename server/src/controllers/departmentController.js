const Department = require('../models/Department');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const auditEmitter = require('../utils/auditEmitter');

const create = async (req, res, next) => {
  try {
    const { name, code, description, head } = req.body;
    if (!name || !code) throw new ApiError(400, 'Department name and code are required');

    const department = await Department.create({ name, code, description, head });

    auditEmitter.emit('audit', {
      action: 'DEPARTMENT_CREATED',
      entity: 'Department',
      entityId: department._id,
      performedBy: req.user._id,
      details: { name: department.name, code: department.code },
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Department created',
      data: department,
    });
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const pipeline = [];
    if (req.query.status) pipeline.push({ $match: { status: req.query.status } });

    pipeline.push(
      { $lookup: { from: 'users', localField: '_id', foreignField: 'department', as: 'members' } },
      { $lookup: { from: 'cases', localField: '_id', foreignField: 'department', as: 'cases' } },
      { $lookup: { from: 'users', localField: 'head', foreignField: '_id', as: 'headUser' } },
      { $unwind: { path: '$headUser', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          name: 1,
          code: 1,
          description: 1,
          status: 1,
          head: { _id: '$headUser._id', name: '$headUser.name' },
          createdAt: 1,
          memberCount: { $size: '$members' },
          caseCount: { $size: '$cases' },
        },
      },
      { $sort: { name: 1 } }
    );

    const departments = await Department.aggregate(pipeline);

    res.status(200).json({
      success: true,
      message: 'Departments retrieved',
      data: departments,
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id).populate(
      'head',
      'name email role badgeNumber'
    );
    if (!department) throw new ApiError(404, 'Department not found');

    const memberCount = await User.countDocuments({ department: department._id });

    res.status(200).json({
      success: true,
      message: 'Department retrieved',
      data: { ...department.toObject(), memberCount },
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { name, code, description, head, status } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (code !== undefined) updates.code = code;
    if (description !== undefined) updates.description = description;
    if (head !== undefined) updates.head = head;
    if (status !== undefined) updates.status = status;

    const department = await Department.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!department) throw new ApiError(404, 'Department not found');

    auditEmitter.emit('audit', {
      action: 'DEPARTMENT_UPDATED',
      entity: 'Department',
      entityId: department._id,
      performedBy: req.user._id,
      details: { fields: Object.keys(req.body) },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Department updated',
      data: department,
    });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { status: 'inactive' },
      { new: true }
    );
    if (!department) throw new ApiError(404, 'Department not found');

    auditEmitter.emit('audit', {
      action: 'DEPARTMENT_DEACTIVATED',
      entity: 'Department',
      entityId: department._id,
      performedBy: req.user._id,
      details: { name: department.name, code: department.code },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Department deactivated',
      data: department,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAll, getById, update, remove };
