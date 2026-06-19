const mongoose = require('mongoose');

const moneyDonationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    donationType: {
      type: String,
      enum: ['case', 'charity'],
      default: 'case',
    },

    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    patientName: {
      type: String,
      default: 'LhrSehat Charity',
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    transactionId: {
      type: String,
      required: true,
      trim: true,
    },

    screenshotUrl: {
      type: String,
      default: '',
    },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'active', 'completed'],
      default: 'pending',
    },

    impact: {
      type: String,
      default: '',
    },

    impactUrdu: {
      type: String,
      default: '',
    },

    title: {
      type: String,
      default: '',
    },

    description: {
      type: String,
      default: '',
    },

    category: {
      type: String,
      default: '',
    },

    hospital: {
      type: String,
      default: '',
    },

    contactNumber: {
      type: String,
      default: '',
    },

    targetAmount: {
      type: Number,
      default: 0,
    },

    raisedAmount: {
      type: Number,
      default: 0,
    },

    image: {
      type: String,
      default: '',
    },

    approvedAt: {
      type: Date,
    },

    rejectedReason: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MoneyDonation', moneyDonationSchema);