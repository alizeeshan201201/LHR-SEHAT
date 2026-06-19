const mongoose = require('mongoose');

const symptomHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    symptoms: [{ type: String, required: true }],

    predictions: [
      {
        condition: { type: String },
        confidence_percent: { type: Number },
        confidence: { type: Number },
      },
    ],

    isEmergency: { type: Boolean, default: false },
    emergencyMessage: { type: String, default: '' },
    matchedRedFlags: [{ type: String }],

    warning: { type: String, default: '' },
    unknownSymptoms: [{ type: String }],

    topPrediction: { type: String, default: '' },
    topConfidence: { type: Number, default: 0 },

    hasFeedback: { type: Boolean, default: false },
    feedbackId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ModelFeedback',
      default: null,
    },
  },
  { timestamps: true }
);

symptomHistorySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('SymptomHistory', symptomHistorySchema);