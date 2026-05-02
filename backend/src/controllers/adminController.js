const adminService = require('../services/adminService');

const approveVoter = async (req, res) => {
  try {
    const result = await adminService.approveVoter(req.params.id, req.user._id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const rejectVoter = async (req, res) => {
  try {
    const result = await adminService.rejectVoter(req.params.id, req.user._id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getPendingVoters = async (req, res) => {
  try {
    const result = await adminService.getPendingVoters();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllVoters = async (req, res) => {
  try {
    const result = await adminService.getAllVoters();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const result = await adminService.getDashboardStats();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const markNotificationsRead = async (req, res) => {
  try {
    const result = await adminService.markNotificationsRead();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { approveVoter, rejectVoter, getPendingVoters, getAllVoters, getDashboardStats, markNotificationsRead };
