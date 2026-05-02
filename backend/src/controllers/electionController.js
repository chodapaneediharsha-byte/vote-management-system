const electionService = require('../services/electionService');

const createElection = async (req, res) => {
  try {
    const result = await electionService.createElection(req.body, req.user._id);
    return res.status(201).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getAllElections = async (req, res) => {
  try {
    const result = await electionService.getAllElections();
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getElectionById = async (req, res) => {
  try {
    const result = await electionService.getElectionById(req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(404).json({ success: false, message: error.message });
  }
};

const updateElectionStatus = async (req, res) => {
  try {
    const result = await electionService.updateElectionStatus(req.params.id, req.body.status, req.user._id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const deleteElection = async (req, res) => {
  try {
    const result = await electionService.deleteElection(req.params.id, req.user._id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { createElection, getAllElections, getElectionById, updateElectionStatus, deleteElection };
