const Election = require('../models/Election');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const createElection = async (data, adminId) => {
  const candidates = data.candidates.map(c => ({ name: c.name, voteCount: 0 }));
  const election = await Election.create({
    title: data.title,
    startTime: data.startTime,
    endTime: data.endTime,
    allowedVoters: data.allowedVoters || [],
    status: 'Upcoming',
    candidates
  });

  await Notification.create({
    type: 'ELECTION_CREATED',
    message: `New election "${data.title}" has been created.`,
    relatedElection: election._id
  });

  await AuditLog.create({
    action: 'ELECTION_CREATED',
    performedBy: adminId,
    details: { electionId: election._id, title: data.title }
  });

  return { success: true, election };
};

const getAllElections = async () => {
  const elections = await Election.find().sort({ createdAt: -1 });
  return { success: true, elections };
};

const getElectionById = async (id) => {
  const election = await Election.findById(id);
  if (!election) throw new Error('Election not found');
  return { success: true, election };
};

const updateElectionStatus = async (id, status, adminId) => {
  const election = await Election.findByIdAndUpdate(
    id,
    { status },
    { new: true }
  );
  if (!election) throw new Error('Election not found');

  if (status === 'Ended') {
    await Notification.create({
      type: 'ELECTION_ENDED',
      message: `Election "${election.title}" has ended.`,
      relatedElection: election._id
    });
  }

  await AuditLog.create({
    action: 'ELECTION_STATUS_UPDATED',
    performedBy: adminId,
    details: { electionId: id, newStatus: status }
  });

  return { success: true, election };
};

const deleteElection = async (id, adminId) => {
  const election = await Election.findByIdAndDelete(id);
  if (!election) throw new Error('Election not found');

  await AuditLog.create({
    action: 'ELECTION_DELETED',
    performedBy: adminId,
    details: { electionId: id, title: election.title }
  });

  return { success: true, message: 'Election deleted' };
};

module.exports = { createElection, getAllElections, getElectionById, updateElectionStatus, deleteElection };
