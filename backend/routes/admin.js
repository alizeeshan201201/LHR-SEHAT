const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');

const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Blog = require('../models/Blog');
const BloodRequest = require('../models/BloodRequest');
const OrganRequest = require('../models/OrganRequest');
const MoneyDonation = require('../models/MoneyDonation');
const Notification = require('../models/Notification');

const { auth, requireAdmin } = require('../middleware/auth');

const makeUploader = (folder) => {
  const dir = path.join(__dirname, '..', 'uploads', folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, unique + path.extname(file.originalname));
    },
  });

  return multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });
};

const hospitalUpload = makeUploader('hospitals');
const blogUpload     = makeUploader('blogs');
const moneyUpload    = makeUploader('money');
const doctorUpload   = makeUploader('doctors');

router.use(auth, requireAdmin);

router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalDoctors,
      totalHospitals,
      totalBlogs,
      activeBloodRequests,
      activeOrganRequests,
      activeMoneyRequests,
      pendingMoneyDonations,
      bannedUsers,
    ] = await Promise.all([
      User.countDocuments({ role: 'user',   isBanned: false }),
      User.countDocuments({ role: 'doctor', 'doctorInfo.isApproved': true, isBanned: false }),
      Hospital.countDocuments({ isActive: true }),
      Blog.countDocuments({ isPublished: true }),
      BloodRequest.countDocuments({ status: 'active' }),
      OrganRequest.countDocuments({ status: 'active' }),
      MoneyDonation.countDocuments({ status: 'active' }),
      MoneyDonation.countDocuments({ status: 'pending' }),
      User.countDocuments({ isBanned: true }),
    ]);

    const donationSumAgg = await MoneyDonation.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalDonationsAmount = donationSumAgg[0]?.total || 0;

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyTrend = await MoneyDonation.aggregate([
      { $match: { status: 'approved', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id:    { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          amount: { $sum: '$amount' },
          count:  { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      stats: {
        totalUsers,
        totalDoctors,
        totalHospitals,
        totalBlogs,
        activeBloodRequests,
        activeOrganRequests,
        activeMoneyRequests,
        pendingMoneyDonations,
        bannedUsers,
        totalDonationsAmount,
      },
      monthlyTrend,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ======================================================
// DOCTORS MANAGEMENT
// ======================================================

// ── GET all approved doctors ───────────────────────────────────
router.get('/doctors', async (req, res) => {
  try {
    const doctors = await User.find({
      role:                    'doctor',
      'doctorInfo.isApproved': true,
    }).sort({ createdAt: -1 });

    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST create doctor (admin adds directly, auto-approved) ───
router.post(
  '/doctors/create',
  doctorUpload.single('profileImage'),
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
        phone,
        gender,
        area,
        streetAddress,
        specialty,
        pmcLicenseNumber,
        cnicNumber,
        hospitalAffiliation,
        experienceYears,
        qualifications,
      } = req.body;

      // ── Validate required fields ────────────────────────────
      if (!name || !email || !password || !specialty || !pmcLicenseNumber) {
        return res.status(400).json({
          message:
            'Name, email, password, specialty and PMC license are required',
        });
      }

      // ── Check duplicate email ───────────────────────────────
      const exists = await User.findOne({ email: email.toLowerCase().trim() });
      if (exists) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      // ── Build user object ───────────────────────────────────
      const userData = {
        name:            name.trim(),
        email:           email.toLowerCase().trim(),
        password,                      
        role:            'doctor',
        phone:           phone  || null,
        gender:          gender || undefined,
        area:            area   || undefined,
        streetAddress:   streetAddress || '',
        isEmailVerified: true,          

        profileImage: req.file
          ? `/uploads/doctors/${req.file.filename}`
          : null,

        doctorInfo: {
          specialty:            specialty            || '',
          pmcLicenseNumber:     pmcLicenseNumber     || '',
          cnicNumber:           cnicNumber           || '',
          hospitalAffiliation:  hospitalAffiliation  || '',
          experienceYears:      Number(experienceYears) || 0,
          qualifications:       qualifications       || '',
          isApproved:           true,                
          submittedAt:          new Date(),
          reviewedAt:           new Date(),
          reviewedBy:           req.user._id,        
          documents:            [],
        },
      };

      const doctor = await User.create(userData);

      // ── Notify doctor ───────────────────────────────────────
      try {
        await Notification.create({
          recipient: doctor._id,
          type:      'doctor_approved',
          title:     '👨‍⚕️ Welcome to the Platform!',
          message:
            'Your doctor account has been created by admin. You can now login with your email.',
        });
      } catch (e) {}

      res.status(201).json({
        success: true,
        message: 'Doctor created successfully',
        doctor:  doctor.toJSON(),
      });
    } catch (err) {
      console.error('CREATE DOCTOR ERROR:', err);

      // clean up uploaded file on error
      if (req.file) {
        try {
          const fp = path.join(
            __dirname, '..', 'uploads', 'doctors', req.file.filename
          );
          if (fs.existsSync(fp)) fs.unlinkSync(fp);
        } catch (e) {}
      }

      if (err.code === 11000) {
        return res.status(400).json({ message: 'Email already registered' });
      }
      res.status(500).json({ message: err.message || 'Failed to create doctor' });
    }
  }
);

// ── PUT update doctor ──────────────────────────────────────────
router.put(
  '/doctors/:id/update',
  doctorUpload.single('profileImage'),
  async (req, res) => {
    try {
      const doctor = await User.findOne({
        _id:  req.params.id,
        role: 'doctor',
      });
      if (!doctor) {
        return res.status(404).json({ message: 'Doctor not found' });
      }

      const {
        name,
        phone,
        gender,
        area,
        streetAddress,
        specialty,
        pmcLicenseNumber,
        cnicNumber,
        hospitalAffiliation,
        experienceYears,
        qualifications,
      } = req.body;

      // ── Update basic fields ─────────────────────────────────
      if (name)                        doctor.name          = name.trim();
      if (phone)                       doctor.phone         = phone;
      if (gender)                      doctor.gender        = gender;
      if (area)                        doctor.area          = area;
      if (streetAddress !== undefined) doctor.streetAddress = streetAddress;

      // ── Update doctorInfo fields ────────────────────────────
      if (specialty)                        doctor.doctorInfo.specialty           = specialty;
      if (pmcLicenseNumber)                 doctor.doctorInfo.pmcLicenseNumber    = pmcLicenseNumber;
      if (cnicNumber)                       doctor.doctorInfo.cnicNumber          = cnicNumber;
      if (hospitalAffiliation !== undefined) doctor.doctorInfo.hospitalAffiliation = hospitalAffiliation;
      if (experienceYears     !== undefined) doctor.doctorInfo.experienceYears    = Number(experienceYears);
      if (qualifications      !== undefined) doctor.doctorInfo.qualifications     = qualifications;

      // ── Handle new profile image ────────────────────────────
      if (req.file) {
        // delete old image file
        if (doctor.profileImage) {
          try {
            const oldPath = path.join(__dirname, '..', doctor.profileImage);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
          } catch (e) {}
        }
        doctor.profileImage = `/uploads/doctors/${req.file.filename}`;
      }

      await doctor.save();

      res.json({
        success: true,
        message: 'Doctor updated successfully',
        doctor:  doctor.toJSON(),
      });
    } catch (err) {
      console.error('UPDATE DOCTOR ERROR:', err);
      res.status(500).json({ message: err.message || 'Update failed' });
    }
  }
);

// ── DELETE doctor (reject / remove) ───────────────────────────
router.delete('/doctors/:id/reject', async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // delete uploaded documents
    if (doctor.doctorInfo?.documents?.length) {
      doctor.doctorInfo.documents.forEach((docPath) => {
        try {
          const fullPath = path.join(__dirname, '..', docPath);
          if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        } catch (e) {}
      });
    }

    // delete profile image
    if (doctor.profileImage) {
      try {
        const imgPath = path.join(__dirname, '..', doctor.profileImage);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      } catch (e) {}
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Doctor removed successfully' });
  } catch (err) {
    console.error('DELETE DOCTOR ERROR:', err);
    res.status(500).json({ message: err.message || 'Delete failed' });
  }
});

// ── Ban an approved doctor (also removes from DB) ─────────────
router.put('/doctors/:id/ban', async (req, res) => {
  try {
    const { reason } = req.body;
    const doctor = await User.findById(req.params.id);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    if (doctor.doctorInfo?.documents?.length) {
      doctor.doctorInfo.documents.forEach((docPath) => {
        try {
          const fullPath = path.join(__dirname, '..', docPath);
          if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        } catch (e) {}
      });
    }

    if (doctor.profileImage) {
      try {
        const imgPath = path.join(__dirname, '..', doctor.profileImage);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      } catch (e) {}
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'Doctor banned and removed from database', reason });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================================================
// USERS MANAGEMENT
// ======================================================
router.get('/users', async (req, res) => {
  try {
    const { search, role, banned } = req.query;
    const query = {};

    if (role)           query.role     = role;
    if (banned === 'true')  query.isBanned = true;
    if (banned === 'false') query.isBanned = false;
    if (search) {
      query.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 }).limit(500);
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single user
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Ban / Remove user
router.delete('/users/:id', async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot remove admin' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User banned and removed from database', reason });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================================================
// MONEY REQUESTS
// ======================================================

// Create money request case (admin)
router.post(
  '/money-requests',
  moneyUpload.single('image'),
  async (req, res) => {
    try {
      const {
        title,
        description,
        targetAmount,
        category,
        patientName,
        hospital,
        contactNumber,
      } = req.body;

      if (!title || !description || !targetAmount || !patientName) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const newCase = await MoneyDonation.create({
        user:          req.user._id,
        donationType:  'case',
        status:        'active',
        title,
        description,
        category,
        patientName,
        hospital,
        contactNumber,
        targetAmount:  Number(targetAmount),
        raisedAmount:  0,
        amount:        Number(targetAmount),
        image:         req.file ? req.file.filename : null,
        transactionId: `ADMIN-CASE-${Date.now()}`,
      });

      res.status(201).json({ message: 'Money request case created', case: newCase });
    } catch (err) {
      console.error('CREATE CASE ERROR:', err);
      res.status(500).json({ message: err.message });
    }
  }
);

// Get all money request cases
router.get('/money-requests', async (req, res) => {
  try {
    const requests = await MoneyDonation.find({
      donationType: 'case',
      targetAmount: { $gt: 0 },
    })
      .populate('user', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (err) {
    console.error('MONEY REQUESTS ERROR:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get single money case
router.get('/money-requests/:id', async (req, res) => {
  try {
    const caseData = await MoneyDonation.findById(req.params.id)
      .populate('user', 'name email profileImage');

    if (!caseData) return res.status(404).json({ message: 'Case not found' });

    const donations = await MoneyDonation.find({ caseId: req.params.id })
      .populate('user', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.json({ case: caseData, donations });
  } catch (err) {
    console.error('GET CASE ERROR:', err);
    res.status(500).json({ message: err.message });
  }
});

// Update money case
router.put('/money-requests/:id', moneyUpload.single('image'), async (req, res) => {
  try {
    const caseData = await MoneyDonation.findById(req.params.id);
    if (!caseData) return res.status(404).json({ message: 'Case not found' });

    const {
      title, description, targetAmount, category,
      patientName, hospital, contactNumber, status,
    } = req.body;

    if (title         !== undefined) caseData.title         = title;
    if (description   !== undefined) caseData.description   = description;
    if (category      !== undefined) caseData.category      = category;
    if (patientName   !== undefined) caseData.patientName   = patientName;
    if (hospital      !== undefined) caseData.hospital      = hospital;
    if (contactNumber !== undefined) caseData.contactNumber = contactNumber;
    if (status        !== undefined) caseData.status        = status;

    if (targetAmount !== undefined && targetAmount !== '') {
      caseData.targetAmount = Number(targetAmount);
      caseData.amount       = Number(targetAmount);
    }

    if (req.file) {
      if (caseData.image) {
        try {
          const oldPath = path.join(
            __dirname, '..', 'uploads', 'money', caseData.image
          );
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        } catch (e) {}
      }
      caseData.image = req.file.filename;
    }

    await caseData.save();
    res.json({ message: 'Case updated successfully', case: caseData });
  } catch (err) {
    console.error('UPDATE CASE ERROR:', err);
    res.status(500).json({ message: err.message });
  }
});

// Delete money case
router.delete('/money-requests/:id', async (req, res) => {
  try {
    const caseData = await MoneyDonation.findById(req.params.id);
    if (!caseData) return res.status(404).json({ message: 'Case not found' });

    if (caseData.image) {
      try {
        const fullPath = path.join(
          __dirname, '..', 'uploads', 'money', caseData.image
        );
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      } catch (e) {}
    }

    await MoneyDonation.deleteMany({ caseId: req.params.id });
    await MoneyDonation.findByIdAndDelete(req.params.id);

    res.json({ message: 'Case deleted successfully' });
  } catch (err) {
    console.error('DELETE CASE ERROR:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get pending money donations
router.get('/money-donations/pending', async (req, res) => {
  try {
    const donations = await MoneyDonation.find({ status: 'pending' })
      .populate('user', 'name email profileImage phone')
      .sort({ createdAt: -1 });

    res.json({ donations });
  } catch (err) {
    console.error('MONEY DONATIONS ERROR:', err);
    res.status(500).json({ message: err.message });
  }
});

// Approve money donation
router.put('/money-donations/:id/approve', async (req, res) => {
  try {
    const donation = await MoneyDonation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Not found' });
    if (donation.status === 'approved') {
      return res.status(400).json({ message: 'Already approved' });
    }

    donation.status     = 'approved';
    donation.approvedAt = new Date();
    await donation.save();

    // update case progress
    if (donation.caseId) {
      const caseData = await MoneyDonation.findById(donation.caseId);
      if (caseData) {
        caseData.raisedAmount = (caseData.raisedAmount || 0) + (donation.amount || 0);
        await caseData.save();
      }
    }

    res.json({ message: 'Approved successfully', donation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reject money donation
router.put('/money-donations/:id/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    const donation = await MoneyDonation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    donation.status         = 'rejected';
    donation.rejectedReason = reason || 'Invalid proof';
    await donation.save();

    try {
      await Notification.create({
        recipient: donation.user,
        type:      'donation_rejected',
        title:     '❌ Donation Rejected',
        message:   `Your donation was rejected. Reason: ${reason || 'Invalid proof'}`,
      });
    } catch (e) {}

    res.json({ message: 'Donation rejected', donation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================================================
// BLOOD DONATIONS APPROVAL
// ======================================================
router.get('/blood-requests', async (req, res) => {
  try {
    const requests = await BloodRequest.find({})
      .populate('requestedBy', 'name email profileImage')
      .populate('donors.donorId', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get pending blood donations
router.get('/blood-donations/pending', async (req, res) => {
  try {
    const requests = await BloodRequest.find({ 'donors.status': 'donated' })
      .populate('requestedBy', 'name email')
      .populate('donors.donorId', 'name email profileImage phone');

    const pending = [];
    requests.forEach((req) => {
      req.donors.forEach((donor) => {
        if (donor.status === 'donated') {
          pending.push({
            requestId:   req._id,
            patientName: req.patientName,
            bloodGroup:  req.bloodGroup,
            hospital:    req.hospitalName || req.hospital || 'N/A',
            disease:     req.disease,
            unitsNeeded: req.unitsNeeded,
            donorId:     donor._id,
            donor:       donor.donorId,
            donatedAt:   donor.donatedAt,
            createdAt:   donor.createdAt,
            proofImage:  donor.proofImage || null,
          });
        }
      });
    });

    res.json({ pending });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get approved blood donations
router.get('/blood-donations/approved', async (req, res) => {
  try {
    const requests = await BloodRequest.find({})
      .populate('donors.donorId', 'name email profileImage phone');

    const approved = [];
    requests.forEach((request) => {
      request.donors.forEach((donor) => {
        if (donor.status === 'verified') {
          approved.push({
            requestId:   request._id,
            donorId:     donor._id,
            donor:       donor.donorId,
            patientName: request.patientName,
            bloodGroup:  request.bloodGroup,
            hospital:    request.hospitalName || request.hospital || 'N/A',
            disease:     request.disease,
            unitsNeeded: request.unitsNeeded,
            donatedAt:   donor.donatedAt,
            verifiedAt:  donor.verifiedAt,
            proofImage:  donor.proofImage || null,
          });
        }
      });
    });

    res.json({ approved });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete blood donation
router.delete('/blood-donations/:requestId/:donorId', async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.donors = request.donors.filter(
      (donor) => donor._id.toString() !== req.params.donorId
    );
    await request.save();

    res.json({ success: true, message: 'Donation deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify blood donation
router.put('/blood-donations/:requestId/:donorId/verify', async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const donor = request.donors.id(req.params.donorId);
    if (!donor) return res.status(404).json({ message: 'Donor entry not found' });

    donor.status     = 'verified';
    donor.verifiedAt = new Date();
    donor.verifiedBy = req.user._id;

    request.unitsFulfilled = (request.unitsFulfilled || 0) + 1;
    if (request.unitsFulfilled >= request.unitsNeeded) {
      request.status      = 'fulfilled';
      request.fulfilledAt = new Date();
    }

    await request.save();

    try {
      const donorUser = await User.findById(donor.donorId);
      if (donorUser) await donorUser.recordDonation(0);
    } catch (e) {}

    try {
      await Notification.create({
        recipient: donor.donorId,
        type:      'blood_donation_verified',
        title:     '✅ Blood Donation Verified',
        message:   'Your blood donation has been verified by admin. Thank you for saving a life!',
      });
    } catch (e) {}

    res.json({ message: 'Donation verified', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reject blood donation
router.put('/blood-donations/:requestId/:donorId/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    const request = await BloodRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const donor = request.donors.id(req.params.donorId);
    if (!donor) return res.status(404).json({ message: 'Donor not found' });

    donor.status     = 'rejected';
    donor.adminNotes = reason || 'Rejected by admin';
    await request.save();

    res.json({ message: 'Donation rejected', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================================================
// ORGAN DONATIONS APPROVAL
// ======================================================
router.get('/organ-requests', async (req, res) => {
  try {
    const requests = await OrganRequest.find({})
      .populate('createdBy', 'name email profileImage')
      .populate('respondents.userId', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get pending organ donations
router.get('/organ-donations/pending', async (req, res) => {
  try {
    const requests = await OrganRequest.find({
      'respondents.status': { $in: ['donation_complete', 'doctor_approved'] },
    })
      .populate('createdBy', 'name email')
      .populate('respondents.userId', 'name email profileImage phone');

    const pending = [];
    requests.forEach((req) => {
      req.respondents.forEach((respondent) => {
        if (['donation_complete', 'doctor_approved'].includes(respondent.status)) {
          pending.push({
            requestId:    req._id,
            patientName:  req.patientName,
            organ:        req.organ,
            hospitalName: req.hospitalName,
            respondent,
          });
        }
      });
    });

    res.json({ pending });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify organ donation
router.put('/organ-donations/:requestId/:respondentId/verify', async (req, res) => {
  try {
    const request = await OrganRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const respondent = request.respondents.id(req.params.respondentId);
    if (!respondent) return res.status(404).json({ message: 'Respondent not found' });

    respondent.status         = 'verified';
    respondent.verifiedAt     = new Date();
    respondent.adminVerifiedBy = req.user._id;

    request.status      = 'verified';
    request.fulfilledBy = respondent.userId;
    request.fulfilledAt = new Date();

    await request.save();

    try {
      await Notification.create({
        recipient: respondent.userId,
        type:      'organ_donation_verified',
        title:     '✅ Organ Donation Verified',
        message:   'Your organ donation has been verified. You are a true life-saver!',
      });
    } catch (e) {}

    res.json({ message: 'Organ donation verified', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reject organ donation
router.put('/organ-donations/:requestId/:respondentId/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    const request = await OrganRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const respondent = request.respondents.id(req.params.respondentId);
    if (!respondent) return res.status(404).json({ message: 'Respondent not found' });

    respondent.status     = 'rejected';
    respondent.adminNotes = reason || 'Rejected by admin';
    await request.save();

    res.json({ message: 'Organ donation rejected', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================================================
// ALL ONGOING REQUESTS (combined)
// ======================================================
router.get('/all-requests', async (req, res) => {
  try {
    const [blood, organ, money] = await Promise.all([
      BloodRequest.find({ status: 'active' })
        .populate('requestedBy', 'name email')
        .sort({ createdAt: -1 })
        .limit(100),
      OrganRequest.find({ status: 'active' })
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .limit(100),
      MoneyDonation.find({ status: 'active', donationType: 'case' })
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(100),
    ]);

    res.json({ blood, organ, money });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================================================
// HOSPITALS MANAGEMENT
// ======================================================
router.get('/hospitals', async (req, res) => {
  try {
    const hospitals = await Hospital.find({}).sort({ createdAt: -1 });
    res.json({ hospitals });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/hospitals', hospitalUpload.single('image'), async (req, res) => {
  try {
    const data = { ...req.body, addedBy: req.user._id };

    if (req.file) data.image = `/uploads/hospitals/${req.file.filename}`;

    if (typeof data.specialties === 'string') {
      data.specialties = data.specialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    ['hasEmergency', 'hasICU', 'hasBloodBank', 'hasAmbulance', 'has24x7'].forEach((k) => {
      if (data[k] !== undefined) data[k] = data[k] === 'true' || data[k] === true;
    });

    if (data.latitude && data.longitude) {
      data.location = {
        type:        'Point',
        coordinates: [parseFloat(data.longitude), parseFloat(data.latitude)],
      };
    }

    const hospital = await Hospital.create(data);
    res.status(201).json({ message: 'Hospital added successfully', hospital });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.put('/hospitals/:id', hospitalUpload.single('image'), async (req, res) => {
  try {
    const data = { ...req.body };

    if (req.file) data.image = `/uploads/hospitals/${req.file.filename}`;

    if (typeof data.specialties === 'string') {
      data.specialties = data.specialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    ['hasEmergency', 'hasICU', 'hasBloodBank', 'hasAmbulance', 'has24x7'].forEach((k) => {
      if (data[k] !== undefined) data[k] = data[k] === 'true' || data[k] === true;
    });

    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id, data, { new: true }
    );
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    res.json({ message: 'Hospital updated', hospital });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/hospitals/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndDelete(req.params.id);
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    if (hospital.image) {
      try {
        const fullPath = path.join(__dirname, '..', hospital.image);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      } catch (e) {}
    }

    res.json({ message: 'Hospital deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================================================
// BLOGS MANAGEMENT
// ======================================================
router.get('/blogs', async (req, res) => {
  try {
    const blogs = await Blog.find({})
      .populate('author', 'name profileImage')
      .sort({ createdAt: -1 });

    res.json({ blogs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/blogs', blogUpload.single('coverImage'), async (req, res) => {
  try {
    const data = {
      ...req.body,
      author:     req.user._id,
      authorName: req.user.name,
    };

    if (req.file) data.coverImage = `/uploads/blogs/${req.file.filename}`;

    ['tags', 'symptoms', 'precautions', 'affectedAreas'].forEach((k) => {
      if (typeof data[k] === 'string') {
        data[k] = data[k].split(',').map((s) => s.trim()).filter(Boolean);
      }
    });

    if (data.isPublished !== undefined) {
      data.isPublished = data.isPublished === 'true' || data.isPublished === true;
    }
    if (data.isPinned !== undefined) {
      data.isPinned = data.isPinned === 'true' || data.isPinned === true;
    }

    const blog = await Blog.create(data);
    res.status(201).json({ message: 'Blog posted', blog });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.put('/blogs/:id', blogUpload.single('coverImage'), async (req, res) => {
  try {
    const data = { ...req.body };

    if (req.file) data.coverImage = `/uploads/blogs/${req.file.filename}`;

    ['tags', 'symptoms', 'precautions', 'affectedAreas'].forEach((k) => {
      if (typeof data[k] === 'string') {
        data[k] = data[k].split(',').map((s) => s.trim()).filter(Boolean);
      }
    });

    const blog = await Blog.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    res.json({ message: 'Blog updated', blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/blogs/:id', async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    if (blog.coverImage) {
      try {
        const fullPath = path.join(__dirname, '..', blog.coverImage);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      } catch (e) {}
    }

    res.json({ message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;