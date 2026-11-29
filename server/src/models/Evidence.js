const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema(
  {
    evidenceId: {
      type: String,
      required: true,
      unique: true,
    },
    type: {
      type: String,
      enum: ['document', 'image', 'video', 'audio', 'text', 'binary', 'article'],
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Evidence title is required'],
      trim: true,
    },
    description: {
      type: String,
    },
    source: {
      type: String,
      enum: ['web_ingest', 'manual_upload', 'case_import', 'api_intake', 'bulk_ingest'],
      required: true,
    },
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
    },
    sha256Hash: {
      type: String,
    },
    md5Hash: {
      type: String,
    },
    fileSize: {
      type: String,
    },
    mimeType: {
      type: String,
    },
    status: {
      type: String,
      enum: ['ingested', 'under_review', 'verified', 'flagged', 'rejected'],
      default: 'ingested',
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    annotations: [
      {
        text: { type: String, required: true },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        addedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

evidenceSchema.index({ status: 1 });
evidenceSchema.index({ case: 1 });
evidenceSchema.index({ type: 1 });

const Evidence = mongoose.model('Evidence', evidenceSchema);

module.exports = Evidence;
