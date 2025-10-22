import { connectDB } from './src/config/db';
import { User } from './src/models/User';

async function createAdmin() {
  try {
    await connectDB();
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@gmail.com' });
    
    if (existingAdmin) {
      console.log('Admin account already exists!');
      console.log('Email: admin@gmail.com');
      console.log('Password: admin123');
      process.exit(0);
    }
    
    // Create admin user
    const admin = await User.create({
      email: 'admin@gmail.com',
      password: 'admin123',
      name: 'System Admin',
      phone: '0000000000',
      role: 'admin',
      kycStatus: 'approved',
    });
    
    console.log('✓ Admin account created successfully!');
    console.log('');
    console.log('Login Credentials:');
    console.log('  Email: admin@gmail.com');
    console.log('  Password: admin123');
    console.log('');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
}

createAdmin();
