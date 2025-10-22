import { MongoClient } from 'mongodb';

async function updateToAdmin() {
  const client = new MongoClient('mongodb://localhost:27017');
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('goldfinance');
    const users = db.collection('users');
    
    // Update the user to admin role
    const result = await users.updateOne(
      { email: 'admin@gmail.com' },
      { $set: { role: 'admin', kycStatus: 'approved' } }
    );
    
    if (result.matchedCount > 0) {
      console.log('✓ User updated to admin role successfully!');
      console.log('');
      console.log('Login Credentials:');
      console.log('  Email: admin@gmail.com');
      console.log('  Password: admin123');
    } else {
      console.log('✗ User not found. Please register first with admin@gmail.com');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
}

updateToAdmin();
