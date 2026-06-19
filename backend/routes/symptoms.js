// backend/routes/symptoms.js
const express = require('express');
const SymptomHistory = require('../models/SymptomHistory');
const ModelFeedback = require('../models/ModelFeedback');
const { auth } = require('../middleware/auth');

const router = express.Router();

// ==================== SAVE PREDICTION TO HISTORY ====================
router.post('/history', auth, async (req, res) => {
  try {
    const {
      symptoms,
      predictions,
      isEmergency,
      emergencyMessage,
      matchedRedFlags,
      warning,
      unknownSymptoms,
    } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ message: 'Symptoms are required' });
    }

    const topPred = predictions && predictions.length > 0 ? predictions[0] : null;

    const history = new SymptomHistory({
      userId: req.user._id,
      symptoms,
      predictions: predictions || [],
      isEmergency: isEmergency || false,
      emergencyMessage: emergencyMessage || '',
      matchedRedFlags: matchedRedFlags || [],
      warning: warning || '',
      unknownSymptoms: unknownSymptoms || [],
      topPrediction: topPred?.condition || '',
      topConfidence: topPred?.confidence_percent || 0,
    });

    await history.save();

    res.status(201).json({
      message: 'History saved',
      historyId: history._id,
    });
  } catch (error) {
    console.error('Save history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET MY HISTORY ====================
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;

    const history = await SymptomHistory.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    const total = await SymptomHistory.countDocuments({ userId: req.user._id });

    res.json({ history, total, page: parseInt(page) });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET SINGLE HISTORY DETAILS ====================
router.get('/history/:id', auth, async (req, res) => {
  try {
    const history = await SymptomHistory.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!history) return res.status(404).json({ message: 'Not found' });

    res.json({ history });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== DELETE HISTORY ITEM ====================
router.delete('/history/:id', auth, async (req, res) => {
  try {
    const result = await SymptomHistory.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!result) return res.status(404).json({ message: 'Not found' });

    // Also delete linked feedback
    if (result.feedbackId) {
      await ModelFeedback.findByIdAndDelete(result.feedbackId);
    }

    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== CLEAR ALL HISTORY ====================
router.delete('/history', auth, async (req, res) => {
  try {
    await SymptomHistory.deleteMany({ userId: req.user._id });
    await ModelFeedback.deleteMany({ userId: req.user._id });
    res.json({ message: 'All history cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== SUBMIT MODEL FEEDBACK ====================
router.post('/feedback', auth, async (req, res) => {
  try {
    const {
      historyId,
      symptoms,
      predictedDisease,
      predictedConfidence,
      isCorrect,
      actualDisease,
      medicalReportImage,
      userNotes,
    } = req.body;

    if (!historyId || !predictedDisease || typeof isCorrect !== 'boolean') {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    // If incorrect - report image and actual disease are mandatory
    if (!isCorrect) {
      if (!medicalReportImage) {
        return res.status(400).json({
          message: 'Medical report image is required when reporting incorrect prediction',
        });
      }
      if (!actualDisease || !actualDisease.trim()) {
        return res.status(400).json({
          message: 'Actual disease name is required when reporting incorrect prediction',
        });
      }
    }

    // Check if feedback already exists for this history
    const existing = await ModelFeedback.findOne({
      historyId,
      userId: req.user._id,
    });
    if (existing) {
      return res.status(400).json({ message: 'Feedback already submitted for this prediction' });
    }

    const feedback = new ModelFeedback({
      userId: req.user._id,
      historyId,
      symptoms: symptoms || [],
      predictedDisease,
      predictedConfidence: predictedConfidence || 0,
      isCorrect,
      actualDisease: actualDisease || '',
      medicalReportImage: medicalReportImage || '',
      userNotes: userNotes || '',
    });

    await feedback.save();

    // Mark history as having feedback
    await SymptomHistory.findByIdAndUpdate(historyId, {
      hasFeedback: true,
      feedbackId: feedback._id,
    });

    res.status(201).json({
      message: isCorrect
        ? 'Thank you for confirming! Your feedback helps us improve.'
        : 'Thank you! Your medical report has been submitted for review.',
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== GET MY FEEDBACK ====================
router.get('/feedback/my', auth, async (req, res) => {
  try {
    const feedback = await ModelFeedback.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ feedback });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;