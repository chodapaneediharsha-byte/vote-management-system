const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  voteCount: { type: Number, default: 0 }
});

const electionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Ended', 'Upcoming'], default: 'Upcoming' },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  allowedVoters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  candidates: [candidateSchema]
}, { timestamps: true });

module.exports = mongoose.model('Election', electionSchema);
