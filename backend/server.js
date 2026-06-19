// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const notificationRoutes = require('./routes/notifications');
const bloodDonationRoutes = require('./routes/bloodDonation');
const organDonationRoutes = require('./routes/organDonation');
const moneyDonationRoutes = require('./routes/moneyDonation');
const adminRoutes = require('./routes/admin');
const publicRoutes = require('./routes/public');
const symptomsRoutes = require('./routes/symptoms');     // ⭐ NEW

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== MIDDLEWARE ====================
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ==================== ROUTES ====================
app.get('/', (req, res) => {
  res.json({
    message: '🏥 LhrSehat API is running!',
    version: '1.2.0',
    endpoints: {
      auth: '/api/auth/*',
      notifications: '/api/notifications/*',
      bloodDonation: '/api/blood/*',
      moneyDonation: '/api/money-donations/*',
      organDonation: '/api/organs/*',
      admin: '/api/admin/*',
      public: '/api/public/*',
      symptoms: '/api/symptoms/*',                       // ⭐ NEW
    },
  });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/blood', bloodDonationRoutes);
app.use('/api/organs', organDonationRoutes);
app.use('/api/money-donations', moneyDonationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/symptoms', symptomsRoutes);                // ⭐ NEW

// ==================== 404 HANDLER ====================
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ==================== ERROR HANDLER ====================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// ==================== DATABASE CONNECTION & SERVER START ====================
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 LhrSehat Server running on http://0.0.0.0:${PORT}`);
      console.log(`📱 For Expo Go use: http://192.168.100.10:${PORT}`);
      console.log(`👑 Admin Panel API: http://192.168.100.10:${PORT}/api/admin`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });