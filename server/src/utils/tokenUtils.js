const jwt = require('jsonwebtoken');
const {
  jwtAccessSecret,
  jwtRefreshSecret,
  jwtAccessExpiry,
  jwtRefreshExpiry,
} = require('../config/env');

const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, jwtAccessSecret, { expiresIn: jwtAccessExpiry });

const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId }, jwtRefreshSecret, { expiresIn: jwtRefreshExpiry });

const verifyAccessToken = (token) => jwt.verify(token, jwtAccessSecret);

const verifyRefreshToken = (token) => jwt.verify(token, jwtRefreshSecret);

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
