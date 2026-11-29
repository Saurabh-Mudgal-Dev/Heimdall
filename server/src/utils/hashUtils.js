const crypto = require('crypto');

const generateSHA256 = (input) =>
  crypto.createHash('sha256').update(input + Date.now()).digest('hex');

const generateMD5 = (input) => crypto.createHash('md5').update(input + Date.now()).digest('hex');

const generateFileSize = () => {
  const bytes = Math.floor(Math.random() * 50 * 1024 * 1024) + 1024;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

const MIME_TYPES = {
  document: 'application/pdf',
  image: 'image/png',
  video: 'video/mp4',
  audio: 'audio/mpeg',
  text: 'text/plain',
  binary: 'application/octet-stream',
  article: 'text/html',
};

const getMimeType = (type) => MIME_TYPES[type] || 'application/octet-stream';

const generateContent = () => crypto.randomBytes(64).toString('hex');

module.exports = {
  generateSHA256,
  generateMD5,
  generateFileSize,
  getMimeType,
  generateContent,
};
