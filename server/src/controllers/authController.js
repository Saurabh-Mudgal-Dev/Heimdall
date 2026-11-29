const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/tokenUtils');
const auditEmitter = require('../utils/auditEmitter');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  badgeNumber: user.badgeNumber,
  clearanceLevel: user.clearanceLevel,
  isActive: user.isActive,
});

const issueTokens = async (user) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role, department, badgeNumber, clearanceLevel } = req.body;

    if (!name || !email || !password) {
      throw new ApiError(400, 'Name, email and password are required');
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new ApiError(409, 'A user with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      department,
      badgeNumber,
      clearanceLevel,
    });

    const tokens = await issueTokens(user);
    const populated = await User.findById(user._id).populate('department', 'name code');

    auditEmitter.emit('audit', {
      action: 'USER_REGISTERED',
      entity: 'User',
      entityId: user._id,
      performedBy: user._id,
      details: { email: user.email, role: user.role },
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user: sanitizeUser(populated), ...tokens },
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Account is deactivated');
    }

    const tokens = await issueTokens(user);
    const populated = await User.findById(user._id).populate('department', 'name code');

    auditEmitter.emit('audit', {
      action: 'USER_LOGIN',
      entity: 'User',
      entityId: user._id,
      performedBy: user._id,
      details: { email: user.email },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Authentication successful',
      data: { user: sanitizeUser(populated), ...tokens },
    });
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new ApiError(400, 'Refresh token is required');

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || !user.isActive) {
      throw new ApiError(401, 'User not found or deactivated');
    }

    if (user.refreshToken !== refreshToken) {
      throw new ApiError(401, 'Refresh token does not match');
    }

    const accessToken = generateAccessToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Access token refreshed',
      data: { accessToken },
    });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });

    auditEmitter.emit('audit', {
      action: 'USER_LOGOUT',
      entity: 'User',
      entityId: req.user._id,
      performedBy: req.user._id,
      details: { email: req.user.email },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh, logout };
