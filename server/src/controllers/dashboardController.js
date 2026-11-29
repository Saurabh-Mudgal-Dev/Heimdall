const User = require('../models/User');
const Case = require('../models/Case');
const Evidence = require('../models/Evidence');
const Department = require('../models/Department');
const WarrantRequest = require('../models/WarrantRequest');
const ForensicReport = require('../models/ForensicReport');

const toCountMap = (rows) =>
  rows.reduce((acc, row) => {
    acc[row._id || 'unknown'] = row.count;
    return acc;
  }, {});

const sumCounts = (rows) => rows.reduce((total, row) => total + row.count, 0);

const getAdminStats = async (req, res, next) => {
  try {
    const [userStats, caseStats, evidenceStats, departmentStats] = await Promise.all([
      User.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$role', count: { $sum: 1 } } }]),
      Case.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Evidence.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Department.aggregate([
        { $match: { status: 'active' } },
        { $lookup: { from: 'cases', localField: '_id', foreignField: 'department', as: 'cases' } },
        { $lookup: { from: 'users', localField: '_id', foreignField: 'department', as: 'members' } },
        { $project: { name: 1, code: 1, activeCases: { $size: '$cases' }, memberCount: { $size: '$members' } } },
        { $sort: { activeCases: -1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      message: 'Admin dashboard stats retrieved',
      data: {
        users: { total: sumCounts(userStats), byRole: toCountMap(userStats) },
        cases: { total: sumCounts(caseStats), byStatus: toCountMap(caseStats) },
        evidence: { total: sumCounts(evidenceStats), byStatus: toCountMap(evidenceStats) },
        departments: departmentStats,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getInvestigatorStats = async (req, res, next) => {
  try {
    const [caseStats, evidenceStats, pendingWarrants] = await Promise.all([
      Case.aggregate([
        { $match: { assignedInvestigators: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Evidence.aggregate([
        { $match: { addedBy: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      WarrantRequest.countDocuments({ requestedBy: req.user._id, status: 'pending' }),
    ]);

    const evidenceTotal = sumCounts(evidenceStats);
    const verified = evidenceStats.find((row) => row._id === 'verified');
    const verificationRate = evidenceTotal
      ? Number((((verified ? verified.count : 0) / evidenceTotal) * 100).toFixed(1))
      : 0;

    res.status(200).json({
      success: true,
      message: 'Investigator dashboard stats retrieved',
      data: {
        cases: { total: sumCounts(caseStats), byStatus: toCountMap(caseStats) },
        evidence: { total: evidenceTotal, byStatus: toCountMap(evidenceStats) },
        pendingWarrants,
        verificationRate,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getProsecutorStats = async (req, res, next) => {
  try {
    const [caseStats, pendingReviews, warrantQueue, approvedWarrants, reportsAwaitingReview] =
      await Promise.all([
        Case.aggregate([
          { $match: { assignedProsecutor: req.user._id } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Case.countDocuments({ assignedProsecutor: req.user._id, status: 'pending_review' }),
        WarrantRequest.countDocuments({ status: 'pending' }),
        WarrantRequest.countDocuments({ reviewedBy: req.user._id, status: 'approved' }),
        ForensicReport.countDocuments({ status: 'submitted' }),
      ]);

    res.status(200).json({
      success: true,
      message: 'Prosecutor dashboard stats retrieved',
      data: {
        assignedCases: sumCounts(caseStats),
        casesByStatus: toCountMap(caseStats),
        pendingReviews,
        warrantQueue,
        approvedWarrants,
        reportsAwaitingReview,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getAnalystStats = async (req, res, next) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [evidenceQueue, reportStats, anomalyCount, analyzedToday] = await Promise.all([
      Evidence.countDocuments({ status: { $in: ['ingested', 'under_review'] } }),
      ForensicReport.aggregate([
        { $match: { analyst: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      ForensicReport.aggregate([
        { $match: { analyst: req.user._id } },
        { $unwind: '$anomalies' },
        { $count: 'total' },
      ]),
      Evidence.countDocuments({
        status: { $in: ['verified', 'flagged'] },
        updatedAt: { $gte: startOfToday },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Analyst dashboard stats retrieved',
      data: {
        evidenceQueue,
        reports: { total: sumCounts(reportStats), byStatus: toCountMap(reportStats) },
        anomaliesFound: anomalyCount.length ? anomalyCount[0].total : 0,
        analyzedToday,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAdminStats, getInvestigatorStats, getProsecutorStats, getAnalystStats };
