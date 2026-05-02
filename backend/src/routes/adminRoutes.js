const express = require('express');
const router = express.Router();
const { approveVoter, rejectVoter, getPendingVoters, getAllVoters, getDashboardStats, markNotificationsRead } = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

// All admin routes require Admin role
router.use(protect, authorizeRoles('Admin'));

router.get('/dashboard', getDashboardStats);
router.get('/voters', getAllVoters);
router.get('/voters/pending', getPendingVoters);
router.patch('/voters/:id/approve', approveVoter);
router.delete('/voters/:id/reject', rejectVoter);
router.patch('/notifications/read', markNotificationsRead);

module.exports = router;
