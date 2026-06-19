const mongoose = require('mongoose');

const LAHORE_AREAS = [
  'Gulberg', 'DHA Phase 1', 'DHA Phase 2', 'DHA Phase 3', 'DHA Phase 4',
  'DHA Phase 5', 'DHA Phase 6', 'DHA Phase 7', 'DHA Phase 8', 'Model Town',
  'Johar Town', 'Bahria Town', 'Garden Town', 'Faisal Town', 'Iqbal Town',
  'Township', 'Cantt', 'Mall Road', 'Anarkali', 'Old City (Androon Sheher)',
  'Shadman', 'Ichhra', 'Mozang', 'Wahdat Road', 'Multan Road', 'Ferozpur Road',
  'GT Road', 'Bedian Road', 'Raiwind Road', 'Jail Road', 'Main Boulevard',
  'Wapda Town', 'Valencia', 'EME Society', 'Askari 9', 'Askari 10', 'Askari 11',
  'Cavalry Ground', 'Sarfaraz Rafiqui Road', 'Gulshan-e-Ravi', 'Shahdara',
  'Shalimar', 'Mughalpura', 'Baghbanpura', 'Harbanspura', 'Kot Lakhpat',
  'Kahna', 'Samnabad', 'Samanabad', 'Dharampura', 'Nawankot', 'Lake City',
  'Paragon City', 'Khayaban-e-Amin', 'Sui Gas Society', 'PCSIR',
  'Punjab University (New Campus)', 'Thokar Niaz Baig', 'Ring Road', 'Other',
];

const hospitalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
      maxlength: 200,
    },
    type: {
      type: String,
      enum: ['government', 'private', 'trust', 'charity', 'clinic'],
      default: 'private',
    },
    specialties: [{ type: String, trim: true }],
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    area: {
      type: String,
      enum: LAHORE_AREAS,
      required: true,
    },
    city: { type: String, default: 'Lahore' },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
    },
    emergencyPhone: { type: String, trim: true, default: '' },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    website: { type: String, trim: true, default: '' },

    hasEmergency: { type: Boolean, default: true },
    hasICU: { type: Boolean, default: false },
    hasBloodBank: { type: Boolean, default: false },
    hasAmbulance: { type: Boolean, default: false },
    has24x7: { type: Boolean, default: false },

    bedsAvailable: { type: Number, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },

    image: { type: String, default: '' },
    description: { type: String, trim: true, maxlength: 1000, default: '' },

    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: { type: [Number] },
    },

    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

hospitalSchema.index({ location: '2dsphere' }, { sparse: true });
hospitalSchema.index({ area: 1, type: 1 });
hospitalSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Hospital', hospitalSchema);