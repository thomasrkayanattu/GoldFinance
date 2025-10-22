// MongoDB helper script to manage login verifications
// Run with: node manage-verifications.js [command]
// Commands: list, reset, approve-all, reject-all

const mongoose = require('mongoose');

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

async function listPendingVerifications() {
  const pending = await User.find({
    role: 'staff',
    loginVerificationStatus: 'pending'
  }).select('name email loginVerificationStatus lastLoginAttempt');
  
  console.log('\n📋 Pending Login Verifications:');
  console.log('================================');
  if (pending.length === 0) {
    console.log('No pending verifications found.');
  } else {
    pending.forEach((user, index) => {
      console.log(`\n${index + 1}. ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Status: ${user.loginVerificationStatus}`);
      console.log(`   Last Attempt: ${user.lastLoginAttempt || 'N/A'}`);
    });
  }
  console.log('\n');
}

async function resetAllToApproved() {
  const result = await User.updateMany(
    { role: 'staff' },
    { $set: { loginVerificationStatus: 'approved' } }
  );
  console.log(`✅ Reset ${result.modifiedCount} staff users to 'approved' status`);
}

async function resetAllToPending() {
  const result = await User.updateMany(
    { role: 'staff' },
    { 
      $set: { 
        loginVerificationStatus: 'pending',
        lastLoginAttempt: new Date()
      } 
    }
  );
  console.log(`✅ Reset ${result.modifiedCount} staff users to 'pending' status`);
}

async function approveAll() {
  const result = await User.updateMany(
    { role: 'staff', loginVerificationStatus: 'pending' },
    { $set: { loginVerificationStatus: 'approved' } }
  );
  console.log(`✅ Approved ${result.modifiedCount} pending staff verifications`);
}

async function rejectAll() {
  const result = await User.updateMany(
    { role: 'staff', loginVerificationStatus: 'pending' },
    { $set: { loginVerificationStatus: 'rejected' } }
  );
  console.log(`✅ Rejected ${result.modifiedCount} pending staff verifications`);
}

async function showStats() {
  const total = await User.countDocuments({ role: 'staff' });
  const pending = await User.countDocuments({ role: 'staff', loginVerificationStatus: 'pending' });
  const approved = await User.countDocuments({ role: 'staff', loginVerificationStatus: 'approved' });
  const rejected = await User.countDocuments({ role: 'staff', loginVerificationStatus: 'rejected' });
  
  console.log('\n📊 Staff Login Verification Stats:');
  console.log('==================================');
  console.log(`Total Staff Users: ${total}`);
  console.log(`✅ Approved: ${approved}`);
  console.log(`⏳ Pending: ${pending}`);
  console.log(`❌ Rejected: ${rejected}`);
  console.log('\n');
}

async function main() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    const command = process.argv[2] || 'list';

    switch (command) {
      case 'list':
        await listPendingVerifications();
        break;
      case 'stats':
        await showStats();
        break;
      case 'reset':
        await resetAllToPending();
        break;
      case 'approve-all':
        await approveAll();
        break;
      case 'reject-all':
        await rejectAll();
        break;
      case 'clear':
        await resetAllToApproved();
        break;
      default:
        console.log('Unknown command. Available commands:');
        console.log('  list        - List all pending verifications');
        console.log('  stats       - Show verification statistics');
        console.log('  reset       - Reset all staff to pending status');
        console.log('  approve-all - Approve all pending verifications');
        console.log('  reject-all  - Reject all pending verifications');
        console.log('  clear       - Reset all staff to approved status');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

main();
