// routes/bloodDonation.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const BloodRequest = require('../models/BloodRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { auth, requireVerified, requireRole } = require('../middleware/auth');

const router = express.Router();

// ==================== CREATE BLOOD REQUEST ====================
router.post(
  '/request',
  auth,
  requireVerified,
  [
    body('patientName').trim().isLength({ min: 2, max: 100 }).withMessage('Patient name is required'),
    body('bloodGroup').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Valid blood group is required'),
    body('hospitalName').trim().isLength({ min: 2, max: 200 }).withMessage('Hospital name is required'),
    body('contactName').trim().isLength({ min: 2, max: 100 }).withMessage('Contact name is required'),
    body('contactPhone').matches(/^(\+92|0)?[0-9]{10,11}$/).withMessage('Valid phone number is required'),
    body('unitsNeeded').optional().isInt({ min: 1, max: 10 }).withMessage('Units must be 1-10'),
    body('urgency').optional().isIn(['normal', 'urgent', 'critical']).withMessage('Invalid urgency level'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const {
        patientName,
        bloodGroup,
        hospitalName,
        hospitalAddress,
        area,
        wardNumber,
        contactName,
        contactPhone,
        additionalNotes,
        unitsNeeded,
        urgency,
      } = req.body;

      const request = new BloodRequest({
        requestedBy: req.user._id,
        patientName,
        bloodGroup,
        hospitalName,
        hospitalAddress: hospitalAddress || '',
        area: area || req.user.area || '',
        wardNumber: wardNumber || '',
        contactName,
        contactPhone,
        additionalNotes: additionalNotes || '',
        unitsNeeded: unitsNeeded || 1,
        urgency: urgency || 'normal',
      });

      await request.save();

      // Send notifications to all users with matching or compatible blood group
      try {
        const compatibleGroups = getCompatibleDonors(bloodGroup);
        const eligibleUsers = await User.find({
          _id: { $ne: req.user._id },
          isActive: true,
          isEmailVerified: true,
          bloodGroup: { $in: compatibleGroups },
        }).select('_id');

        const urgencyEmoji = urgency === 'critical' ? '🆘' : urgency === 'urgent' ? '🚨' : '🩸';
        const notifications = eligibleUsers.map((u) => ({
          recipient: u._id,
          type: 'blood_request',
          title: `${urgencyEmoji} Blood Needed: ${bloodGroup}`,
          message: `${patientName} needs ${bloodGroup} blood at ${hospitalName}. ${unitsNeeded || 1} unit(s) needed.`,
          data: {
            requestId: request._id.toString(),
            bloodGroup,
            hospitalName,
            urgency: urgency || 'normal',
          },
        }));

        if (notifications.length > 0) {
          await Notification.insertMany(notifications);
        }

        console.log(`📢 Blood request notification sent to ${notifications.length} users`);
      } catch (notifError) {
        console.log('Notification send error (non-critical):', notifError.message);
      }

      res.status(201).json({
        message: 'Blood request created successfully!',
        request: {
          id: request._id,
          patientName: request.patientName,
          bloodGroup: request.bloodGroup,
          hospitalName: request.hospitalName,
          status: request.status,
          urgency: request.urgency,
          unitsNeeded: request.unitsNeeded,
          createdAt: request.createdAt,
        },
      });
    } catch (error) {
      console.error('Create blood request error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== GET ACTIVE BLOOD REQUESTS ====================
router.get('/active', auth, async (req, res) => {
  try {
    const { bloodGroup, page = 1, limit = 20 } = req.query;

    const filter = {
      status: 'active',
      expiresAt: { $gt: new Date() },
    };

    if (bloodGroup) {
      filter.bloodGroup = bloodGroup;
    }

    const requests = await BloodRequest.find(filter)
      .populate('requestedBy', 'name area profileImage')
      .sort({ urgency: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await BloodRequest.countDocuments(filter);

    const formatted = requests.map((r) => ({
      id: r._id,
      patientName: r.patientName,
      bloodGroup: r.bloodGroup,
      hospitalName: r.hospitalName,
      hospitalAddress: r.hospitalAddress,
      area: r.area,
      wardNumber: r.wardNumber,
      contactName: r.contactName,
      contactPhone: r.contactPhone,
      additionalNotes: r.additionalNotes,
      unitsNeeded: r.unitsNeeded,
      unitsFulfilled: r.unitsFulfilled,
      urgency: r.urgency,
      status: r.status,
      requestedBy: r.requestedBy
        ? {
            id: r.requestedBy._id,
            name: r.requestedBy.name,
            area: r.requestedBy.area,
            profileImage: r.requestedBy.profileImage,
          }
        : null,
      donorsCount: r.donors ? r.donors.length : 0,
      isMyRequest: r.requestedBy?._id?.toString() === req.user._id.toString(),
      hasPledged: r.donors?.some(
        (d) => d.donorId.toString() === req.user._id.toString()
      ),
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
    }));

    res.json({ requests: formatted, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Get active requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET MY REQUESTS ====================
router.get('/my-requests', auth, async (req, res) => {
  try {
    const requests = await BloodRequest.find({ requestedBy: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = requests.map((r) => ({
      id: r._id,
      patientName: r.patientName,
      bloodGroup: r.bloodGroup,
      hospitalName: r.hospitalName,
      area: r.area,
      unitsNeeded: r.unitsNeeded,
      unitsFulfilled: r.unitsFulfilled,
      urgency: r.urgency,
      status: r.status,
      donorsCount: r.donors ? r.donors.length : 0,
      verifiedDonors: r.donors ? r.donors.filter((d) => d.status === 'verified').length : 0,
      createdAt: r.createdAt,
      expiresAt: r.expiresAt,
    }));

    res.json({ requests: formatted });
  } catch (error) {
    console.error('Get my requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== PLEDGE TO DONATE ====================
router.post('/pledge/:requestId', auth, requireVerified, async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.requestId);

    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    if (request.status !== 'active') {
      return res.status(400).json({ message: 'This request is no longer active' });
    }

    if (request.requestedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot pledge to your own request' });
    }

    const alreadyPledged = request.donors.some(
      (d) => d.donorId.toString() === req.user._id.toString()
    );
    if (alreadyPledged) {
      return res.status(400).json({ message: 'You have already pledged for this request' });
    }

    request.donors.push({
      donorId: req.user._id,
      donorName: req.user.name,
      donorPhone: req.user.phone || '',
      donorBloodGroup: req.user.bloodGroup || '',
      status: 'pledged',
      pledgedAt: new Date(),
    });

    await request.save();

    // Update user pledge stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        'pledgeStats.totalPledges': 1,
        'pledgeStats.activePledges': 1,
      },
    });

    // Notify request creator
    try {
      await new Notification({
        recipient: request.requestedBy,
        type: 'donation_pledge',
        title: '🙏 New Donor Pledged!',
        message: `${req.user.name} (${req.user.bloodGroup || 'Unknown'}) has pledged to donate blood for your request.`,
        data: {
          requestId: request._id.toString(),
          donorName: req.user.name,
        },
      }).save();
    } catch (e) {
      console.log('Pledge notification error:', e.message);
    }

    res.json({ message: 'Thank you! Your pledge has been recorded.' });
  } catch (error) {
    console.error('Pledge error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== UPLOAD DONATION PROOF ====================
router.put(
  '/upload-proof/:requestId',
  auth,
  async (req, res) => {
    try {
      const { proofImage } = req.body;

      // 🔍 DEBUG LOGS
      console.log('📥 UPLOAD PROOF CALLED');
      console.log('   Request ID:', req.params.requestId);
      console.log('   User ID:', req.user._id.toString());
      console.log('   Has proofImage:', !!proofImage);
      console.log('   Image length:', proofImage ? proofImage.length : 0);
      console.log('   Image prefix:', proofImage ? proofImage.substring(0, 50) : 'NONE');

      if (!proofImage || proofImage.trim() === '') {
        return res.status(400).json({ message: 'Proof image is required' });
      }

      const request = await BloodRequest.findById(req.params.requestId);
      if (!request) {
        return res.status(404).json({ message: 'Blood request not found' });
      }

      // Find donor sub-document
      const donorEntry = request.donors.find(
        (d) => d.donorId.toString() === req.user._id.toString()
      );

      if (!donorEntry) {
        console.log(
          '❌ User has not pledged. Donors in this request:',
          request.donors.map((d) => d.donorId.toString())
        );
        return res.status(400).json({ message: 'You have not pledged for this request' });
      }

      if (donorEntry.status === 'verified') {
        return res.status(400).json({ message: 'Your donation is already verified' });
      }

      // ✅ Save proof to sub-document
      donorEntry.proofImage = proofImage;
      donorEntry.status = 'donated';
      donorEntry.donatedAt = new Date();

      // ✅ CRITICAL: Force Mongoose to detect the sub-document mutation
      request.markModified('donors');

      const saved = await request.save();

      // 🔍 DEBUG: confirm save
      const verifyDonor = saved.donors.find(
        (d) => d.donorId.toString() === req.user._id.toString()
      );
      console.log('✅ SAVED. Donor status:', verifyDonor.status);
      console.log(
        '✅ proofImage length saved:',
        verifyDonor.proofImage ? verifyDonor.proofImage.length : 0
      );

      // Notify admins (non-blocking)
      try {
        const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
        const adminNotifications = admins.map((admin) => ({
          recipient: admin._id,
          type: 'donation_proof',
          title: '📋 Donation Proof Submitted',
          message: `${req.user.name} submitted donation proof for ${request.bloodGroup} request at ${request.hospitalName}. Please verify.`,
          data: {
            requestId: request._id.toString(),
            donorId: req.user._id.toString(),
            donorName: req.user.name,
          },
        }));
        if (adminNotifications.length > 0) {
          await Notification.insertMany(adminNotifications);
        }
      } catch (e) {
        console.log('Admin notification error:', e.message);
      }

      res.json({
        message: 'Proof uploaded successfully! Awaiting admin verification.',
        donorStatus: verifyDonor.status,
      });
    } catch (error) {
      console.error('❌ Upload proof error:', error);
      res.status(500).json({ message: 'Server error: ' + error.message });
    }
  }
);

// ==================== ADMIN: VERIFY DONATION ====================
router.put(
  '/verify/:requestId/:donorId',
  auth,
  requireRole('admin'),
  async (req, res) => {
    try {
      const { action, adminNotes } = req.body; // action: 'verify' or 'reject'

      if (!['verify', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Action must be verify or reject' });
      }

      const request = await BloodRequest.findById(req.params.requestId);
      if (!request) {
        return res.status(404).json({ message: 'Blood request not found' });
      }

      const donorEntry = request.donors.find(
        (d) => d.donorId.toString() === req.params.donorId
      );
      if (!donorEntry) {
        return res.status(404).json({ message: 'Donor not found in this request' });
      }

      if (action === 'verify') {
        donorEntry.status = 'verified';
        donorEntry.verifiedAt = new Date();
        donorEntry.verifiedBy = req.user._id;
        donorEntry.adminNotes = adminNotes || '';

        request.unitsFulfilled += 1;

        if (request.unitsFulfilled >= request.unitsNeeded) {
          request.status = 'fulfilled';
          request.fulfilledAt = new Date();
        }

        request.markModified('donors');
        await request.save();

        // Update donor's profile
        const donor = await User.findById(req.params.donorId);
        if (donor) {
          donor.donationStats.totalDonations += 1;
          donor.donationStats.lastDonationDate = new Date();
          donor.donationStats.livesImpacted += 1;

          // Calculate next eligible date (90 days)
          const nextDate = new Date();
          nextDate.setDate(nextDate.getDate() + 90);
          donor.donationStats.nextEligibleDate = nextDate;

          // Update reliability score
          const totalPledges = donor.pledgeStats.totalPledges || 1;
          const fulfilled = (donor.pledgeStats.fulfilledPledges || 0) + 1;
          donor.pledgeStats.fulfilledPledges = fulfilled;
          donor.pledgeStats.activePledges = Math.max(0, (donor.pledgeStats.activePledges || 0) - 1);
          donor.reliabilityScore = Math.min(100, Math.round((fulfilled / totalPledges) * 100));

          // Badges
          const count = donor.donationStats.totalDonations;
          if (count === 1) {
            const hasBadge = donor.badges.some((b) => b.name === 'first_donation');
            if (!hasBadge) donor.badges.push({ name: 'first_donation', earnedAt: new Date() });
          }
          if (count === 5) {
            const hasBadge = donor.badges.some((b) => b.name === 'five_donations');
            if (!hasBadge) donor.badges.push({ name: 'five_donations', earnedAt: new Date() });
          }
          if (count === 10) {
            const hasBadge = donor.badges.some((b) => b.name === 'ten_donations');
            if (!hasBadge) donor.badges.push({ name: 'ten_donations', earnedAt: new Date() });
          }
          if (donor.reliabilityScore >= 90) {
            const hasBadge = donor.badges.some((b) => b.name === 'reliable_donor');
            if (!hasBadge) donor.badges.push({ name: 'reliable_donor', earnedAt: new Date() });
          }

          await donor.save();

          // Notify donor
          try {
            await new Notification({
              recipient: donor._id,
              type: 'donation_verified',
              title: '✅ Donation Verified!',
              message: `Your blood donation has been verified! Thank you for saving a life. Your reliability score is now ${donor.reliabilityScore}%.`,
              data: {
                requestId: request._id.toString(),
                reliabilityScore: donor.reliabilityScore,
                totalDonations: donor.donationStats.totalDonations,
              },
            }).save();
          } catch (e) {
            console.log('Donor notification error:', e.message);
          }
        }

        // Notify request creator
        try {
          await new Notification({
            recipient: request.requestedBy,
            type: 'donation_fulfilled',
            title: '🎉 Donation Verified!',
            message: `A donation for your ${request.bloodGroup} blood request has been verified. ${request.unitsFulfilled}/${request.unitsNeeded} units fulfilled.`,
            data: { requestId: request._id.toString() },
          }).save();
        } catch (e) {
          console.log('Requester notification error:', e.message);
        }

        res.json({
          message: 'Donation verified successfully!',
          unitsFulfilled: request.unitsFulfilled,
          unitsNeeded: request.unitsNeeded,
          requestStatus: request.status,
        });
      } else {
        // REJECT
        donorEntry.status = 'rejected';
        donorEntry.verifiedBy = req.user._id;
        donorEntry.adminNotes = adminNotes || 'Proof not sufficient';
        request.markModified('donors');
        await request.save();

        // Notify donor about rejection
        try {
          await new Notification({
            recipient: donorEntry.donorId,
            type: 'donation_rejected',
            title: '❌ Donation Proof Rejected',
            message: `Your donation proof was not accepted. Reason: ${adminNotes || 'Proof not sufficient'}. Please upload a clear photo.`,
            data: { requestId: request._id.toString() },
          }).save();
        } catch (e) {
          console.log('Reject notification error:', e.message);
        }

        res.json({ message: 'Donation proof rejected.' });
      }
    } catch (error) {
      console.error('Verify donation error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ==================== ADMIN: GET PENDING VERIFICATIONS ====================
router.get('/pending-verifications', auth, requireRole('admin'), async (req, res) => {
  try {
    const requests = await BloodRequest.find({
      'donors.status': 'donated',
    })
      .populate('requestedBy', 'name area')
      .populate('donors.donorId', 'name bloodGroup phone profileImage reliabilityScore')
      .sort({ 'donors.donatedAt': -1 })
      .lean();

    const pending = [];
    requests.forEach((r) => {
      r.donors.forEach((d) => {
        if (d.status === 'donated') {
          pending.push({
            requestId: r._id,
            patientName: r.patientName,
            bloodGroup: r.bloodGroup,
            hospitalName: r.hospitalName,
            requestedBy: r.requestedBy,
            donor: {
              id: d.donorId?._id || d.donorId,
              name: d.donorId?.name || d.donorName,
              bloodGroup: d.donorId?.bloodGroup || d.donorBloodGroup,
              phone: d.donorId?.phone || d.donorPhone,
              profileImage: d.donorId?.profileImage || null,
              reliabilityScore: d.donorId?.reliabilityScore || 0,
            },
            proofImage: d.proofImage,
            donatedAt: d.donatedAt,
            pledgedAt: d.pledgedAt,
          });
        }
      });
    });

    res.json({ pending, total: pending.length });
  } catch (error) {
    console.error('Get pending verifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET COMPLETED REQUESTS ====================
router.get('/completed', auth, async (req, res) => {
  try {
    const requests = await BloodRequest.find({
      status: 'fulfilled',
    })
      .populate('requestedBy', 'name area profileImage')
      .sort({ fulfilledAt: -1 })
      .limit(50)
      .lean();

    const formatted = requests.map((r) => ({
      id: r._id,
      patientName: r.patientName,
      bloodGroup: r.bloodGroup,
      hospitalName: r.hospitalName,
      area: r.area,
      unitsNeeded: r.unitsNeeded,
      unitsFulfilled: r.unitsFulfilled,
      requestedBy: r.requestedBy
        ? { name: r.requestedBy.name, area: r.requestedBy.area }
        : null,
      donorsCount: r.donors ? r.donors.filter((d) => d.status === 'verified').length : 0,
      fulfilledAt: r.fulfilledAt,
      createdAt: r.createdAt,
    }));

    res.json({ requests: formatted });
  } catch (error) {
    console.error('Get completed requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== CANCEL MY REQUEST ====================
router.put('/cancel/:requestId', auth, async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.requestId);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.requestedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (request.status !== 'active') {
      return res.status(400).json({ message: 'Only active requests can be cancelled' });
    }

    request.status = 'cancelled';
    await request.save();

    res.json({ message: 'Request cancelled successfully' });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET SINGLE REQUEST DETAILS ====================
router.get('/request/:requestId', auth, async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.requestId)
      .populate('requestedBy', 'name area profileImage phone')
      .populate('donors.donorId', 'name bloodGroup phone profileImage reliabilityScore')
      .lean();

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const isOwner = request.requestedBy?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    res.json({
      request: {
        id: request._id,
        patientName: request.patientName,
        bloodGroup: request.bloodGroup,
        hospitalName: request.hospitalName,
        hospitalAddress: request.hospitalAddress,
        area: request.area,
        wardNumber: request.wardNumber,
        contactName: isOwner || isAdmin ? request.contactName : undefined,
        contactPhone: isOwner || isAdmin ? request.contactPhone : undefined,
        additionalNotes: request.additionalNotes,
        unitsNeeded: request.unitsNeeded,
        unitsFulfilled: request.unitsFulfilled,
        urgency: request.urgency,
        status: request.status,
        requestedBy: request.requestedBy
          ? {
              id: request.requestedBy._id,
              name: request.requestedBy.name,
              area: request.requestedBy.area,
              profileImage: request.requestedBy.profileImage,
            }
          : null,
        donors: (isOwner || isAdmin)
          ? request.donors.map((d) => ({
              id: d.donorId?._id || d.donorId,
              name: d.donorId?.name || d.donorName,
              bloodGroup: d.donorId?.bloodGroup || d.donorBloodGroup,
              phone: d.donorId?.phone || d.donorPhone,
              profileImage: d.donorId?.profileImage || null,
              reliabilityScore: d.donorId?.reliabilityScore || 0,
              status: d.status,
              proofImage: d.proofImage,
              pledgedAt: d.pledgedAt,
              donatedAt: d.donatedAt,
              verifiedAt: d.verifiedAt,
            }))
          : undefined,
        donorsCount: request.donors?.length || 0,
        isMyRequest: isOwner,
        hasPledged: request.donors?.some(
          (d) =>
            d.donorId?.toString() === req.user._id.toString() ||
            d.donorId?._id?.toString() === req.user._id.toString()
        ),
        myDonorStatus: request.donors?.find(
          (d) =>
            d.donorId?.toString() === req.user._id.toString() ||
            d.donorId?._id?.toString() === req.user._id.toString()
        )?.status || null,
        createdAt: request.createdAt,
        expiresAt: request.expiresAt,
        fulfilledAt: request.fulfilledAt,
      },
    });
  } catch (error) {
    console.error('Get request details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== HELPER: Compatible Blood Groups ====================
function getCompatibleDonors(neededGroup) {
  const compatibility = {
    'A+': ['A+', 'A-', 'O+', 'O-'],
    'A-': ['A-', 'O-'],
    'B+': ['B+', 'B-', 'O+', 'O-'],
    'B-': ['B-', 'O-'],
    'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    'AB-': ['A-', 'B-', 'AB-', 'O-'],
    'O+': ['O+', 'O-'],
    'O-': ['O-'],
  };
  return compatibility[neededGroup] || [neededGroup];
}

module.exports = router;