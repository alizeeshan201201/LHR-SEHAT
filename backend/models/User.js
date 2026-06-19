const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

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

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'doctor', 'admin'],
      default: 'user',
    },

    doctorInfo: {
      specialty: { type: String, trim: true, default: '' },
      pmcLicenseNumber: { type: String, trim: true, default: '' },
      cnicNumber: { type: String, trim: true, default: '' },
      hospitalAffiliation: { type: String, trim: true, default: '' },
      experienceYears: { type: Number, default: 0 },
      qualifications: { type: String, trim: true, default: '' },
      documents: [{ type: String }], // uploaded file paths
      isApproved: { type: Boolean, default: false },
      submittedAt: { type: Date, default: null },
      reviewedAt: { type: Date, default: null },
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      rejectionReason: { type: String, default: '' },
    },

    isBanned: { type: Boolean, default: false },
    bannedAt: { type: Date, default: null },
    bannedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    banReason: { type: String, default: '' },

    isEmailVerified: { type: Boolean, default: false },
    emailVerificationCode: { type: String, default: null },
    emailVerificationExpires: { type: Date, default: null },
    verificationAttempts: { type: Number, default: 0 },
    lastVerificationSent: { type: Date, default: null },

    profileImage: { type: String, default: null },
    phone: {
      type: String,
      default: null,
      validate: {
        validator: function (v) {
          if (!v) return true;
          return /^(\+92|0)?3[0-9]{9}$/.test(v);
        },
        message: 'Please enter valid Pakistani mobile: 03XX-XXXXXXX',
      },
    },
    dateOfBirth: { type: Date, default: null },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: undefined,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      default: undefined,
    },
    weight: {
      type: Number,
      min: [30, 'Weight seems too low'],
      max: [300, 'Weight seems too high'],
      default: null,
    },

    emergencyContacts: [
      {
        name: { type: String, required: true, trim: true, maxlength: 50 },
        phone: {
          type: String,
          required: true,
          validate: {
            validator: function (v) {
              return /^(\+92|0)?[0-9]{10,11}$/.test(v.replace(/[-\s]/g, ''));
            },
            message: 'Please enter a valid Pakistani phone number',
          },
        },
      },
    ],

    area: { type: String, enum: LAHORE_AREAS, default: undefined },
    streetAddress: { type: String, trim: true, default: '' },
    nearestLandmark: { type: String, trim: true, default: '' },
    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: {
        type: [Number],
        validate: {
          validator: function (coords) {
            if (!coords || coords.length === 0) return true;
            if (coords.length !== 2) return false;
            const [lng, lat] = coords;
            return lng >= 74.1 && lng <= 74.6 && lat >= 31.3 && lat <= 31.7;
          },
          message: 'Location must be within Lahore city limits',
        },
      },
    },

    donationStats: {
      totalDonations: { type: Number, default: 0 },
      lastDonationDate: { type: Date, default: null },
      nextEligibleDate: { type: Date, default: null },
      totalAmountDonated: { type: Number, default: 0 },
      livesImpacted: { type: Number, default: 0 },
    },

    pledgeStats: {
      totalPledges: { type: Number, default: 0 },
      fulfilledPledges: { type: Number, default: 0 },
      activePledges: { type: Number, default: 0 },
      cancelledPledges: { type: Number, default: 0 },
    },

    reliabilityScore: { type: Number, min: 0, max: 100, default: 50 },

    badges: [
      {
        name: {
          type: String,
          enum: [
            'first_donation', 'five_donations', 'ten_donations',
            'reliable_donor', 'life_saver', 'generous_donor',
            'community_hero', 'streak_3', 'streak_10', 'early_responder',
            'organ_donor', 'organ_hero', 'organ_lifesaver',
          ],
        },
        earnedAt: { type: Date, default: Date.now },
      },
    ],

    healthInfo: {
      hasChronicDisease: { type: Boolean, default: false },
      isSmoker: { type: Boolean, default: false },
      lastHealthCheckup: { type: Date, default: null },
      allergies: [{ type: String, trim: true }],
      medications: [{ type: String, trim: true }],
      isEligibleForDonation: { type: Boolean, default: true },
    },

    organPledges: {
      living: [{ type: String, enum: ['one_kidney', 'partial_liver', 'bone_marrow'] }],
      afterDeath: [
        {
          type: String,
          enum: ['heart', 'both_kidneys', 'lungs', 'corneas', 'liver', 'pancreas'],
        },
      ],
      pledgedAt: { type: Date, default: null },
      lastUpdatedAt: { type: Date, default: null },
    },

    organDonationStats: {
      totalOrgansDonated: { type: Number, default: 0 },
      organsOffered: { type: Number, default: 0 },
      organsDonatedList: [
        {
          organ: { type: String },
          donationType: { type: String, enum: ['living', 'after_death'] },
          donatedAt: { type: Date },
          verifiedAt: { type: Date },
          recipientRequestId: { type: mongoose.Schema.Types.ObjectId },
        },
      ],
    },

    notificationPreferences: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      emergencyAlerts: { type: Boolean, default: true },
    },

    language: { type: String, enum: ['en', 'ur'], default: 'en' },

    passwordResetCode: { type: String, default: null },
    passwordResetExpires: { type: Date, default: null },

    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        delete ret.password;
        delete ret.emailVerificationCode;
        delete ret.emailVerificationExpires;
        delete ret.verificationAttempts;
        delete ret.passwordResetCode;
        delete ret.passwordResetExpires;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

