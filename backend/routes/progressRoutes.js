const express = require('express');
const router = express.Router();
const {
  startSession,
  submitAnswer,
  completeSession,
  getProgressHistory,
  getProgress
} = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

router.post('/start', protect, startSession);
router.get('/', protect, getProgressHistory);
router.get('/:id', protect, getProgress);
router.post('/:id/answer', protect, submitAnswer);
router.put('/:id/complete', protect, completeSession);

module.exports = router;
