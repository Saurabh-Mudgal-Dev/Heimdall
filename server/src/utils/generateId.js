const mongoose = require('mongoose');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const nextSequentialId = async (collection, field, prefix, start, pad = 4) => {
  const [result] = await mongoose.connection
    .collection(collection)
    .aggregate([
      { $match: { [field]: { $regex: `^${escapeRegex(prefix)}\\d+$` } } },
      { $project: { n: { $toInt: { $substrBytes: [`$${field}`, prefix.length, 10] } } } },
      { $group: { _id: null, max: { $max: '$n' } } },
    ])
    .toArray();

  const highest = result ? result.max : start - 1;

  return `${prefix}${String(highest + 1).padStart(pad, '0')}`;
};

const generateCaseNumber = () =>
  nextSequentialId('cases', 'caseNumber', `CASE-${new Date().getFullYear()}-`, 1);

const generateEvidenceId = () => nextSequentialId('evidences', 'evidenceId', 'EV-', 7001);

const generateReportId = () =>
  nextSequentialId('forensicreports', 'reportId', `FR-${new Date().getFullYear()}-`, 1);

const generateWarrantId = () =>
  nextSequentialId('warrantrequests', 'requestId', `WR-${new Date().getFullYear()}-`, 1);

module.exports = {
  generateCaseNumber,
  generateEvidenceId,
  generateReportId,
  generateWarrantId,
};
