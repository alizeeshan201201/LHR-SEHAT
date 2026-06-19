const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema(
  {
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    patientName: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      maxlength: 100,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: [true, 'Blood group is required'],
    },
    unitsNeeded: {
      type: Number,
      min: 1,
      max: 10,
      default: 1,
    },
    urgency: {
      type: String,
      enum: ['normal', 'urgent', 'critical'],
      default: 'normal',
    },

    hospitalName: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
      maxlength: 200,
    },
    hospitalAddress: {
      type: String,
      trim: true,
      default: '',
    },
    area: {
      type: String,
      trim: true,
      default: '',
    },
    wardNumber: {
      type: String,
      trim: true,
      default: '',
    },

    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
      maxlength: 100,
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      validate: {
        validator: function (v) {
          return /^(\+92|0)?[0-9]{10,11}$/.test(v.replace(/[-\s]/g, ''));
        },
        message: 'Please enter a valid phone number',
      },
    },
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    status: {
      type: String,
      enum: ['active', 'fulfilled', 'cancelled', 'expired'],
      default: 'active',
    },

    donors: [
      {
        donorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        donorName: { type: String, default: '' },
        donorPhone: { type: String, default: '' },
        donorBloodGroup: { type: String, default: '' },
        proofImage: { type: String, default: null },
        status: {
          type: String,
          enum: ['pledged', 'donated', 'verified', 'rejected'],
          default: 'pledged',
        },
        pledgedAt: { type: Date, default: Date.now },
        donatedAt: { type: Date, default: null },
        verifiedAt: { type: Date, default: null },
        verifiedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null,
        },
        adminNotes: { type: String, default: '' },
      },
    ],

    unitsFulfilled: {
      type: Number,
      default: 0,
    },
    fulfilledAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      default: function () {
        return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      },
    },
  },
  {
    timestamps: true,
  }
);

bloodRequestSchema.index({ status: 1, bloodGroup: 1 });
bloodRequestSchema.index({ requestedBy: 1, status: 1 });
bloodRequestSchema.index({ createdAt: -1 });
bloodRequestSchema.index({ expiresAt: 1 });
bloodRequestSchema.index({ 'donors.donorId': 1 });
bloodRequestSchema.index({ 'donors.status': 1 });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);