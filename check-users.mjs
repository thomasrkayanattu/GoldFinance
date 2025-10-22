import { MongoClient } from 'mongodb';

async function checkUsers() {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('goldfinance');
    const users = await db.collection('users').find({}).toArray();
    
    console.log(`\nTotal users: ${users.length}\n`);
    if (users.length === 0) {
      console.log('No users found. You need to register users first.');
    } else {
      users.forEach(u => {
        console.log(`Email: ${u.email}`);
        console.log(`Role: ${u.role}`);
        console.log(`Name: ${u.name}`);
        console.log('---');
      });
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.close();
  }
}

checkUsers();
