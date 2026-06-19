const mongoose = require('mongoose');

const LIVING_ORGANS = ['one_kidney', 'partial_liver', 'bone_marrow'];
const AFTER_DEATH_ORGANS = [
  'heart',
  'both_kidneys',
  'lungs',
  'corneas',
  'liver',
  'pancreas',
];
const ALL_ORGANS = [...LIVING_ORGANS, ...AFTER_DEATH_ORGANS];

const organRequestSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['request', 'offer'],
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    patientName: {
      type: String,
      required: function () {
        return this.type === 'request';
      },
      trim: true,
      maxlength: 100,
    },

    organ: {
      type: String,
      enum: ALL_ORGANS,
      required: [true, 'Organ type is required'],
    },
    organCategory: {
      type: String,
      enum: ['living', 'after_death'],
      required: true,
    },

    urgency: {
      type: String,
      enum: ['urgent', 'critical', 'emergency'],
      default: 'urgent',
    },

    hospitalName: {
      type: String,
      required: function () {
        return this.type === 'request';
      },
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

    contactName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    contactPhone: {
      type: String,
      required: true,
      validate: {
        validator: function (v) {
          return /^(\+92|0)?[0-9]{10,11}$/.test(v.replace(/[-\s]/g, ''));
        },
        message: 'Please enter a valid phone number',
      },
    },

    medicalNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    doctorReference: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },

    compensation: {
      type: {
        type: String,
        enum: ['free', 'monetary', 'other'],
        default: 'free',
      },
      amount: {
        type: Number,
        default: null,
      },
      description: {
        type: String,
        trim: true,
        maxlength: 500,
        default: '',
      },
    },

    status: {
      type: String,
      enum: [
        'active',
        'matched',
        'doctor_review',
        'doctor_approved',
        'doctor_rejected',
        'donation_complete',
        'verified',
        'cancelled',
        'expired',
      ],
      default: 'active',
    },

    respondents: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        userName: { type: String, default: '' },
        userPhone: { type: String, default: '' },
        userBloodGroup: { type: String, default: '' },
        message: { type: String, trim: true, maxlength: 500, default: '' },
        status: {
          type: String,
          enum: [
            'pledged',
            'doctor_review',
            'doctor_approved',
            'doctor_rejected',
            'donation_complete',
            'verified',
            'rejected',
          ],
          default: 'pledged',
        },
        doctorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null,
        },
        doctorName: { type: String, default: '' },
        doctorNotes: { type: String, default: '' },
        doctorReviewedAt: { type: Date, default: null },
        proofImages: [{ type: String }],
        proofNotes: { type: String, default: '' },
        adminVerifiedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null,
        },
        adminNotes: { type: String, default: '' },
        adminVerifiedAt: { type: Date, default: null },
        pledgedAt: { type: Date, default: Date.now },
        completedAt: { type: Date, default: null },
        verifiedAt: { type: Date, default: null },
      },
    ],

    fulfilledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    fulfilledAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      default: function () {
        return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days for organs
      },
    },
  },
  {
    timestamps: true,
  }
);

organRequestSchema.index({ type: 1, status: 1, organ: 1 });
organRequestSchema.index({ createdBy: 1, type: 1 });
organRequestSchema.index({ status: 1, createdAt: -1 });
organRequestSchema.index({ expiresAt: 1 });
organRequestSchema.index({ 'respondents.userId': 1 });
organRequestSchema.index({ 'respondents.status': 1 });
organRequestSchema.index({ organ: 1, organCategory: 1 });

module.exports = mongoose.model('OrganRequest', organRequestSchema);
module.exports.LIVING_ORGANS = LIVING_ORGANS;
module.exports.AFTER_DEATH_ORGANS = AFTER_DEATH_ORGANS;
module.exports.ALL_ORGANS = ALL_ORGANS;