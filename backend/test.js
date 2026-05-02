require('dotenv').config();
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');

const User = require('./src/models/User');
const Election = require('./src/models/Election');
const AuditLog = require('./src/models/AuditLog');
const { castVote } = require('./src/services/voteService');

const runTest = async () => {
  console.log('--- Starting Voting System Test ---');
  
  // 1. Setup Database
  console.log('1. Spinning up MongoDB In-Memory Replica Set (required for transactions)...');
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const mongoUri = replSet.getUri();
  
  await mongoose.connect(mongoUri);
  console.log(`Connected to mock DB`);

  try {
    // Ensure all collections are created before starting any transactions
    await User.createCollection();
    await Election.createCollection();
    await AuditLog.createCollection();

    // 2. Seed Data
    console.log('\n2. Seeding initial data...');
    const voter = await User.create({
      name: 'Test Voter',
      email: 'voter@test.com',
      password: 'password123',
      role: 'Voter',
      status: 'Active',
      hasVoted: false
    });

    const election = await Election.create({
      title: 'Presidential Election 2026',
      status: 'Active',
      candidates: [
        { name: 'Alice Smith', voteCount: 0 },
        { name: 'Bob Jones', voteCount: 0 }
      ]
    });

    console.log(`Created Voter: ${voter.name} (Active, hasVoted: false)`);
    console.log(`Created Election: ${election.title} with 2 candidates`);
    
    const candidateId = election.candidates[0]._id;

    // 3. Test The Transaction Service Directly
    console.log('\n3. Simulating a vote cast (testing the atomic transaction)...');
    
    const result = await castVote(voter._id, election._id, candidateId);
    console.log('Vote cast successful:', result.success);

    // 4. Verify Results
    console.log('\n4. Verifying final state in database...');
    const updatedVoter = await User.findById(voter._id);
    console.log(`Voter 'hasVoted' status: ${updatedVoter.hasVoted}`); // Should be true

    const updatedElection = await Election.findById(election._id);
    console.log(`Alice Smith vote count: ${updatedElection.candidates[0].voteCount}`); // Should be 1

    const auditLogs = await AuditLog.find({});
    console.log(`Audit Logs created: ${auditLogs.length}`);
    console.log(`Audit Log Action: ${auditLogs[0].action}`);

    // 5. Simulate Double Voting Race Condition
    console.log('\n5. Simulating a malicious double-vote attempt...');
    try {
      await castVote(voter._id, election._id, candidateId);
      console.error('FAIL: Double vote succeeded (this should not happen)!');
    } catch (error) {
      console.log(`SUCCESS: Double vote blocked!`);
      console.log(`System Error caught: ${error.message}`);
    }

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    console.log('\n--- Test Complete, tearing down ---');
    await mongoose.disconnect();
    await replSet.stop();
    process.exit(0);
  }
};

runTest();
