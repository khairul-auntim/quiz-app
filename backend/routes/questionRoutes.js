const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getRandomQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  bulkImportQuestions
} = require('../controllers/questionController');
const { protect, admin } = require('../middleware/auth');

router.route('/')
  .get(protect, getQuestions)
  .post(protect, admin, createQuestion);

router.get('/random', protect, getRandomQuestions);
router.post('/bulk', protect, admin, bulkImportQuestions);

router.route('/:id')
  .get(protect, getQuestion)
  .put(protect, admin, updateQuestion)
  .delete(protect, admin, deleteQuestion);

module.exports = router;
