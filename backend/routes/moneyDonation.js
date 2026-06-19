// backend/routes/moneyDonation.js

const express = require('express');
const router = express.Router();

const { body, validationResult } = require('express-validator');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const MoneyDonation = require('../models/MoneyDonation');
const MoneyRequest = MoneyDonation;
const User = require('../models/User');
const Notification = require('../models/Notification');

const { auth, requireVerified, requireRole } = require('../middleware/auth');

// ======================================================
// MULTER CONFIG
// ======================================================

const uploadDir = path.join(__dirname, '..', 'uploads', 'donations');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const unique =
      Date.now() + '-' + Math.round(Math.random() * 1e9);

    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// ======================================================
// CREATE MONEY DONATION REQUEST
// ======================================================

router.post(
  '/request',
  auth,
  requireVerified,
  [
    body('patientName')
      .trim()
      .isLength({ min: 2, max: 100 }),

    body('disease')
      .trim()
      .isLength({ min: 2, max: 200 }),

    body('hospitalName')
      .trim()
      .isLength({ min: 2, max: 200 }),

    body('amountNeeded')
      .isFloat({ min: 1000, max: 10000000 }),

    body('story')
      .trim()
      .isLength({ min: 50, max: 2000 }),

    body('contactName')
      .trim()
      .isLength({ min: 2, max: 100 }),

    body('contactPhone')
      .matches(/^(\+92|0)?[0-9]{10,11}$/),
  ],

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0].msg,
        });
      }

      const {
        patientName,
        patientAge,
        relationship,
        disease,
        treatmentType,
        hospitalName,
        hospitalAddress,
        area,
        doctorName,
        amountNeeded,
        urgency,
        story,
        medicalDocuments,
        patientImage,
        contactName,
        contactPhone,
        bankDetails,
      } = req.body;

      const request = new MoneyRequest({
        requestedBy: req.user._id,

        patientName,
        patientAge: patientAge || null,
        relationship: relationship || '',

        disease,

        treatmentType:
          treatmentType || 'other',

        hospitalName,
        hospitalAddress:
          hospitalAddress || '',

        area:
          area || req.user.area || '',

        doctorName: doctorName || '',

        amountNeeded,

        urgency: urgency || 'normal',

        story,

        medicalDocuments:
          Array.isArray(medicalDocuments)
            ? medicalDocuments
            : [],

        patientImage:
          patientImage || null,

        contactName,
        contactPhone,

        bankDetails:
          bankDetails || {},

        status: 'pending_approval',
      });

      await request.save();

      try {
        const admins = await User.find({
          role: 'admin',
          isActive: true,
        }).select('_id');

        const adminNotifs = admins.map(
          (admin) => ({
            recipient: admin._id,

            type:
              'money_donation_request',

            title:
              '💰 New Money Request',

            message: `${req.user.name} created a money request for ${patientName}`,

            data: {
              requestId:
                request._id.toString(),
            },
          })
        );

        if (adminNotifs.length > 0) {
          await Notification.insertMany(
            adminNotifs
          );
        }
      } catch (e) {
        console.log(e.message);
      }

      res.status(201).json({
        message:
          'Money donation request submitted',

        request,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// GET ACTIVE MONEY REQUESTS
// ======================================================

router.get('/active', auth, async (req, res) => {
  try {
    const requests =
      await MoneyRequest.find({
        status: 'active',
      })
        .populate(
          'requestedBy',
          'name area profileImage reliabilityScore'
        )
        .sort({ createdAt: -1 });

    res.json({
      requests,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error',
    });
  }
});

// ======================================================
// ACTIVE CASES
// ======================================================

router.get('/active-cases', async (req, res) => {
  try {
    const cases = await MoneyRequest.find({
      donationType: 'case',
      status: 'active',
      targetAmount: { $gt: 0 },   // ✅ only real cases have a target
    })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, cases });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ======================================================
// SINGLE ACTIVE CASE
// ======================================================

router.get(
  '/active-cases/:id',
  async (req, res) => {
    try {
      const c =
        await MoneyRequest.findById(
          req.params.id
        );

      if (!c) {
        return res.status(404).json({
          success: false,
          message: 'Case not found',
        });
      }

      res.json({
        success: true,
        case: c,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }
);

// ======================================================
// APPROVED REQUESTS
// ======================================================
router.get('/approved', auth, async (req, res) => {
  try {
    const donations = await MoneyDonation.find({
      user: req.user._id,
      status: 'approved',
    })
      .populate('caseId', 'patientName title hospital')
      .sort({ createdAt: -1 });

    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ======================================================
// GET MY REQUESTS
// ======================================================

router.get(
  '/my-requests',
  auth,
  async (req, res) => {
    try {
      const requests =
        await MoneyRequest.find({
          requestedBy: req.user._id,
        }).sort({
          createdAt: -1,
        });

      res.json({
        requests,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// GET MY DONATIONS (NEW)
// ======================================================

router.get('/my', auth, async (req, res) => {
  try {
    const donations =
      await MoneyDonation.find({
        user: req.user.id,
      })
        .populate(
          'caseId',
          'patientName patientNameUrdu'
        )
        .sort({ createdAt: -1 });

    res.json({
      success: true,
      donations,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// ======================================================
// PLEDGE DONATION
// ======================================================

router.post(
  '/pledge/:requestId',
  auth,
  requireVerified,

  [
    body('amountPledged')
      .isFloat({ min: 100 }),
  ],

  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0].msg,
        });
      }

      const request =
        await MoneyRequest.findById(
          req.params.requestId
        );

      if (!request) {
        return res.status(404).json({
          message:
            'Money request not found',
        });
      }

      request.donors.push({
        donorId: req.user._id,

        donorName: req.user.name,

        amountPledged:
          req.body.amountPledged,

        paymentMethod:
          req.body.paymentMethod ||
          'bank_transfer',

        status: 'pledged',

        pledgedAt: new Date(),
      });

      await request.save();

      res.json({
        message:
          'Pledge recorded successfully',
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// UPLOAD PAYMENT PROOF
// ======================================================

router.put(
  '/upload-proof/:requestId',

  auth,

  upload.single('screenshot'),

  async (req, res) => {
    try {
      const request =
        await MoneyRequest.findById(
          req.params.requestId
        );

      if (!request) {
        return res.status(404).json({
          message:
            'Money request not found',
        });
      }

      const donorEntry =
        request.donors.find(
          (d) =>
            d.donorId.toString() ===
            req.user._id.toString()
        );

      if (!donorEntry) {
        return res.status(400).json({
          message:
            'No donation entry found',
        });
      }

      donorEntry.proofImage = req.file
        ? `/uploads/donations/${req.file.filename}`
        : '';

      donorEntry.transactionId =
        req.body.transactionId || '';

      donorEntry.amountPaid =
        req.body.amountPaid ||
        donorEntry.amountPledged;

      donorEntry.status = 'paid';

      donorEntry.paidAt = new Date();

      await request.save();

      res.json({
        message:
          'Proof uploaded successfully',
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// CREATE DONATION (NEW)
// ======================================================

router.post(
  '/',

  auth,

  upload.single('screenshot'),

  async (req, res) => {
    try {
      const {
        donationType,
        caseId,
        amount,
        transactionId,
        patientName,
      } = req.body;

      if (!amount || !transactionId) {
        return res.status(400).json({
          success: false,
          message:
            'Amount & TID required',
        });
      }

      const donation =
        await MoneyDonation.create({
          user: req.user.id,

          donationType:
            donationType || 'case',

          caseId: caseId || null,

          patientName:
            patientName ||
            'LhrSehat Charity',

          amount: Number(amount),

          transactionId:
            transactionId.trim(),

          screenshotUrl: req.file
            ? `/uploads/donations/${req.file.filename}`
            : '',

          status: 'pending',
        });

      res.json({
        success: true,
        donation,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }
);

// ======================================================
// ADMIN APPROVE / REJECT REQUEST
// ======================================================

router.put(
  '/admin/approve/:requestId',

  auth,

  requireRole('admin'),

  async (req, res) => {
    try {
      const request =
        await MoneyRequest.findById(
          req.params.requestId
        );

      if (!request) {
        return res.status(404).json({
          message: 'Request not found',
        });
      }

      const { action } = req.body;

      if (action === 'approve') {
        request.status = 'active';
      } else {
        request.status = 'rejected';
      }

      await request.save();

      res.json({
        message:
          'Request updated successfully',
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// VERIFY DONATION
// ======================================================

router.put(
  '/verify/:requestId/:donorId',

  auth,

  requireRole('admin'),

  async (req, res) => {
    try {
      const request =
        await MoneyRequest.findById(
          req.params.requestId
        );

      if (!request) {
        return res.status(404).json({
          message:
            'Money request not found',
        });
      }

      const donorEntry =
        request.donors.find(
          (d) =>
            d.donorId.toString() ===
            req.params.donorId
        );

      if (!donorEntry) {
        return res.status(404).json({
          message:
            'Donor entry not found',
        });
      }

      donorEntry.status = 'verified';

      donorEntry.verifiedAt =
        new Date();

      request.amountRaised +=
        donorEntry.amountPaid ||
        donorEntry.amountPledged;

      await request.save();

      res.json({
        message:
          'Donation verified successfully',
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// GET COMPLETED REQUESTS
// ======================================================

router.get(
  '/completed',

  auth,

  async (req, res) => {
    try {
      const requests =
        await MoneyRequest.find({
          status: 'fulfilled',
        });

      res.json({
        requests,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// CANCEL REQUEST
// ======================================================

router.put(
  '/cancel/:requestId',

  auth,

  async (req, res) => {
    try {
      const request =
        await MoneyRequest.findById(
          req.params.requestId
        );

      if (!request) {
        return res.status(404).json({
          message: 'Request not found',
        });
      }

      if (
        request.requestedBy.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          message: 'Not authorized',
        });
      }

      request.status = 'cancelled';

      await request.save();

      res.json({
        message:
          'Request cancelled successfully',
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

// ======================================================
// GET SINGLE REQUEST DETAILS
// ======================================================

router.get(
  '/request/:requestId',

  auth,

  async (req, res) => {
    try {
      const request =
        await MoneyRequest.findById(
          req.params.requestId
        )
          .populate(
            'requestedBy',
            'name area profileImage'
          )
          .populate(
            'donors.donorId',
            'name profileImage'
          );

      if (!request) {
        return res.status(404).json({
          message: 'Request not found',
        });
      }

      res.json({
        request,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: 'Server error',
      });
    }
  }
);

module.exports = router;