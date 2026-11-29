const mongoose = require('mongoose');

const nextSequentialId = async (collection, field, prefix, start, pad = 4) => {
  const docs = await mongoose.connection
    .collection(collection)
    .find({ [field]: { $regex: `^${prefix}` } }, { projection: { [field]: 1 } })
    .toArray();

  const highest = docs.reduce((max, doc) => {
    const n = parseInt(String(doc[field]).slice(prefix.length), 10);
    return Number.isNaN(n) ? max : Math.max(max, n);
  }, start - 1);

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
