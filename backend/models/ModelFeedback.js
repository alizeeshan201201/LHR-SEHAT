const mongoose = require('mongoose');

const modelFeedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    historyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SymptomHistory',
      required: true,
    },

    symptoms: [{ type: String }],

    predictedDisease: { type: String, required: true },
    predictedConfidence: { type: Number, default: 0 },

    isCorrect: { type: Boolean, required: true },

    actualDisease: { type: String, default: '' },

    medicalReportImage: { type: String, default: '' },

    userNotes: { type: String, default: '', maxlength: 1000 },

    adminReviewed: { type: Boolean, default: false },
    adminNotes: { type: String, default: '' },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

modelFeedbackSchema.index({ userId: 1, createdAt: -1 });
modelFeedbackSchema.index({ isCorrect: 1 });

module.exports = mongoose.model('ModelFeedback', modelFeedbackSchema);