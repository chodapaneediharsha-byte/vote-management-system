const express = require('express');
const router = express.Router();
const { vote } = require('../controllers/voteController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

// Only Active Voters can cast a vote
router.post('/', protect, authorizeRoles('Voter'), vote);

module.exports = router;
