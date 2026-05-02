const User = require('../models/User');
const Election = require('../models/Election');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

/**
 * Approve a pending voter → moves them to 'Active'
 */
const approveVoter = async (voterId, adminId) => {
  const user = await User.findOneAndUpdate(
    { _id: voterId, status: 'Pending' },
    { $set: { status: 'Active' } },
    { new: true }
  ).select('-password');

  if (!user) throw new Error('Voter not found or already approved');

  await Notification.create({
    type: 'USER_APPROVED',
    message: `Voter "${user.name}" has been approved by an admin.`,
    relatedUser: user._id
  });

  await AuditLog.create({
    action: 'USER_APPROVED',
    performedBy: adminId,
    details: { voterId, voterName: user.name }
  });

  return { success: true, user };
};

/**
 * Reject a pending voter
 */
const rejectVoter = async (voterId, adminId) => {
  const user = await User.findByIdAndDelete(voterId);
  if (!user) throw new Error('Voter not found');

  await AuditLog.create({
    action: 'USER_REJECTED',
    performedBy: adminId,
    details: { voterId, voterName: user.name }
  });

  return { success: true, message: 'Voter rejected and removed' };
};

/**
 * Get all pending voters for admin review
 */
const getPendingVoters = async () => {
  const voters = await User.find({ status: 'Pending', role: 'Voter' }).select('-password').sort({ createdAt: -1 });
  return { success: true, voters };
};

/**
 * Get all voters
 */
const getAllVoters = async () => {
  const voters = await User.find({ role: 'Voter' }).select('-password').sort({ createdAt: -1 });
  return { success: true, voters };
};

/**
 * Dashboard Aggregation: Voter turnout percentages, geographic distribution, real-time status
 */
const getDashboardStats = async () => {
  // 1. User stats aggregation
  const userStats = await User.aggregate([
    { $match: { role: 'Voter' } },
    {
      $group: {
        _id: null,
        totalVoters: { $sum: 1 },
        activeVoters: { $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] } },
        pendingVoters: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
        votedCount: { $sum: { $cond: ['$hasVoted', 1, 0] } }
      }
    }
  ]);

  // 2. Geographic distribution (simulated via region field)
  const geographicDistribution = await User.aggregate([
    { $match: { role: 'Voter', status: 'Active' } },
    {
      $group: {
        _id: '$region',
        count: { $sum: 1 },
        voted: { $sum: { $cond: ['$hasVoted', 1, 0] } }
      }
    },
    { $sort: { count: -1 } }
  ]);

  // 3. Election stats
  const electionStats = await Election.aggregate([
    {
      $project: {
        title: 1,
        status: 1,
        totalVotes: {
          $reduce: {
            input: '$candidates.voteCount',
            initialValue: 0,
            in: { $add: ['$$value', '$$this'] }
          }
        },
        candidateCount: { $size: '$candidates' },
        candidates: 1
      }
    },
    { $sort: { createdAt: -1 } }
  ]);

  // 4. Recent audit logs
  const recentActivity = await AuditLog.find()
    .sort({ createdAt: -1 })
    .limit(20)
    .populate('performedBy', 'name email');

  // 5. Recent notifications
  const notifications = await Notification.find()
    .sort({ createdAt: -1 })
    .limit(20);

  const stats = userStats[0] || { totalVoters: 0, activeVoters: 0, pendingVoters: 0, votedCount: 0 };
  const turnoutPercentage = stats.activeVoters > 0
    ? ((stats.votedCount / stats.activeVoters) * 100).toFixed(1)
    : 0;

  return {
    success: true,
    dashboard: {
      overview: {
        ...stats,
        turnoutPercentage: Number(turnoutPercentage)
      },
      geographicDistribution,
      electionStats,
      recentActivity,
      notifications
    }
  };
};

/**
 * Mark notifications as read
 */
const markNotificationsRead = async () => {
  await Notification.updateMany({ read: false }, { $set: { read: true } });
  return { success: true, message: 'All notifications marked as read' };
};

module.exports = {
  approveVoter,
  rejectVoter,
  getPendingVoters,
  getAllVoters,
  getDashboardStats,
  markNotificationsRead
};
