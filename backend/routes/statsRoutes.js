const express = require('express');
const router = express.Router();
const {
  getUserStats,
  getLeaderboard,
  getAdminStats,
  getAllUsers
} = require('../controllers/statsController');
const { protect, admin } = require('../middleware/auth');

router.get('/', protect, getUserStats);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/admin/dashboard', protect, admin, getAdminStats);
router.get('/admin/users', protect, admin, getAllUsers);

module.exports = router;
