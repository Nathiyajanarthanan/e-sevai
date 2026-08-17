const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Register User
router.post('/register', async (req, res) => {
  try {
    const { fullName, mobileNumber, email, password } = req.body;
    
    let userExists = await User.findOne({ $or: [{ email }, { mobileNumber }] });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      fullName,
      mobileNumber,
      email,
      password
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'fallbacksecret', {
      expiresIn: '30d'
    });

    res.status(201).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    
    // Identifier can be email or mobile
    const user = await User.findOne({ 
      $or: [{ email: identifier }, { mobileNumber: identifier }] 
    });

    if (user && (await user.matchPassword(password))) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'fallbacksecret', {
        expiresIn: '30d'
      });
      
      res.json({
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        token
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
