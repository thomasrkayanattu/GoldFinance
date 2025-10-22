const axios = require('axios');
require('dotenv').config();

const BASE_URL = 'http://localhost:5000/api';

// Replace with a valid JWT token from your application
const AUTH_TOKEN = 'your_jwt_token_here';

const testEmail = async () => {
  try {
    // Test KYC Verified Email
    console.log('Testing KYC Verified Email...');
    await axios.post(
      `${BASE_URL}/notifications/email/kyc-verified`,
      {
        email: 'test@example.com',
        name: 'Test User'
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AUTH_TOKEN}`
        }
      }
    );
    console.log('✅ KYC Verified Email sent successfully');

    // Test Loan Approved Email
    console.log('\nTesting Loan Approved Email...');
    await axios.post(
      `${BASE_URL}/notifications/email/loan-approved`,
      {
        email: 'test@example.com',
        name: 'Test User',
        appointmentDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        location: '123 Test Street, Test City'
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AUTH_TOKEN}`
        }
      }
    );
    console.log('✅ Loan Approved Email sent successfully');

    // Test EMI Reminder Email
    console.log('\nTesting EMI Reminder Email...');
    await axios.post(
      `${BASE_URL}/notifications/email/emi-reminder`,
      {
        email: 'test@example.com',
        name: 'Test User',
        amount: 5000,
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString() // 3 days from now
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AUTH_TOKEN}`
        }
      }
    );
    console.log('✅ EMI Reminder Email sent successfully');

    // Test Staff Registration Approved Email
    console.log('\nTesting Staff Registration Approved Email...');
    await axios.post(
      `${BASE_URL}/notifications/email/staff-approved`,
      {
        email: 'staff@example.com',
        name: 'New Staff Member'
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AUTH_TOKEN}`
        }
      }
    );
    console.log('✅ Staff Registration Approved Email sent successfully');

  } catch (error) {
    console.error('\n❌ Error sending test email:', error.response?.data || error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
};

testEmail();
