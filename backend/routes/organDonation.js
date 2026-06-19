// routes/organDonation.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const OrganRequest = require('../models/OrganRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { auth, requireVerified, requireRole } = require('../middleware/auth');

const {
  LIVING_ORGANS,
  AFTER_DEATH_ORGANS,
  ALL_ORGANS,
} = require('../models/OrganRequest');

const router = express.Router();

// ==================== SAVE / UPDATE ORGAN PLEDGES (Profile) ====================
router.put(
  '/pledges',
  auth,
  requireVerified,
  [
    body('living').optional().isArray().withMessage('Living must be an array'),
    body('afterDeath').optional().isArray().withMessage('After-death must be an array'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { living = [], afterDeath = [] } = req.body;

      const validLiving = living.filter((o) => LIVING_ORGANS.includes(o));
      const validAfterDeath = afterDeath.filter((o) => AFTER_DEATH_ORGANS.includes(o));

      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const isFirstPledge =
        !user.organPledges?.living?.length && !user.organPledges?.afterDeath?.length;

      user.organPledges = {
        living: validLiving,
        afterDeath: validAfterDeath,
        pledgedAt: user.organPledges?.pledgedAt || new Date(),
        lastUpdatedAt: new Date(),
      };

      await user.save();

      if (isFirstPledge && (validLiving.length > 0 || validAfterDeath.length > 0)) {
        await user.addBadge('organ_donor');
      }

      res.json({
        message: 'Organ pledges updated successfully!',
        organPledges: user.organPledges,
      });
    } catch (error) {
      console.error('Update organ pledges error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ==================== GET MY ORGAN PLEDGES ====================
router.get('/pledges', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('organPledges organDonationStats');
    res.json({
      organPledges: user?.organPledges || { living: [], afterDeath: [] },
      organDonationStats: user?.organDonationStats || {
        totalOrgansDonated: 0,
        organsOffered: 0,
        organsDonatedList: [],
      },
    });
  } catch (error) {
    console.error('Get organ pledges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== CREATE ORGAN REQUEST ====================
// FIX: Now notifies ALL users (like blood donation), not just pledged donors
router.post(
  '/request',
  auth,
  requireVerified,
  [
    body('patientName').trim().isLength({ min: 2, max: 100 }).withMessage('Patient name is required'),
    body('organ').isIn(ALL_ORGANS).withMessage('Valid organ type is required'),
    body('organCategory').isIn(['living', 'after_death']).withMessage('Valid organ category is required'),
    body('hospitalName').trim().isLength({ min: 2, max: 200 }).withMessage('Hospital name is required'),
    body('contactName').trim().isLength({ min: 2, max: 100 }).withMessage('Contact name is required'),
    body('contactPhone').matches(/^(\+92|0)?[0-9]{10,11}$/).withMessage('Valid phone number is required'),
    body('urgency').optional().isIn(['urgent', 'critical', 'emergency']).withMessage('Invalid urgency level'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const {
        patientName, organ, organCategory, hospitalName, hospitalAddress,
        contactName, contactPhone, urgency, medicalNotes, doctorReference,
      } = req.body;

      if (organCategory === 'living' && !LIVING_ORGANS.includes(organ)) {
        return res.status(400).json({ message: 'This organ cannot be donated while living' });
      }
      if (organCategory === 'after_death' && !AFTER_DEATH_ORGANS.includes(organ)) {
        return res.status(400).json({ message: 'Invalid organ for after-death category' });
      }

      const request = new OrganRequest({
        type: 'request',
        createdBy: req.user._id,
        patientName,
        organ,
        organCategory,
        hospitalName,
        hospitalAddress: hospitalAddress || '',
        area: req.user.area || '',
        contactName,
        contactPhone,
        urgency: urgency || 'urgent',
        medicalNotes: medicalNotes || '',
        doctorReference: doctorReference || '',
      });

      await request.save();

      // ===== FIX: Send notifications to ALL verified users (like blood donation does) =====
      try {
        const urgencyEmoji = urgency === 'emergency' ? '🆘' : urgency === 'critical' ? '🚨' : '⚠️';
        const organName = getOrganDisplayName(organ);

        // Get users who have pledged this specific organ
        const pledgeField = organCategory === 'living' ? 'organPledges.living' : 'organPledges.afterDeath';
        const pledgedUsers = await User.find({
          _id: { $ne: req.user._id },
          isActive: true,
          isEmailVerified: true,
          [pledgeField]: organ,
        }).select('_id');

        const pledgedUserIds = pledgedUsers.map((u) => u._id.toString());

        // Send SPECIAL notification to pledged donors
        const pledgedNotifications = pledgedUsers.map((u) => ({
          recipient: u._id,
          type: 'organ_request',
          title: `${urgencyEmoji} ${organName} Needed - You Pledged!`,
          message: `${patientName} urgently needs a ${organName} at ${hospitalName}. You have pledged this organ. Please consider helping!`,
          data: {
            requestId: request._id.toString(),
            organ,
            organCategory,
            urgency: urgency || 'urgent',
            isPledgedDonor: true,
          },
        }));

        if (pledgedNotifications.length > 0) {
          await Notification.insertMany(pledgedNotifications);
        }

        // Send GENERAL notification to ALL other verified users (excluding pledged + creator)
        const allOtherUsers = await User.find({
          _id: { $ne: req.user._id, $nin: pledgedUsers.map((u) => u._id) },
          isActive: true,
          isEmailVerified: true,
        }).select('_id');

        const generalNotifications = allOtherUsers.map((u) => ({
          recipient: u._id,
          type: 'organ_request',
          title: `${urgencyEmoji} Organ Needed: ${organName}`,
          message: `${patientName} needs a ${organName} at ${hospitalName}. ${
            (urgency || 'urgent') === 'emergency'
              ? 'This is an EMERGENCY!'
              : (urgency || 'urgent') === 'critical'
              ? 'This is CRITICAL!'
              : 'Can you help or know someone who can?'
          }`,
          data: {
            requestId: request._id.toString(),
            organ,
            organCategory,
            urgency: urgency || 'urgent',
            isPledgedDonor: false,
          },
        }));

        if (generalNotifications.length > 0) {
          await Notification.insertMany(generalNotifications);
        }

        console.log(`📢 Organ request: ${pledgedNotifications.length} pledged + ${generalNotifications.length} general = ${pledgedNotifications.length + generalNotifications.length} total notifications`);
      } catch (notifError) {
        console.log('Organ request notification error (non-critical):', notifError.message);
      }

      res.status(201).json({
        message: 'Organ request created successfully!',
        request: {
          id: request._id,
          type: request.type,
          patientName: request.patientName,
          organ: request.organ,
          organCategory: request.organCategory,
          hospitalName: request.hospitalName,
          urgency: request.urgency,
          status: request.status,
          createdAt: request.createdAt,
        },
      });
    } catch (error) {
      console.error('Create organ request error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== CREATE ORGAN OFFER ====================
// Already sends to all users - keeping this working correctly
router.post(
  '/offer',
  auth,
  requireVerified,
  [
    body('organ').isIn(ALL_ORGANS).withMessage('Valid organ type is required'),
    body('organCategory').isIn(['living', 'after_death']).withMessage('Valid organ category is required'),
    body('contactName').trim().isLength({ min: 2, max: 100 }).withMessage('Contact name is required'),
    body('contactPhone').matches(/^(\+92|0)?[0-9]{10,11}$/).withMessage('Valid phone number is required'),
    body('compensationType').optional().isIn(['free', 'monetary', 'other']).withMessage('Invalid compensation type'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const {
        organ, organCategory, contactName, contactPhone, medicalNotes,
        compensationType, compensationAmount, compensationDescription,
      } = req.body;

      if (organCategory === 'living' && !LIVING_ORGANS.includes(organ)) {
        return res.status(400).json({ message: 'This organ cannot be donated while living' });
      }
      if (organCategory === 'after_death' && !AFTER_DEATH_ORGANS.includes(organ)) {
        return res.status(400).json({ message: 'Invalid organ for after-death category' });
      }

      const offer = new OrganRequest({
        type: 'offer',
        createdBy: req.user._id,
        organ,
        organCategory,
        area: req.user.area || '',
        contactName,
        contactPhone,
        medicalNotes: medicalNotes || '',
        compensation: {
          type: compensationType || 'free',
          amount: compensationType === 'monetary' ? parseInt(compensationAmount) || null : null,
          description: compensationType === 'other' ? compensationDescription || '' : '',
        },
      });

      await offer.save();

      await User.findByIdAndUpdate(req.user._id, {
        $inc: { 'organDonationStats.organsOffered': 1 },
      });

      // Notify ALL verified users about the offer
      try {
        const organName = getOrganDisplayName(organ);
        const allUsers = await User.find({
          _id: { $ne: req.user._id },
          isActive: true,
          isEmailVerified: true,
        }).select('_id');

        const notifications = allUsers.map((u) => ({
          recipient: u._id,
          type: 'organ_offer',
          title: `🫀 Organ Available: ${organName}`,
          message: `A donor is offering ${organName} (${organCategory === 'living' ? 'Living Donation' : 'After-Death'}). ${
            compensationType === 'free'
              ? 'Free of charge!'
              : compensationType === 'monetary'
              ? `Compensation: PKR ${compensationAmount || 'TBD'}`
              : 'Compensation: Negotiable'
          }`,
          data: {
            offerId: offer._id.toString(),
            organ,
            organCategory,
            compensationType: compensationType || 'free',
          },
        }));

        if (notifications.length > 0) {
          await Notification.insertMany(notifications);
        }

        console.log(`📢 Organ offer notification sent to ${notifications.length} users`);
      } catch (notifError) {
        console.log('Organ offer notification error (non-critical):', notifError.message);
      }

      res.status(201).json({
        message: 'Organ donation offer created successfully!',
        offer: {
          id: offer._id,
          type: offer.type,
          organ: offer.organ,
          organCategory: offer.organCategory,
          compensation: offer.compensation,
          status: offer.status,
          createdAt: offer.createdAt,
        },
      });
    } catch (error) {
      console.error('Create organ offer error:', error);
      res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ==================== GET ACTIVE ORGAN REQUESTS ====================
router.get('/requests/active', auth, async (req, res) => {
  try {
    const { organ, category, page = 1, limit = 20 } = req.query;

    const filter = {
      type: 'request',
      status: { $in: ['active', 'matched', 'doctor_review', 'doctor_approved'] },
      expiresAt: { $gt: new Date() },
    };

    if (organ) filter.organ = organ;
    if (category) filter.organCategory = category;

    const requests = await OrganRequest.find(filter)
      .populate('createdBy', 'name area profileImage reliabilityScore')
      .sort({ urgency: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await OrganRequest.countDocuments(filter);
    const formatted = requests.map((r) => formatOrganEntry(r, req.user._id));

    res.json({ requests: formatted, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Get active organ requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET ACTIVE ORGAN OFFERS ====================
router.get('/offers/active', auth, async (req, res) => {
  try {
    const { organ, category, page = 1, limit = 20 } = req.query;

    const filter = {
      type: 'offer',
      status: { $in: ['active', 'matched', 'doctor_review', 'doctor_approved'] },
      expiresAt: { $gt: new Date() },
    };

    if (organ) filter.organ = organ;
    if (category) filter.organCategory = category;

    const offers = await OrganRequest.find(filter)
      .populate('createdBy', 'name area profileImage reliabilityScore bloodGroup')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await OrganRequest.countDocuments(filter);
    const formatted = offers.map((r) => formatOrganEntry(r, req.user._id));

    res.json({ offers: formatted, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Get active organ offers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET MY ORGAN ENTRIES ====================
router.get('/my-entries', auth, async (req, res) => {
  try {
    const entries = await OrganRequest.find({ createdBy: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = entries.map((r) => formatOrganEntry(r, req.user._id));

    res.json({
      entries: formatted,
      requests: formatted.filter((e) => e.type === 'request'),
      offers: formatted.filter((e) => e.type === 'offer'),
    });
  } catch (error) {
    console.error('Get my organ entries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== RESPOND TO REQUEST/OFFER ====================
// FIX: Sends notification to offer creator + confirmation to respondent
router.post('/respond/:id', auth, requireVerified, async (req, res) => {
  try {
    const { message } = req.body;
    const entry = await OrganRequest.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ message: 'Request/offer not found' });
    }

    if (!['active', 'matched'].includes(entry.status)) {
      return res.status(400).json({ message: 'This entry is no longer accepting responses' });
    }

    if (entry.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot respond to your own entry' });
    }

    const alreadyResponded = entry.respondents.some(
      (r) => r.userId.toString() === req.user._id.toString()
    );
    if (alreadyResponded) {
      return res.status(400).json({ message: 'You have already responded to this entry' });
    }

    entry.respondents.push({
      userId: req.user._id,
      userName: req.user.name,
      userPhone: req.user.phone || '',
      userBloodGroup: req.user.bloodGroup || '',
      message: message || '',
      status: 'pledged',
      pledgedAt: new Date(),
    });

    if (entry.status === 'active') {
      entry.status = 'matched';
    }

    await entry.save();

    const organName = getOrganDisplayName(entry.organ);

    // ===== NOTIFICATION 1: Notify the CREATOR =====
    try {
      if (entry.type === 'request') {
        // Someone pledged to donate for a request
        await new Notification({
          recipient: entry.createdBy,
          type: 'organ_pledge',
          title: `🙏 Donor Responded: ${organName}`,
          message: `${req.user.name} has pledged to donate ${organName} for your request at ${entry.hospitalName || 'the hospital'}. A doctor consultation is required next.`,
          data: {
            entryId: entry._id.toString(),
            respondentName: req.user.name,
            organ: entry.organ,
            entryType: 'request',
          },
        }).save();
      } else {
        // Someone is interested in an offer
        await new Notification({
          recipient: entry.createdBy,
          type: 'organ_interest',
          title: `👤 Someone Needs Your ${organName}!`,
          message: `${req.user.name} is interested in your ${organName} donation offer. ${
            message ? `Their message: "${message}"` : 'Please review and contact them.'
          }`,
          data: {
            entryId: entry._id.toString(),
            respondentName: req.user.name,
            respondentPhone: req.user.phone || '',
            organ: entry.organ,
            entryType: 'offer',
          },
        }).save();
      }

      console.log(`📢 Notification sent to ${entry.type} creator (${entry.createdBy})`);
    } catch (e) {
      console.log('Creator notification error:', e.message);
    }

    // ===== NOTIFICATION 2: Send confirmation to the RESPONDENT =====
    try {
      const creator = await User.findById(entry.createdBy).select('name phone');

      if (entry.type === 'request') {
        await new Notification({
          recipient: req.user._id,
          type: 'organ_response_confirmed',
          title: `✅ Pledge Confirmed: ${organName}`,
          message: `Your pledge to donate ${organName} for ${entry.patientName || 'the patient'} at ${entry.hospitalName || 'the hospital'} has been recorded. A doctor will review your eligibility.${creator ? ` Requested by: ${creator.name}` : ''}`,
          data: {
            entryId: entry._id.toString(),
            organ: entry.organ,
            entryType: 'request',
          },
        }).save();
      } else {
        await new Notification({
          recipient: req.user._id,
          type: 'organ_interest_confirmed',
          title: `✅ Interest Recorded: ${organName}`,
          message: `Your interest in the ${organName} donation offer has been sent to the donor${creator ? ` (${creator.name})` : ''}. They will contact you soon.${entry.contactPhone ? ` You can also call: ${entry.contactPhone}` : ''}`,
          data: {
            entryId: entry._id.toString(),
            organ: entry.organ,
            entryType: 'offer',
            contactPhone: entry.contactPhone || '',
          },
        }).save();
      }

      console.log(`📢 Confirmation notification sent to respondent (${req.user._id})`);
    } catch (e) {
      console.log('Respondent confirmation notification error:', e.message);
    }

    res.json({
      message:
        entry.type === 'request'
          ? 'Thank you! Your pledge to donate has been recorded. A doctor will review your eligibility.'
          : 'Your interest has been recorded. The donor will be notified.',
    });
  } catch (error) {
    console.error('Respond to organ entry error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== DOCTOR: REVIEW RESPONDENT ====================
router.put(
  '/doctor-review/:entryId/:respondentId',
  auth,
  requireRole('doctor'),
  async (req, res) => {
    try {
      const { action, doctorNotes } = req.body;

      if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Action must be approve or reject' });
      }

      const entry = await OrganRequest.findById(req.params.entryId);
      if (!entry) return res.status(404).json({ message: 'Entry not found' });

      const respondent = entry.respondents.find(
        (r) =>
          r.userId.toString() === req.params.respondentId ||
          r._id.toString() === req.params.respondentId
      );
      if (!respondent) return res.status(404).json({ message: 'Respondent not found' });

      respondent.doctorId = req.user._id;
      respondent.doctorName = req.user.name;
      respondent.doctorNotes = doctorNotes || '';
      respondent.doctorReviewedAt = new Date();

      if (action === 'approve') {
        respondent.status = 'doctor_approved';
        entry.status = 'doctor_approved';

        try {
          await new Notification({
            recipient: respondent.userId,
            type: 'organ_doctor_approved',
            title: '✅ Doctor Approved Your Donation',
            message: `Dr. ${req.user.name} has approved you for ${getOrganDisplayName(entry.organ)} donation. Please proceed to the hospital.`,
            data: { entryId: entry._id.toString() },
          }).save();
        } catch (e) {
          console.log('Doctor approval notification error:', e.message);
        }

        try {
          await new Notification({
            recipient: entry.createdBy,
            type: 'organ_donor_approved',
            title: `✅ Donor Approved for ${getOrganDisplayName(entry.organ)}`,
            message: `Dr. ${req.user.name} has approved ${respondent.userName} as an eligible donor.`,
            data: { entryId: entry._id.toString() },
          }).save();
        } catch (e) {
          console.log('Creator notification error:', e.message);
        }
      } else {
        respondent.status = 'doctor_rejected';

        try {
          await new Notification({
            recipient: respondent.userId,
            type: 'organ_doctor_rejected',
            title: '❌ Doctor Assessment: Not Eligible',
            message: `Dr. ${req.user.name} has determined you are not eligible for this donation. ${doctorNotes ? `Reason: ${doctorNotes}` : ''}`,
            data: { entryId: entry._id.toString() },
          }).save();
        } catch (e) {
          console.log('Doctor rejection notification error:', e.message);
        }
      }

      await entry.save();

      res.json({
        message: `Respondent ${action === 'approve' ? 'approved' : 'rejected'} successfully.`,
        respondentStatus: respondent.status,
      });
    } catch (error) {
      console.error('Doctor review error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ==================== UPLOAD DONATION PROOF ====================
router.put(
  '/upload-proof/:entryId',
  auth,
  [body('proofImage').notEmpty().withMessage('Proof image is required')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { proofImage, proofNotes } = req.body;
      const entry = await OrganRequest.findById(req.params.entryId);

      if (!entry) return res.status(404).json({ message: 'Entry not found' });

      const respondent = entry.respondents.find(
        (r) => r.userId.toString() === req.user._id.toString()
      );

      if (!respondent) {
        return res.status(400).json({ message: 'You are not a respondent for this entry' });
      }

      if (respondent.status !== 'doctor_approved') {
        return res.status(400).json({ message: 'Doctor approval is required before uploading proof' });
      }

      respondent.proofImages.push(proofImage);
      respondent.proofNotes = proofNotes || '';
      respondent.status = 'donation_complete';
      respondent.completedAt = new Date();

      entry.status = 'donation_complete';
      await entry.save();

      try {
        const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
        const adminNotifications = admins.map((admin) => ({
          recipient: admin._id,
          type: 'organ_proof_submitted',
          title: '📋 Organ Donation Proof Submitted',
          message: `${req.user.name} submitted proof for ${getOrganDisplayName(entry.organ)} donation. Please verify.`,
          data: {
            entryId: entry._id.toString(),
            respondentId: respondent.userId.toString(),
            organ: entry.organ,
          },
        }));
        if (adminNotifications.length > 0) {
          await Notification.insertMany(adminNotifications);
        }
      } catch (e) {
        console.log('Admin proof notification error:', e.message);
      }

      res.json({ message: 'Donation proof uploaded successfully! Awaiting admin verification.' });
    } catch (error) {
      console.error('Upload organ proof error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ==================== ADMIN: VERIFY ORGAN DONATION ====================
router.put(
  '/admin-verify/:entryId/:respondentId',
  auth,
  requireRole('admin'),
  async (req, res) => {
    try {
      const { action, adminNotes } = req.body;

      if (!['verify', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Action must be verify or reject' });
      }

      const entry = await OrganRequest.findById(req.params.entryId);
      if (!entry) return res.status(404).json({ message: 'Entry not found' });

      const respondent = entry.respondents.find(
        (r) =>
          r.userId.toString() === req.params.respondentId ||
          r._id.toString() === req.params.respondentId
      );
      if (!respondent) return res.status(404).json({ message: 'Respondent not found' });

      respondent.adminVerifiedBy = req.user._id;
      respondent.adminNotes = adminNotes || '';
      respondent.adminVerifiedAt = new Date();

      if (action === 'verify') {
        respondent.status = 'verified';
        respondent.verifiedAt = new Date();

        entry.status = 'verified';
        entry.fulfilledBy = respondent.userId;
        entry.fulfilledAt = new Date();

        await entry.save();

        const donor = await User.findById(respondent.userId);
        if (donor) {
          donor.organDonationStats.totalOrgansDonated += 1;
          donor.organDonationStats.organsDonatedList.push({
            organ: entry.organ,
            donationType: entry.organCategory,
            donatedAt: respondent.completedAt || new Date(),
            verifiedAt: new Date(),
            recipientRequestId: entry._id,
          });

          const totalOrgans = donor.organDonationStats.totalOrgansDonated;
          if (totalOrgans === 1) await donor.addBadge('organ_donor');
          if (totalOrgans >= 2) await donor.addBadge('organ_hero');
          if (totalOrgans >= 3) await donor.addBadge('organ_lifesaver');

          await donor.save();

          try {
            await new Notification({
              recipient: donor._id,
              type: 'organ_donation_verified',
              title: '✅ Organ Donation Verified!',
              message: `Your ${getOrganDisplayName(entry.organ)} donation has been verified! You are a true lifesaver. Total organs donated: ${totalOrgans}`,
              data: { entryId: entry._id.toString(), totalOrgansDonated: totalOrgans },
            }).save();
          } catch (e) {
            console.log('Donor verification notification error:', e.message);
          }
        }

        try {
          await new Notification({
            recipient: entry.createdBy,
            type: 'organ_request_fulfilled',
            title: `🎉 ${getOrganDisplayName(entry.organ)} Donation Verified!`,
            message: `The organ donation has been officially verified by admin. The process is complete.`,
            data: { entryId: entry._id.toString() },
          }).save();
        } catch (e) {
          console.log('Creator verification notification error:', e.message);
        }

        res.json({ message: 'Organ donation verified successfully!', entryStatus: entry.status });
      } else {
        respondent.status = 'rejected';
        await entry.save();

        try {
          await new Notification({
            recipient: respondent.userId,
            type: 'organ_proof_rejected',
            title: '❌ Organ Donation Proof Rejected',
            message: `Your donation proof was not accepted. ${adminNotes ? `Reason: ${adminNotes}` : 'Please upload valid documentation.'}`,
            data: { entryId: entry._id.toString() },
          }).save();
        } catch (e) {
          console.log('Rejection notification error:', e.message);
        }

        res.json({ message: 'Donation proof rejected.' });
      }
    } catch (error) {
      console.error('Admin verify organ error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ==================== ADMIN: GET PENDING ORGAN VERIFICATIONS ====================
router.get('/admin/pending-verifications', auth, requireRole('admin'), async (req, res) => {
  try {
    const entries = await OrganRequest.find({ 'respondents.status': 'donation_complete' })
      .populate('createdBy', 'name area')
      .populate('respondents.userId', 'name bloodGroup phone profileImage reliabilityScore')
      .sort({ 'respondents.completedAt': -1 })
      .lean();

    const pending = [];
    entries.forEach((e) => {
      e.respondents.forEach((r) => {
        if (r.status === 'donation_complete') {
          pending.push({
            entryId: e._id,
            type: e.type,
            organ: e.organ,
            organCategory: e.organCategory,
            patientName: e.patientName,
            hospitalName: e.hospitalName,
            createdBy: e.createdBy,
            respondent: {
              id: r.userId?._id || r.userId,
              name: r.userId?.name || r.userName,
              bloodGroup: r.userId?.bloodGroup || r.userBloodGroup,
              phone: r.userId?.phone || r.userPhone,
              profileImage: r.userId?.profileImage || null,
              reliabilityScore: r.userId?.reliabilityScore || 0,
            },
            proofImages: r.proofImages,
            proofNotes: r.proofNotes,
            doctorName: r.doctorName,
            doctorNotes: r.doctorNotes,
            completedAt: r.completedAt,
          });
        }
      });
    });

    res.json({ pending, total: pending.length });
  } catch (error) {
    console.error('Get pending organ verifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== PLEDGE WITH DOCTOR REPORT (NEW FLOW) ====================
router.post(
  '/pledge-with-proof/:entryId',
  auth,
  requireVerified,
  async (req, res) => {
    try {
      const { proofImage, message } = req.body;

      if (!proofImage) {
        return res.status(400).json({ message: 'Doctor report image is required' });
      }

      const entry = await OrganRequest.findById(req.params.entryId);

      if (!entry) {
        return res.status(404).json({ message: 'Request not found' });
      }

      if (!['active', 'matched'].includes(entry.status)) {
        return res.status(400).json({ message: 'This entry is no longer accepting responses' });
      }

      if (entry.createdBy.toString() === req.user._id.toString()) {
        return res.status(400).json({ message: 'You cannot respond to your own entry' });
      }

      const alreadyResponded = entry.respondents.some(
        (r) => r.userId.toString() === req.user._id.toString()
      );
      if (alreadyResponded) {
        return res.status(400).json({ message: 'You have already responded to this entry' });
      }

      // Add respondent with proof image and pending_admin status
      entry.respondents.push({
        userId: req.user._id,
        userName: req.user.name,
        userPhone: req.user.phone || '',
        userBloodGroup: req.user.bloodGroup || '',
        message: message || '',
        status: 'doctor_review',
        proofImages: [proofImage],
        proofNotes: 'Doctor report submitted at pledge time',
        pledgedAt: new Date(),
      });

      if (entry.status === 'active') {
        entry.status = 'matched';
      }

      await entry.save();

      const organName = getOrganDisplayName(entry.organ);

      // Notify ADMIN about new pledge with proof
      try {
        const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
        const adminNotifs = admins.map((admin) => ({
          recipient: admin._id,
          type: 'organ_proof_submitted',
          title: '📋 New Organ Pledge - Review Required',
          message: `${req.user.name} wants to donate ${organName}. Doctor report submitted. Please review and approve/reject.`,
          data: {
            entryId: entry._id.toString(),
            respondentId: req.user._id.toString(),
            organ: entry.organ,
            respondentName: req.user.name,
          },
        }));
        if (adminNotifs.length > 0) {
          await Notification.insertMany(adminNotifs);
        }
      } catch (e) {
        console.log('Admin notification error:', e.message);
      }

      // Notify entry CREATOR
      try {
        await new Notification({
          recipient: entry.createdBy,
          type: 'organ_pledge',
          title: `🙏 New Pledge: ${organName}`,
          message: `${req.user.name} has pledged to donate ${organName} and submitted their doctor report for verification.`,
          data: {
            entryId: entry._id.toString(),
            respondentName: req.user.name,
            organ: entry.organ,
          },
        }).save();
      } catch (e) {
        console.log('Creator notification error:', e.message);
      }

      // Confirm to RESPONDENT
      try {
        await new Notification({
          recipient: req.user._id,
          type: 'organ_response_confirmed',
          title: `✅ Pledge Submitted: ${organName}`,
          message: `Your pledge and doctor report have been submitted. Admin will review and approve/reject your donation request.`,
          data: {
            entryId: entry._id.toString(),
            organ: entry.organ,
          },
        }).save();
      } catch (e) {
        console.log('Respondent notification error:', e.message);
      }

      res.json({
        message: 'Pledge submitted successfully! Admin will review your doctor report.',
      });
    } catch (error) {
      console.error('Pledge with proof error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ==================== ADMIN: GET PENDING PLEDGE VERIFICATIONS ====================
router.get('/admin/pending-pledges', auth, requireRole('admin'), async (req, res) => {
  try {
    const entries = await OrganRequest.find({
      'respondents.status': 'doctor_review',
    })
      .populate('createdBy', 'name area phone')
      .populate('respondents.userId', 'name phone bloodGroup profileImage reliabilityScore')
      .sort({ updatedAt: -1 })
      .lean();

    const pending = [];

    entries.forEach((e) => {
      e.respondents.forEach((r) => {
        if (r.status === 'doctor_review' && r.proofImages && r.proofImages.length > 0) {
          pending.push({
            requestId: e._id,
            respondentId: r.userId?._id || r.userId,
            organ: e.organ,
            organCategory: e.organCategory,
            patientName: e.patientName,
            hospitalName: e.hospitalName,
            entryType: e.type,
            respondent: {
              id: r.userId?._id || r.userId,
              name: r.userId?.name || r.userName,
              phone: r.userId?.phone || r.userPhone,
              bloodGroup: r.userId?.bloodGroup || r.userBloodGroup,
              profileImage: r.userId?.profileImage || null,
              reliabilityScore: r.userId?.reliabilityScore || 0,
            },
            proofImages: r.proofImages,
            proofNotes: r.proofNotes || '',
            message: r.message || '',
            pledgedAt: r.pledgedAt,
          });
        }
      });
    });

    res.json({ pending, total: pending.length });
  } catch (error) {
    console.error('Get pending pledges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== ADMIN: APPROVE/REJECT PLEDGE ====================
router.put(
  '/admin/review-pledge/:entryId/:respondentId',
  auth,
  requireRole('admin'),
  async (req, res) => {
    try {
      const { action, adminNotes } = req.body;

      if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Action must be approve or reject' });
      }

      const entry = await OrganRequest.findById(req.params.entryId);
      if (!entry) return res.status(404).json({ message: 'Entry not found' });

      const respondent = entry.respondents.find(
        (r) =>
          r.userId.toString() === req.params.respondentId ||
          r._id.toString() === req.params.respondentId
      );

      if (!respondent) {
        return res.status(404).json({ message: 'Respondent not found' });
      }

      respondent.adminVerifiedBy = req.user._id;
      respondent.adminNotes = adminNotes || '';
      respondent.adminVerifiedAt = new Date();

      if (action === 'approve') {
        respondent.status = 'doctor_approved';
        entry.status = 'doctor_approved';
        await entry.save();

        // Notify donor - APPROVED
        try {
          await new Notification({
            recipient: respondent.userId,
            type: 'organ_doctor_approved',
            title: '✅ Pledge Approved!',
            message: `Your organ donation pledge for ${getOrganDisplayName(entry.organ)} has been approved by admin. Please proceed to ${entry.hospitalName || 'the hospital'} to complete the donation.`,
            data: {
              entryId: entry._id.toString(),
              organ: entry.organ,
            },
          }).save();
        } catch (e) {
          console.log('Approval notification error:', e.message);
        }

        // Notify request creator
        try {
          await new Notification({
            recipient: entry.createdBy,
            type: 'organ_donor_approved',
            title: `✅ Donor Approved: ${getOrganDisplayName(entry.organ)}`,
            message: `${respondent.userName} has been approved as a donor by admin. They will contact you soon.`,
            data: {
              entryId: entry._id.toString(),
            },
          }).save();
        } catch (e) {
          console.log('Creator notification error:', e.message);
        }

        res.json({ message: 'Pledge approved successfully!' });
      } else {
        respondent.status = 'doctor_rejected';
        await entry.save();

        // Notify donor - REJECTED
        try {
          await new Notification({
            recipient: respondent.userId,
            type: 'organ_doctor_rejected',
            title: '❌ Pledge Not Approved',
            message: `Your organ donation pledge for ${getOrganDisplayName(entry.organ)} was not approved. ${adminNotes ? `Reason: ${adminNotes}` : 'Please contact admin for more info.'}`,
            data: {
              entryId: entry._id.toString(),
              organ: entry.organ,
            },
          }).save();
        } catch (e) {
          console.log('Rejection notification error:', e.message);
        }

        res.json({ message: 'Pledge rejected.' });
      }
    } catch (error) {
      console.error('Review pledge error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ==================== DOCTOR: GET PENDING REVIEWS ====================
router.get('/doctor/pending-reviews', auth, requireRole('doctor'), async (req, res) => {
  try {
    const entries = await OrganRequest.find({
      'respondents.status': 'pledged',
      status: { $in: ['active', 'matched'] },
    })
      .populate('createdBy', 'name area phone')
      .populate('respondents.userId', 'name bloodGroup phone profileImage healthInfo age weight')
      .sort({ createdAt: -1 })
      .lean();

    const pending = [];
    entries.forEach((e) => {
      e.respondents.forEach((r) => {
        if (r.status === 'pledged') {
          pending.push({
            entryId: e._id,
            type: e.type,
            organ: e.organ,
            organCategory: e.organCategory,
            urgency: e.urgency,
            patientName: e.patientName,
            hospitalName: e.hospitalName,
            medicalNotes: e.medicalNotes,
            createdBy: e.createdBy,
            respondent: {
              id: r.userId?._id || r.userId,
              name: r.userId?.name || r.userName,
              bloodGroup: r.userId?.bloodGroup || '',
              phone: r.userId?.phone || r.userPhone,
              profileImage: r.userId?.profileImage || null,
              healthInfo: r.userId?.healthInfo || {},
              age: r.userId?.age || null,
              weight: r.userId?.weight || null,
            },
            message: r.message,
            pledgedAt: r.pledgedAt,
          });
        }
      });
    });

    res.json({ pending, total: pending.length });
  } catch (error) {
    console.error('Get doctor pending reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== CANCEL MY ENTRY ====================
router.put('/cancel/:id', auth, async (req, res) => {
  try {
    const entry = await OrganRequest.findById(req.params.id);

    if (!entry) return res.status(404).json({ message: 'Entry not found' });

    if (entry.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (['verified', 'cancelled'].includes(entry.status)) {
      return res.status(400).json({ message: 'This entry cannot be cancelled' });
    }

    entry.status = 'cancelled';
    await entry.save();

    res.json({ message: 'Entry cancelled successfully' });
  } catch (error) {
    console.error('Cancel organ entry error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== ADMIN: GET APPROVED DONATIONS ====================
router.get('/admin/approved-donations', auth, requireRole('admin'), async (req, res) => {
  try {
    const entries = await OrganRequest.find({
      'respondents.status': { $in: ['doctor_approved', 'verified'] },
    })
      .populate('createdBy', 'name area phone')
      .populate('respondents.userId', 'name phone bloodGroup profileImage')
      .sort({ updatedAt: -1 })
      .lean();

    const approved = [];

    entries.forEach((e) => {
      e.respondents.forEach((r) => {
        if (['doctor_approved', 'verified'].includes(r.status)) {
          approved.push({
            requestId: e._id,
            respondentId: r.userId?._id || r.userId,
            organ: e.organ,
            organCategory: e.organCategory,
            patientName: e.patientName,
            hospitalName: e.hospitalName,
            entryType: e.type,
            status: r.status,
            respondent: {
              id: r.userId?._id || r.userId,
              name: r.userId?.name || r.userName,
              phone: r.userId?.phone || r.userPhone,
              bloodGroup: r.userId?.bloodGroup || r.userBloodGroup,
            },
            proofImages: r.proofImages || [],
            adminNotes: r.adminNotes || '',
            pledgedAt: r.pledgedAt,
            completedAt: r.completedAt,
            verifiedAt: r.verifiedAt,
          });
        }
      });
    });

    res.json({ approved, total: approved.length });
  } catch (error) {
    console.error('Get approved donations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET COMPLETED / VERIFIED ENTRIES ====================
router.get('/completed', auth, async (req, res) => {
  try {
    const entries = await OrganRequest.find({ status: 'verified' })
      .populate('createdBy', 'name area profileImage')
      .populate('fulfilledBy', 'name profileImage')
      .sort({ fulfilledAt: -1 })
      .limit(50)
      .lean();

    const formatted = entries.map((e) => ({
      id: e._id,
      type: e.type,
      organ: e.organ,
      organCategory: e.organCategory,
      patientName: e.patientName,
      hospitalName: e.hospitalName,
      createdBy: e.createdBy ? { name: e.createdBy.name, area: e.createdBy.area } : null,
      fulfilledBy: e.fulfilledBy ? { name: e.fulfilledBy.name } : null,
      respondentsCount: e.respondents?.length || 0,
      fulfilledAt: e.fulfilledAt,
      createdAt: e.createdAt,
    }));

    res.json({ entries: formatted });
  } catch (error) {
    console.error('Get completed organ entries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET SINGLE ENTRY DETAILS ====================
router.get('/entry/:id', auth, async (req, res) => {
  try {
    const entry = await OrganRequest.findById(req.params.id)
      .populate('createdBy', 'name area profileImage phone reliabilityScore')
      .populate('respondents.userId', 'name bloodGroup phone profileImage reliabilityScore')
      .populate('respondents.doctorId', 'name')
      .lean();

    if (!entry) return res.status(404).json({ message: 'Entry not found' });

    const isOwner = entry.createdBy?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isDoctor = req.user.role === 'doctor';

    const formatted = {
      id: entry._id,
      type: entry.type,
      organ: entry.organ,
      organCategory: entry.organCategory,
      patientName: entry.patientName,
      hospitalName: entry.hospitalName,
      hospitalAddress: entry.hospitalAddress,
      area: entry.area,
      contactName: isOwner || isAdmin ? entry.contactName : undefined,
      contactPhone: isOwner || isAdmin ? entry.contactPhone : undefined,
      urgency: entry.urgency,
      medicalNotes: entry.medicalNotes,
      doctorReference: entry.doctorReference,
      compensation: entry.compensation,
      status: entry.status,
      createdBy: entry.createdBy
        ? {
            id: entry.createdBy._id,
            name: entry.createdBy.name,
            area: entry.createdBy.area,
            profileImage: entry.createdBy.profileImage,
            reliabilityScore: entry.createdBy.reliabilityScore,
          }
        : null,
      respondents:
        isOwner || isAdmin || isDoctor
          ? entry.respondents.map((r) => ({
              id: r.userId?._id || r.userId,
              name: r.userId?.name || r.userName,
              bloodGroup: r.userId?.bloodGroup || r.userBloodGroup,
              phone: r.userId?.phone || r.userPhone,
              profileImage: r.userId?.profileImage || null,
              reliabilityScore: r.userId?.reliabilityScore || 0,
              message: r.message,
              status: r.status,
              doctorName: r.doctorName,
              doctorNotes: isDoctor || isAdmin ? r.doctorNotes : undefined,
              proofImages: isAdmin ? r.proofImages : undefined,
              pledgedAt: r.pledgedAt,
              completedAt: r.completedAt,
              verifiedAt: r.verifiedAt,
            }))
          : undefined,
      respondentsCount: entry.respondents?.length || 0,
      isMyEntry: isOwner,
      hasResponded: entry.respondents?.some(
        (r) =>
          r.userId?.toString() === req.user._id.toString() ||
          r.userId?._id?.toString() === req.user._id.toString()
      ),
      myResponseStatus:
        entry.respondents?.find(
          (r) =>
            r.userId?.toString() === req.user._id.toString() ||
            r.userId?._id?.toString() === req.user._id.toString()
        )?.status || null,
      createdAt: entry.createdAt,
      expiresAt: entry.expiresAt,
      fulfilledAt: entry.fulfilledAt,
    };

    res.json({ entry: formatted });
  } catch (error) {
    console.error('Get organ entry details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== HELPERS ====================
function formatOrganEntry(r, currentUserId) {
  return {
    id: r._id,
    type: r.type,
    organ: r.organ,
    organCategory: r.organCategory,
    patientName: r.patientName,
    hospitalName: r.hospitalName,
    hospitalAddress: r.hospitalAddress,
    area: r.area,
    contactName: r.contactName,
    contactPhone: r.contactPhone,
    urgency: r.urgency,
    medicalNotes: r.medicalNotes,
    compensation: r.compensation,
    status: r.status,
    createdBy: r.createdBy
      ? {
          id: r.createdBy._id,
          name: r.createdBy.name,
          area: r.createdBy.area,
          profileImage: r.createdBy.profileImage,
          reliabilityScore: r.createdBy.reliabilityScore,
        }
      : null,
    respondentsCount: r.respondents ? r.respondents.length : 0,
    isMyEntry: r.createdBy?._id?.toString() === currentUserId.toString(),
    hasResponded: r.respondents?.some(
      (resp) => resp.userId.toString() === currentUserId.toString()
    ),
    myResponseStatus:
      r.respondents?.find(
        (resp) => resp.userId.toString() === currentUserId.toString()
      )?.status || null,
    createdAt: r.createdAt,
    expiresAt: r.expiresAt,
    fulfilledAt: r.fulfilledAt,
  };
}

function getOrganDisplayName(organId) {
  const names = {
    one_kidney: 'One Kidney',
    partial_liver: 'Partial Liver',
    bone_marrow: 'Bone Marrow',
    heart: 'Heart',
    both_kidneys: 'Both Kidneys',
    lungs: 'Lungs',
    corneas: 'Corneas',
    liver: 'Liver',
    pancreas: 'Pancreas',
  };
  return names[organId] || organId;
}

module.exports = router;