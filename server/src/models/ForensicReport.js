const mongoose = require('mongoose');

const forensicReportSchema = new mongoose.Schema(
  {
    reportId: {
      type: String,
      required: true,
      unique: true,
    },
    evidence: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evidence',
      required: true,
    },
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
    },
    analyst: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    findings: {
      type: String,
      required: [true, 'Findings are required'],
    },
    methodology: {
      type: String,
    },
    conclusion: {
      type: String,
      enum: ['genuine', 'tampered', 'inconclusive', 'requires_further_analysis'],
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      required: true,
    },
    anomalies: [
      {
        description: { type: String, required: true },
        severity: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical'],
          required: true,
        },
      },
    ],
    status: {
      type: String,
      enum: ['draft', 'submitted', 'reviewed', 'approved'],
      default: 'draft',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewNotes: {
      type: String,
    },
  },
  { timestamps: true }
);

const ForensicReport = mongoose.model('ForensicReport', forensicReportSchema);

module.exports = ForensicReport;
