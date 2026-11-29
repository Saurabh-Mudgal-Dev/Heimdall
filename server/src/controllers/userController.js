const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const auditEmitter = require('../utils/auditEmitter');

const getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Profile retrieved',
    data: req.user,
  });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) throw new ApiError(404, 'User not found');

    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) throw new ApiError(409, 'A user with this email already exists');
      user.email = email;
    }
    if (name) user.name = name;

    await user.save();

    auditEmitter.emit('audit', {
      action: 'USER_UPDATED',
      entity: 'User',
      entityId: user._id,
      performedBy: req.user._id,
      details: { fields: Object.keys(req.body) },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated',
      data: await User.findById(user._id).populate('department', 'name code'),
    });
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, isActive } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { badgeNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .populate('department', 'name code')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Users retrieved',
      data: users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate('department', 'name code');
    if (!user) throw new ApiError(404, 'User not found');

    res.status(200).json({
      success: true,
      message: 'User retrieved',
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, email, role, clearanceLevel, department, isActive, badgeNumber } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (role !== undefined) updates.role = role;
    if (clearanceLevel !== undefined) updates.clearanceLevel = clearanceLevel;
    if (department !== undefined) updates.department = department;
    if (isActive !== undefined) updates.isActive = isActive;
    if (badgeNumber !== undefined) updates.badgeNumber = badgeNumber;

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('department', 'name code');

    if (!user) throw new ApiError(404, 'User not found');

    auditEmitter.emit('audit', {
      action: 'USER_UPDATED',
      entity: 'User',
      entityId: user._id,
      performedBy: req.user._id,
      details: { fields: Object.keys(req.body) },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'User updated',
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id)) {
      throw new ApiError(400, 'You cannot deactivate your own account');
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false, $unset: { refreshToken: 1 } },
      { new: true }
    );

    if (!user) throw new ApiError(404, 'User not found');

    auditEmitter.emit('audit', {
      action: 'USER_DEACTIVATED',
      entity: 'User',
      entityId: user._id,
      performedBy: req.user._id,
      details: { email: user.email },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'User deactivated',
      data: { _id: user._id, isActive: user.isActive },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
