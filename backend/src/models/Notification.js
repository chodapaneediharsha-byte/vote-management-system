const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['NEW_USER_REGISTERED', 'ELECTION_ENDED', 'VOTE_CAST', 'USER_APPROVED', 'ELECTION_CREATED'],
    required: true
  },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  relatedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  relatedElection: { type: mongoose.Schema.Types.ObjectId, ref: 'Election' }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
