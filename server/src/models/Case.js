const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema(
  {
    caseNumber: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Case title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Case description is required'],
    },
    status: {
      type: String,
      enum: ['open', 'under_investigation', 'pending_review', 'closed', 'archived'],
      default: 'open',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    category: {
      type: String,
      enum: ['cybercrime', 'fraud', 'homicide', 'narcotics', 'theft', 'forensics', 'other'],
      required: [true, 'Case category is required'],
    },
    assignedInvestigators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    assignedProsecutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Case department is required'],
    },
    evidence: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Evidence',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    closedAt: {
      type: Date,
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

caseSchema.index({ status: 1 });
caseSchema.index({ priority: 1 });
caseSchema.index({ department: 1 });
caseSchema.index({ assignedInvestigators: 1 });

const Case = mongoose.model('Case', caseSchema);

module.exports = Case;
