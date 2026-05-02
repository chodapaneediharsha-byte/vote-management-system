const express = require('express');
const router = express.Router();
const { createElection, getAllElections, getElectionById, updateElectionStatus, deleteElection } = require('../controllers/electionController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');
const { createElectionSchema, updateElectionStatusSchema } = require('../validators/electionValidator');

// Public: Anyone authenticated can view elections
router.get('/', protect, getAllElections);
router.get('/:id', protect, getElectionById);

// Admin only
router.post('/', protect, authorizeRoles('Admin'), validate(createElectionSchema), createElection);
router.patch('/:id/status', protect, authorizeRoles('Admin'), validate(updateElectionStatusSchema), updateElectionStatus);
router.delete('/:id', protect, authorizeRoles('Admin'), deleteElection);

module.exports = router;
