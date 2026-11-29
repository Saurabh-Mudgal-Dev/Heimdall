const mongoose = require('mongoose');

const chainOfCustodySchema = new mongoose.Schema(
  {
    evidence: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evidence',
      required: true,
    },
    entries: [
      {
        action: {
          type: String,
          enum: ['ingested', 'analyzed', 'transferred', 'reviewed', 'verified', 'sealed'],
          required: true,
        },
        performedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        notes: {
          type: String,
        },
        department: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Department',
        },
      },
    ],
    currentHolder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isSealed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

chainOfCustodySchema.index({ evidence: 1 });

const ChainOfCustody = mongoose.model('ChainOfCustody', chainOfCustodySchema);

module.exports = ChainOfCustody;
