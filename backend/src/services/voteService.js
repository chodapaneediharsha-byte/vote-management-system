const mongoose = require('mongoose');
const User = require('../models/User');
const Election = require('../models/Election');
const AuditLog = require('../models/AuditLog');

/**
 * Cast a vote with full transactional integrity to prevent race conditions
 * and ensure data consistency.
 * 
 * @param {string} userId - The ID of the voter
 * @param {string} electionId - The ID of the election
 * @param {string} candidateId - The ID of the candidate
 * @returns {Object} Result object indicating success or failure
 */
const castVote = async (userId, electionId, candidateId) => {
  // Start a MongoDB session for the transaction
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();

    // 1. Check if the election is currently active
    const election = await Election.findById(electionId).session(session);
    if (!election) {
      throw new Error('Election not found');
    }
    
    if (election.status !== 'Active') {
      throw new Error('This election is not currently active');
    }

    const now = new Date();
    if (now < election.startTime || now > election.endTime) {
      throw new Error('Voting is not allowed outside the scheduled time window');
    }

    // 2. Check if user is allowed to vote in this election
    if (election.allowedVoters && election.allowedVoters.length > 0) {
      const isAllowed = election.allowedVoters.some(id => id.toString() === userId.toString());
      if (!isAllowed) {
        throw new Error('You are not authorized to vote in this specific election');
      }
    }

    // 2. Atomically check and update the voter status (Prevents Race Condition)
    // We only update if `hasVoted` is false. If it's already true, this returns null.
    const userUpdateResult = await User.findOneAndUpdate(
      { _id: userId, hasVoted: false, status: 'Active' },
      { $set: { hasVoted: true } },
      { session, new: true }
    );

    if (!userUpdateResult) {
      throw new Error('User has already voted or is not an active voter');
    }

    // 3. Atomically increment the candidate's count
    // Assumes Candidate is either a subdocument in Election or a separate model.
    // For this example, we assume candidates are embedded in the Election model:
    // { candidates: [{ _id: candidateId, voteCount: 0 }] }
    const electionUpdateResult = await Election.findOneAndUpdate(
      { _id: electionId, 'candidates._id': candidateId },
      { $inc: { 'candidates.$.voteCount': 1 } },
      { session, new: true }
    );

    if (!electionUpdateResult) {
      throw new Error('Candidate not found in this election');
    }

    // 4. Create an Audit Log for this critical action
    await AuditLog.create([{
      action: 'VOTE_CAST',
      performedBy: userId,
      details: { electionId, candidateId },
      timestamp: new Date()
    }], { session });

    // If all steps succeed, commit the transaction
    await session.commitTransaction();
    
    return { success: true, message: 'Vote successfully cast' };

  } catch (error) {
    // If any step fails, roll back all database changes
    await session.abortTransaction();
    console.error('Vote Transaction Failed:', error.message);
    throw new Error(`Vote casting failed: ${error.message}`);
  } finally {
    // End the session
    session.endSession();
  }
};

module.exports = {
  castVote
};
