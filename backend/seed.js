require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const User = require('./src/models/User');
const Election = require('./src/models/Election');

const seedData = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      console.log('No MONGO_URI provided. Starting in-memory MongoDB Replica Set for seeding...');
      const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
      mongoUri = replSet.getUri();
    }

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Election.deleteMany({});
    console.log('Cleared existing data.');

    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const voterPassword = await bcrypt.hash('voter123', salt);

    // Create Admin
    await User.create({
      name: 'System Admin',
      email: 'admin@vote.com',
      password: adminPassword,
      phoneNumber: '1234567890',
      role: 'Admin',
      status: 'Active'
    });
    console.log('Admin user created: admin@vote.com / admin123');

    // Create Active Voter
    await User.create({
      name: 'John Voter',
      email: 'john@vote.com',
      password: voterPassword,
      phoneNumber: '0987654321',
      role: 'Voter',
      status: 'Active',
      hasVoted: false,
      region: 'North America'
    });
    console.log('Active voter created: john@vote.com / voter123');

    // Create Pending Voter
    await User.create({
      name: 'Jane Pending',
      email: 'jane@vote.com',
      password: voterPassword,
      phoneNumber: '1122334455',
      role: 'Voter',
      status: 'Pending',
      hasVoted: false,
      region: 'Europe'
    });
    console.log('Pending voter created: jane@vote.com / voter123');

    // Create an Election
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    await Election.create({
      title: 'Global Tech Leadership 2026',
      status: 'Active',
      startTime: now,
      endTime: tomorrow,
      candidates: [
        { name: 'Innovation Party', voteCount: 0 },
        { name: 'Stability Guild', voteCount: 0 },
        { name: 'Progressive Alliance', voteCount: 0 }
      ]
    });
    console.log('Active election created.');

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