userSchema.index({ location: '2dsphere' }, { sparse: true });
userSchema.index({ bloodGroup: 1, area: 1 });
userSchema.index({ reliabilityScore: -1 });
userSchema.index({ 'donationStats.nextEligibleDate': 1 });
userSchema.index({ isActive: 1, isEmailVerified: 1 });
userSchema.index({ 'organPledges.living': 1 });
userSchema.index({ 'organPledges.afterDeath': 1 });
userSchema.index({ role: 1, 'doctorInfo.isApproved': 1 });
userSchema.index({ isBanned: 1 });

userSchema.virtual('age').get(function () {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birth = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
});

userSchema.virtual('canDonateBlood').get(function () {
  if (!this.donationStats.lastDonationDate) return true;
  const today = new Date();
  const nextEligible = new Date(this.donationStats.lastDonationDate);
  nextEligible.setDate(nextEligible.getDate() + 56);
  return today >= nextEligible;
});

userSchema.virtual('fullAddress').get(function () {
  const parts = [];
  if (this.streetAddress) parts.push(this.streetAddress);
  if (this.nearestLandmark) parts.push(`Near ${this.nearestLandmark}`);
  if (this.area) parts.push(this.area);
  parts.push('Lahore');
  return parts.join(', ');
});

userSchema.virtual('hasOrganPledges').get(function () {
  return (
    (this.organPledges?.living?.length || 0) > 0 ||
    (this.organPledges?.afterDeath?.length || 0) > 0
  );
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.pre('save', function (next) {
  if (
    this.isModified('donationStats.lastDonationDate') &&
    this.donationStats.lastDonationDate
  ) {
    const nextDate = new Date(this.donationStats.lastDonationDate);
    nextDate.setDate(nextDate.getDate() + 56);
    this.donationStats.nextEligibleDate = nextDate;
  }
  next();
});

userSchema.pre('save', function (next) {
  if (this.isModified('pledgeStats')) {
    const { totalPledges, fulfilledPledges } = this.pledgeStats;
    if (totalPledges > 0) {
      this.reliabilityScore = Math.round((fulfilledPledges / totalPledges) * 100);
    }
  }
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.addBadge = async function (badgeName) {
  const alreadyHas = this.badges.some((b) => b.name === badgeName);
  if (!alreadyHas) {
    this.badges.push({ name: badgeName, earnedAt: new Date() });
    await this.save();
  }
};

userSchema.methods.recordDonation = async function (amountPKR = 0) {
  this.donationStats.totalDonations += 1;
  this.donationStats.lastDonationDate = new Date();
  this.donationStats.totalAmountDonated += amountPKR;
  this.donationStats.livesImpacted += 1;

  const count = this.donationStats.totalDonations;
  if (count === 1) await this.addBadge('first_donation');
  if (count === 5) await this.addBadge('five_donations');
  if (count === 10) await this.addBadge('ten_donations');
  if (count === 20) await this.addBadge('community_hero');
  if (this.donationStats.totalAmountDonated >= 50000)
    await this.addBadge('generous_donor');

  await this.save();
};

userSchema.methods.fulfillPledge = async function () {
  this.pledgeStats.fulfilledPledges += 1;
  this.pledgeStats.activePledges = Math.max(0, this.pledgeStats.activePledges - 1);

  if (this.reliabilityScore >= 90) await this.addBadge('reliable_donor');
  if (this.pledgeStats.fulfilledPledges === 3) await this.addBadge('streak_3');
  if (this.pledgeStats.fulfilledPledges === 10) await this.addBadge('streak_10');

  await this.save();
};

module.exports = mongoose.model('User', userSchema);
module.exports.LAHORE_AREAS = LAHORE_AREAS;