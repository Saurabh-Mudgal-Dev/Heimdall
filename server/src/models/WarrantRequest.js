const mongoose = require('mongoose');

const warrantRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      required: true,
      unique: true,
    },
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['search', 'seizure', 'surveillance', 'arrest', 'subpoena'],
      required: true,
    },
    justification: {
      type: String,
      required: [true, 'Justification is required'],
      minlength: 20,
    },
    targetDescription: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'denied', 'expired'],
      default: 'pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewNotes: {
      type: String,
    },
    urgency: {
      type: String,
      enum: ['routine', 'urgent', 'emergency'],
      default: 'routine',
    },
    validUntil: {
      type: Date,
    },
  },
  { timestamps: true }
);

const WarrantRequest = mongoose.model('WarrantRequest', warrantRequestSchema);

module.exports = WarrantRequest;
