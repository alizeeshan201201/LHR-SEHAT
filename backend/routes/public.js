// backend/routes/public.js
// Public routes — NO admin auth required (accessible to all logged-in users)
const express = require('express');
const router = express.Router();

const User = require('../models/User');
const Blog = require('../models/Blog');
const BloodRequest = require('../models/BloodRequest');
const MoneyDonation = require('../models/MoneyDonation');
const Hospital = require('../models/Hospital');

const { auth } = require('../middleware/auth');

// ======================================================
// 🌍 COMMUNITY IMPACT STATS (public)
// ======================================================
router.get('/stats', auth, async (req, res) => {
  try {
    // Total blood units donated (verified)
    const bloodAgg = await BloodRequest.aggregate([
      { $unwind: '$donors' },
      { $match: { 'donors.status': 'verified' } },
      { $count: 'total' },
    ]);
    const bloodUnits = bloodAgg[0]?.total || 0;

    // Total lives impacted (sum across all users)
    const livesAgg = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$donationStats.livesImpacted' } } },
    ]);
    const livesSaved = livesAgg[0]?.total || 0;

    // Active donors count
    const activeDonors = await User.countDocuments({
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      isBanned: false,
    });

    // Total donation amount (approved)
    const moneyAgg = await MoneyDonation.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalDonated = moneyAgg[0]?.total || 0;

    res.json({
      stats: {
        bloodUnits,
        livesSaved,
        activeDonors,
        totalDonated,
      },
    });
  } catch (err) {
    console.error('Public stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ======================================================
// 🩸 URGENT BLOOD REQUESTS (public)
// ======================================================
router.get('/urgent-blood', auth, async (req, res) => {
  try {
    const requests = await BloodRequest.find({
      status: 'active',
      expiresAt: { $gt: new Date() },
      urgency: { $in: ['critical', 'urgent'] },
    })
      .sort({ urgency: -1, createdAt: -1 })
      .limit(5)
      .lean();

    const formatted = requests.map((r) => ({
      id: r._id,
      bloodGroup: r.bloodGroup,
      patientName: r.patientName,
      hospital: r.hospitalName,
      area: r.area || 'Lahore',
      urgency: r.urgency === 'critical' ? 'Critical' : 'Urgent',
      unitsNeeded: r.unitsNeeded,
      unitsFulfilled: r.unitsFulfilled || 0,
      createdAt: r.createdAt,
    }));

    res.json({ requests: formatted });
  } catch (err) {
    console.error('Urgent blood error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ======================================================
// 📰 BLOGS — list all published (public)
// ======================================================
router.get('/blogs', auth, async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const filter = { isPublished: true };

    if (category && category !== 'all') filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { disease: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
      ];
    }

    const blogs = await Blog.find(filter)
      .populate('author', 'name profileImage')
      .sort({ isPinned: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await Blog.countDocuments(filter);

    res.json({ blogs, total, page: parseInt(page) });
  } catch (err) {
    console.error('Public blogs error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ======================================================
// 📰 SINGLE BLOG (public) — also increments view count
// ======================================================
router.get('/blogs/:id', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'name profileImage')
      .lean();

    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (!blog.isPublished) return res.status(404).json({ message: 'Blog not available' });

    // Increment view count (fire & forget)
    Blog.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).catch(() => {});

    res.json({ blog });
  } catch (err) {
    console.error('Get blog error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ======================================================
// 🚨 HEALTH ALERTS — blogs with severity high/critical
// ======================================================
router.get('/health-alerts', auth, async (req, res) => {
  try {
    const alerts = await Blog.find({
      isPublished: true,
      severity: { $in: ['high', 'critical', 'medium'] },
    })
      .sort({ severity: -1, createdAt: -1 })
      .limit(5)
      .select('title disease severity category createdAt coverImage shortDescription')
      .lean();

    res.json({ alerts });
  } catch (err) {
    console.error('Health alerts error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;