const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Should be hashed in a real app (e.g., bcrypt)
  phoneNumber: { type: String, required: true },
  region: { type: String, default: 'Unknown' },
  role: { type: String, enum: ['Admin', 'Voter'], default: 'Voter' },
  status: { type: String, enum: ['Pending', 'Active'], default: 'Pending' },
  hasVoted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
