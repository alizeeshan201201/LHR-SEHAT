const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth, requireVerified } = require('../middleware/auth');
const {
  generateVerificationCode,
  sendVerificationEmail,
} = require('../utils/sendEmail');

const router = express.Router();

// ==================== HELPER: Generate JWT Token ====================
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// ==================== HELPER: Format user for response ====================
const formatUserResponse = (user) => {
  if (!user) return null;

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isEmailVerified: user.isEmailVerified,

    // Profile
    profileImage: user.profileImage || null,
    phone: user.phone || null,
    dateOfBirth: user.dateOfBirth || null,
    gender: user.gender || null,
    bloodGroup: user.bloodGroup || null,
    weight: user.weight || null,
    age: user.age || null,

    // Doctor
    doctorInfo: user.doctorInfo || null,
    isBanned: user.isBanned || false,

    // Emergency Contacts
    emergencyContacts: user.emergencyContacts || [],

    // Lahore Location
    area: user.area || null,
    streetAddress: user.streetAddress || '',
    nearestLandmark: user.nearestLandmark || '',
    fullAddress: user.fullAddress || 'Lahore',
    location: user.location || null,

    // Stats
    donationStats: user.donationStats || {
      totalDonations: 0,
      lastDonationDate: null,
      nextEligibleDate: null,
      totalAmountDonated: 0,
      livesImpacted: 0,
    },
    pledgeStats: user.pledgeStats || {
      totalPledges: 0,
      fulfilledPledges: 0,
      activePledges: 0,
      cancelledPledges: 0,
    },
    reliabilityScore: user.reliabilityScore || 50,
    badges: user.badges || [],

    // Health
    healthInfo: user.healthInfo || {
      hasChronicDisease: false,
      isSmoker: false,
      lastHealthCheckup: null,
      allergies: [],
      medications: [],
      isEligibleForDonation: true,
    },
    canDonateBlood:
      user.canDonateBlood !== undefined ? user.canDonateBlood : true,

    // Preferences
    notificationPreferences: user.notificationPreferences || {
      email: true,
      sms: true,
      push: true,
      emergencyAlerts: true,
    },
    language: user.language || 'en',

    // Meta
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// ==================== SIGN UP ====================
router.post(
  '/signup',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['user', 'doctor']).withMessage('Invalid role'),
    body('phone').optional({ nullable: true, checkFalsy: true })
      .matches(/^(\+92|0)?3[0-9]{9}$/).withMessage('Please enter valid Pakistani mobile'),
    body('bloodGroup').optional({ nullable: true, checkFalsy: true })
      .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Invalid blood group'),
    body('area').optional({ nullable: true, checkFalsy: true }).trim(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0].msg,
          errors: errors.array(),
        });
      }

      const {
        name, email, password, role, phone, bloodGroup, area,
        // Doctor fields:
        specialty, pmcLicenseNumber, cnicNumber, hospitalAffiliation,
        experienceYears, qualifications, documents,
      } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const verificationCode = generateVerificationCode();
      const verificationExpires = new Date(Date.now() + 10 * 60 * 1000);

      const userData = {
        name,
        email,
        password,
        role: role || 'user',
        isEmailVerified: false,
        emailVerificationCode: verificationCode,
        emailVerificationExpires: verificationExpires,
        lastVerificationSent: new Date(),
      };

      if (phone && phone.trim()) userData.phone = phone.trim();
      if (bloodGroup && bloodGroup.trim()) userData.bloodGroup = bloodGroup.trim();
      if (area && area.trim()) userData.area = area.trim();

      // Doctor application info
      if (role === 'doctor') {
        userData.doctorInfo = {
          specialty: specialty || '',
          pmcLicenseNumber: pmcLicenseNumber || '',
          cnicNumber: cnicNumber || '',
          hospitalAffiliation: hospitalAffiliation || '',
          experienceYears: experienceYears || 0,
          qualifications: qualifications || '',
          documents: Array.isArray(documents) ? documents : [],
          isApproved: false,
          submittedAt: new Date(),
        };
      }

      const user = new User(userData);

      try {
        await user.save();
      } catch (saveError) {
        if (saveError.code === 11000) {
          const field = Object.keys(saveError.keyPattern)[0];
          return res.status(400).json({
            message: `${field} is already registered with another account`,
          });
        }
        if (saveError.name === 'ValidationError') {
          const firstError = Object.values(saveError.errors)[0];
          return res.status(400).json({ message: firstError.message });
        }
        throw saveError;
      }

      let emailSent = false;
      try {
        const emailResult = await sendVerificationEmail(email, name, verificationCode);
        emailSent = emailResult.success;
      } catch (emailError) {
        emailSent = false;
      }

      const token = generateToken(user._id);

      res.status(201).json({
        message: role === 'doctor'
          ? 'Account created! Awaiting admin approval. Verify your email first.'
          : 'Account created! Verification code sent to your email.',
        token,
        user: formatUserResponse(user),
        emailSent,
      });
    } catch (error) {
      console.error('SIGNUP ERROR:', error.message);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== VERIFY EMAIL ====================
router.post(
  '/verify-email',
  auth,
  [
    body('code')
      .trim()
      .isLength({ min: 6, max: 6 })
      .withMessage('Verification code must be 6 digits')
      .isNumeric()
      .withMessage('Verification code must be numeric'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0].msg,
        });
      }

      const { code } = req.body;
      const user = await User.findById(req.user._id);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (user.isEmailVerified) {
        return res.status(400).json({ message: 'Email is already verified' });
      }

      if (user.verificationAttempts >= 5) {
        return res.status(429).json({
          message: 'Too many failed attempts. Please request a new code.',
          maxAttemptsReached: true,
        });
      }

      if (!user.emailVerificationCode || !user.emailVerificationExpires) {
        return res.status(400).json({
          message: 'No verification code found. Please request a new one.',
        });
      }

      if (new Date() > user.emailVerificationExpires) {
        return res.status(400).json({
          message: 'Verification code has expired. Please request a new one.',
          expired: true,
        });
      }

      if (user.emailVerificationCode !== code) {
        user.verificationAttempts += 1;
        await user.save();

        const remainingAttempts = 5 - user.verificationAttempts;
        return res.status(400).json({
          message: `Invalid verification code. ${remainingAttempts} attempts remaining.`,
          remainingAttempts,
        });
      }

      user.isEmailVerified = true;
      user.emailVerificationCode = null;
      user.emailVerificationExpires = null;
      user.verificationAttempts = 0;
      await user.save();

      res.json({
        message: 'Email verified successfully! Welcome to LhrSehat! 🏥',
        user: formatUserResponse(user),
      });
    } catch (error) {
      console.error('Verify email error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== RESEND VERIFICATION CODE ====================
router.post('/resend-code', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ message: 'Email is already verified' });
    }

    if (user.lastVerificationSent) {
      const timeSinceLastSent =
        Date.now() - new Date(user.lastVerificationSent).getTime();
      const oneMinute = 60 * 1000;

      if (timeSinceLastSent < oneMinute) {
        const waitSeconds = Math.ceil(
          (oneMinute - timeSinceLastSent) / 1000
        );
        return res.status(429).json({
          message: `Please wait ${waitSeconds} seconds before requesting a new code`,
          waitSeconds,
        });
      }
    }

    const verificationCode = generateVerificationCode();
    const verificationExpires = new Date(Date.now() + 10 * 60 * 1000);

    user.emailVerificationCode = verificationCode;
    user.emailVerificationExpires = verificationExpires;
    user.verificationAttempts = 0;
    user.lastVerificationSent = new Date();
    await user.save();

    const emailResult = await sendVerificationEmail(
      user.email,
      user.name,
      verificationCode
    );

    if (emailResult.success) {
      res.json({
        message: 'New verification code sent to your email!',
        email: user.email,
      });
    } else {
      res
        .status(500)
        .json({ message: 'Failed to send email. Please try again.' });
    }
  } catch (error) {
    console.error('Resend code error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ==================== UPDATE EMAIL ====================
router.post(
  '/update-email',
  auth,
  [
    body('newEmail')
      .isEmail()
      .withMessage('Please enter a valid email')
      .normalizeEmail(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0].msg,
        });
      }

      const { newEmail } = req.body;
      const user = await User.findById(req.user._id);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (user.isEmailVerified) {
        return res.status(400).json({
          message:
            'Email is already verified. Cannot change email at this stage.',
        });
      }

      const existingUser = await User.findOne({
        email: newEmail,
        _id: { $ne: user._id },
      });
      if (existingUser) {
        return res
          .status(400)
          .json({ message: 'This email is already registered' });
      }

      const verificationCode = generateVerificationCode();
      const verificationExpires = new Date(Date.now() + 10 * 60 * 1000);

      user.email = newEmail;
      user.emailVerificationCode = verificationCode;
      user.emailVerificationExpires = verificationExpires;
      user.verificationAttempts = 0;
      user.lastVerificationSent = new Date();
      await user.save();

      const emailResult = await sendVerificationEmail(
        newEmail,
        user.name,
        verificationCode
      );

      res.json({
        message: 'Email updated! New verification code sent.',
        user: formatUserResponse(user),
        emailSent: emailResult.success,
      });
    } catch (error) {
      console.error('Update email error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== LOGIN ====================
router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .withMessage('Please enter a valid email')
      .normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0].msg,
        });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ email }).select('+password');

      if (!user) {
        return res
          .status(400)
          .json({ message: 'Invalid email or password' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res
          .status(400)
          .json({ message: 'Invalid email or password' });
      }

      if (!user.isActive) {
        return res
          .status(403)
          .json({ message: 'Your account has been deactivated' });
      }

      const token = generateToken(user._id);

      let emailSent = false;
      if (!user.isEmailVerified) {
        const verificationCode = generateVerificationCode();
        const verificationExpires = new Date(Date.now() + 10 * 60 * 1000);

        user.emailVerificationCode = verificationCode;
        user.emailVerificationExpires = verificationExpires;
        user.verificationAttempts = 0;
        user.lastVerificationSent = new Date();
        await user.save();

        try {
          const emailResult = await sendVerificationEmail(
            user.email,
            user.name,
            verificationCode
          );
          emailSent = emailResult.success;
        } catch (emailError) {
          console.error('Login email send error:', emailError.message);
          emailSent = false;
        }
      }

      res.json({
        message: user.isEmailVerified
          ? 'Login successful!'
          : 'Login successful! Please verify your email.',
        token,
        user: formatUserResponse(user),
        emailSent,
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== GET PROFILE ====================
router.get('/profile', auth, async (req, res) => {
  try {
    res.json({
      user: formatUserResponse(req.user),
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== UPDATE PROFILE ====================
router.put(
  '/profile',
  auth,
  requireVerified,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be 2-50 characters'),
    body('phone')
      .optional({ nullable: true, checkFalsy: true })
      .matches(/^(\+92|0)?3[0-9]{9}$/)
      .withMessage('Please enter valid Pakistani mobile'),
    body('bloodGroup')
      .optional({ nullable: true, checkFalsy: true })
      .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
      .withMessage('Invalid blood group'),
    body('gender')
      .optional({ nullable: true, checkFalsy: true })
      .isIn(['male', 'female', 'other'])
      .withMessage('Invalid gender'),
    body('weight')
      .optional({ nullable: true, checkFalsy: true })
      .isFloat({ min: 30, max: 300 })
      .withMessage('Weight must be 30-300 kg'),
    body('language')
      .optional()
      .isIn(['en', 'ur'])
      .withMessage('Language must be en or ur'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0].msg,
          errors: errors.array(),
        });
      }

      const allowedFields = [
        'name',
        'phone',
        'dateOfBirth',
        'gender',
        'bloodGroup',
        'weight',
        'profileImage',
        'area',
        'streetAddress',
        'nearestLandmark',
        'language',
      ];

      const updates = {};
      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      });

      if (req.body.notificationPreferences) {
        const allowed = ['email', 'sms', 'push', 'emergencyAlerts'];
        updates.notificationPreferences = {};
        allowed.forEach((key) => {
          if (req.body.notificationPreferences[key] !== undefined) {
            updates.notificationPreferences[key] =
              req.body.notificationPreferences[key];
          }
        });
      }

      if (req.body.healthInfo) {
        const allowed = [
          'hasChronicDisease',
          'isSmoker',
          'lastHealthCheckup',
          'allergies',
          'medications',
          'isEligibleForDonation',
        ];
        updates.healthInfo = {};
        allowed.forEach((key) => {
          if (req.body.healthInfo[key] !== undefined) {
            updates.healthInfo[key] = req.body.healthInfo[key];
          }
        });
      }

      if (req.body.latitude && req.body.longitude) {
        const lat = parseFloat(req.body.latitude);
        const lng = parseFloat(req.body.longitude);

        if (lng >= 74.1 && lng <= 74.6 && lat >= 31.3 && lat <= 31.7) {
          updates.location = {
            type: 'Point',
            coordinates: [lng, lat],
          };
        } else {
          return res.status(400).json({
            message: 'Location must be within Lahore city limits',
          });
        }
      }

      const user = await User.findByIdAndUpdate(
        req.user._id,
        { $set: updates },
        { new: true, runValidators: true }
      );

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        message: 'Profile updated successfully!',
        user: formatUserResponse(user),
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== CHANGE PASSWORD ====================
router.put(
  '/change-password',
  auth,
  [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { currentPassword, newPassword } = req.body;

      const user = await User.findById(req.user._id).select('+password');
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res
          .status(400)
          .json({ message: 'Current password is incorrect' });
      }

      if (currentPassword === newPassword) {
        return res.status(400).json({
          message: 'New password must be different from current password',
        });
      }

      user.password = newPassword;
      await user.save();

      res.json({ message: 'Password changed successfully!' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== UPDATE EMERGENCY CONTACTS ====================
router.put('/emergency-contacts', auth, async (req, res) => {
  try {
    const { emergencyContacts } = req.body;

    if (!Array.isArray(emergencyContacts)) {
      return res
        .status(400)
        .json({ message: 'Emergency contacts must be an array' });
    }

    if (emergencyContacts.length > 3) {
      return res
        .status(400)
        .json({ message: 'Maximum 3 emergency contacts allowed' });
    }

    for (const contact of emergencyContacts) {
      if (!contact.name || !contact.phone) {
        return res
          .status(400)
          .json({ message: 'Each contact must have name and phone' });
      }
      if (contact.name.length > 50) {
        return res
          .status(400)
          .json({ message: 'Contact name must be under 50 characters' });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { emergencyContacts },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Emergency contacts updated successfully!',
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Update emergency contacts error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ==================== UPLOAD PROFILE IMAGE (base64) ====================
router.put('/profile-image', auth, async (req, res) => {
  try {
    const { profileImage } = req.body;

    if (!profileImage) {
      return res.status(400).json({ message: 'No image provided' });
    }

    if (!profileImage.startsWith('data:image/')) {
      return res.status(400).json({ message: 'Invalid image format' });
    }

    if (profileImage.length > 2 * 1024 * 1024) {
      return res
        .status(400)
        .json({ message: 'Image is too large. Please use a smaller image.' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile image updated successfully!',
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error('Upload profile image error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ==================== VERIFY TOKEN ====================
router.get('/verify', auth, async (req, res) => {
  try {
    res.json({
      valid: true,
      user: formatUserResponse(req.user),
    });
  } catch (error) {
    res.status(401).json({ valid: false });
  }
});

module.exports = router;