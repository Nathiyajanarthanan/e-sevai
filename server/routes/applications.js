const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const multer = require('multer');

// Setup Multer for file uploads (storing in memory for now, can be changed to disk/S3)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Middleware to protect routes (simplified for demo)
const protect = (req, res, next) => {
  // In a real app, verify JWT here
  // For demo, we just assume a user ID is passed or mock it
  req.user = { _id: '60d0fe4f5311236168a109ca' }; // Mock user ID
  next();
};

// Submit Application
router.post('/submit', protect, upload.any(), async (req, res) => {
  try {
    const { serviceType, personalDetails, familyMembers } = req.body;
    
    // Auto-generate application number
    const applicationNumber = 'TN' + Math.floor(Math.random() * 1000000000);

    const application = await Application.create({
      user: req.user._id,
      serviceType,
      applicationNumber,
      personalDetails: JSON.parse(personalDetails || '{}'),
      familyMembers: JSON.parse(familyMembers || '[]'),
      status: 'approved' // Automatically approved as per requirements
    });

    res.status(201).json({
      success: true,
      applicationNumber,
      message: 'Application submitted and approved instantly'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get User Applications
router.get('/my-applications', protect, async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
