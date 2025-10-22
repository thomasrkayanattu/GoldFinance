// Test script to create a staff user with pending login verification
// Run with: node test-staff-verification.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = 'mongodb://localhost:27017/goldloan';

const UserSchema = new mongoose.Schema({
  email: String,
  password: String,
  name: String,
  role: String,
  phone: String,
  kycStatus: String,
  loginVerificationStatus: String,
  loginVerificationMethod: String,
  lastLoginAttempt: Date,
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

async function createTestStaffUser() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('staff123', salt);

    // Create staff user with pending verification
    const staffUser = new User({
      email: 'teststaff@example.com',
      password: hashedPassword,
      name: 'Test Staff Member',
      role: 'staff',
      phone: '+91 9876543210',
      kycStatus: 'verified',
      loginVerificationStatus: 'pending',
      loginVerificationMethod: 'Password',
      lastLoginAttempt: new Date(),
    });

    await staffUser.save();
    console.log('✅ Test staff user created successfully!');
    console.log('Email: teststaff@example.com');
    console.log('Password: staff123');
    console.log('Status: Pending login verification');

    // Create another one
    const staffUser2 = new User({
      email: 'staffmember2@example.com',
      password: hashedPassword,
      name: 'Priya Sharma',
      role: 'staff',
      phone: '+91 9123456789',
      kycStatus: 'verified',
      loginVerificationStatus: 'pending',
      loginVerificationMethod: 'OTP',
      lastLoginAttempt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    });

    await staffUser2.save();
    console.log('✅ Second test staff user created!');
    console.log('Email: staffmember2@example.com');
    console.log('Password: staff123');

    await mongoose.disconnect();
    console.log('\n✅ Done! You can now see these users in the admin dashboard.');
  } catch (error) {
    console.error('Error:', error);
    await mongoose.disconnect();
  }
}

createTestStaffUser();
