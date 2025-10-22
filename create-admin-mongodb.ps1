Write-Host "Creating Admin Account in MongoDB..." -ForegroundColor Cyan
Write-Host ""

# First, we need to hash the password using bcrypt
# Since we can't easily do that in PowerShell, we'll use the Node.js bcrypt module

$script = @"
import bcrypt from 'bcryptjs';
import { MongoClient } from 'mongodb';

async function createAdmin() {
  const client = new MongoClient('mongodb://localhost:27017');
  
  try {
    await client.connect();
    const db = client.db('goldfinance');
    const users = db.collection('users');
    
    // Check if admin exists
    const existing = await users.findOne({ email: 'admin@gmail.com' });
    if (existing) {
      console.log('Admin already exists. Updating role to admin...');
      await users.updateOne(
        { email: 'admin@gmail.com' },
        { `$set: { role: 'admin', kycStatus: 'approved' } }
      );
      console.log('✓ Admin role updated!');
    } else {
      // Hash password
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      // Create admin
      await users.insertOne({
        email: 'admin@gmail.com',
        password: hashedPassword,
        name: 'System Admin',
        phone: '0000000000',
        role: 'admin',
        kycStatus: 'approved',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('✓ Admin account created!');
    }
    
    console.log('');
    console.log('Login Credentials:');
    console.log('  Email: admin@gmail.com');
    console.log('  Password: admin123');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
}

createAdmin();
"@

# Save script to temp file
$tempFile = Join-Path $env:TEMP "create-admin.mjs"
$script | Out-File -FilePath $tempFile -Encoding UTF8

# Run the script
Write-Host "Running admin creation script..." -ForegroundColor Yellow
node $tempFile

# Clean up
Remove-Item $tempFile

Write-Host ""
