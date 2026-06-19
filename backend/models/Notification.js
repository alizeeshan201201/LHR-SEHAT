const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    type: {
      type: String,
      enum: [
        'blood_request',
        'donation_pledge',
        'donation_proof',
        'donation_verified',
        'donation_fulfilled',
        'donation_rejected',
        'money_donation_request',
        'money_donation_pledge',
        'money_donation_proof',
        'money_donation_verified',
        'money_donation_rejected',
        'money_donation_fulfilled',
        'organ_donation_request',
        'organ_donation_pledge',
        'organ_donation_verified',
        'organ_donation_rejected',
        'organ_donation_fulfilled',
        'disease_alert',
        'admin_announcement',
        'pledge_reminder',
        'donation_thankyou',
        'emergency_sos',
        'general',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    referenceModel: {
      type: String,
      enum: ['BloodRequest', 'MoneyRequest', 'OrganRequest', 'Donation', 'Pledge', null],
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);