const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  serviceType: {
    type: String,
    required: true
  },
  applicationNumber: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['approved', 'rejected', 'pending'],
    default: 'approved' // Automatically approved as per requirements
  },
  personalDetails: {
    applicantName: String,
    applicantNameTamil: String,
    fatherName: String,
    dob: String,
    gender: String,
    aadhaar: String,
    mobile: String,
    address: String,
    district: String,
    taluk: String,
    income: String,
  },
  familyMembers: [{
    name: String,
    age: String,
    relationship: String
  }],
  documents: [{
    docType: String,
    fileUrl: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
