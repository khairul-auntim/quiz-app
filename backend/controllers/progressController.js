const Progress = require('../models/Progress');
const UserStats = require('../models/UserStats');
const Question = require('../models/Question');

// @desc    Start a new quiz/practice session
// @route   POST /api/progress/start
// @access  Private
exports.startSession = async (req, res) => {
  try {
    const { category, mode, questionIds } = req.body;

    if (!category || !mode || !questionIds || !Array.isArray(questionIds)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide category, mode, and questionIds'
      });
    }

    const progress = await Progress.create({
      user: req.user._id,
      category,
      mode,
      totalQuestions: questionIds.length,
      answers: []
    });

    res.status(201).json({
      success: true,
      data: progress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit an answer
// @route   POST /api/progress/:id/answer
// @access  Private
exports.submitAnswer = async (req, res) => {
  try {
    const { questionId, selectedOption, timeSpent } = req.body;

    const progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Progress session not found'
      });
    }

    // Verify this progress belongs to the user
    if (progress.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Get the question to check the correct answer
    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    // Find the correct option
    const selectedOpt = question.options.id(selectedOption);
    const isCorrect = selectedOpt ? selectedOpt.isCorrect : false;

    // Add answer to progress
    progress.answers.push({
      question: questionId,
      selectedOption,
      isCorrect,
      timeSpent: timeSpent || 0
    });

    // Update total time spent
    progress.timeSpent += timeSpent || 0;

    // Calculate score
    if (isCorrect) {
      progress.score += question.points;
    }

    await progress.save();

    res.json({
      success: true,
      data: {
        isCorrect,
        correctOption: question.options.find(opt => opt.isCorrect)._id,
        explanation: question.explanation,
        currentScore: progress.score
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Complete a quiz/practice session
// @route   PUT /api/progress/:id/complete
// @access  Private
exports.completeSession = async (req, res) => {
  try {
    const progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Progress session not found'
      });
    }

    if (progress.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    progress.status = 'completed';
    await progress.save();

    // Update user stats
    await updateUserStats(req.user._id, progress);

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user's progress history
// @route   GET /api/progress
// @access  Private
exports.getProgressHistory = async (req, res) => {
  try {
    const { category, status, page = 1, limit = 10 } = req.query;

    let query = { user: req.user._id };

    if (category) {
      query.category = category;
    }

    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const progressList = await Progress.find(query)
      .populate('category', 'name color icon')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Progress.countDocuments(query);

    res.json({
      success: true,
      count: progressList.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: progressList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single progress session
// @route   GET /api/progress/:id
// @access  Private
exports.getProgress = async (req, res) => {
  try {
    const progress = await Progress.findById(req.params.id)
      .populate('category', 'name color icon')
      .populate('answers.question', 'question options explanation difficulty points');

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Progress session not found'
      });
    }

    if (progress.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper function to update user stats
async function updateUserStats(userId, progress) {
  try {
    let userStats = await UserStats.findOne({ user: userId });

    if (!userStats) {
      userStats = await UserStats.create({ user: userId });
    }

    // Update overall stats
    userStats.totalQuizzes += 1;
    userStats.totalQuestions += progress.totalQuestions;
    userStats.correctAnswers += progress.correctAnswers;
    userStats.wrongAnswers += progress.wrongAnswers;
    userStats.totalTimeSpent += progress.timeSpent;
    userStats.lastActivityDate = new Date();

    // Update category stats
    let categoryStats = userStats.categoryStats.find(
      cs => cs.category.toString() === progress.category.toString()
    );

    if (!categoryStats) {
      userStats.categoryStats.push({
        category: progress.category,
        totalQuizzes: 1,
        totalQuestions: progress.totalQuestions,
        correctAnswers: progress.correctAnswers,
        wrongAnswers: progress.wrongAnswers,
        averageScore: progress.percentage,
        bestScore: progress.percentage,
        totalTimeSpent: progress.timeSpent
      });
    } else {
      categoryStats.totalQuizzes += 1;
      categoryStats.totalQuestions += progress.totalQuestions;
      categoryStats.correctAnswers += progress.correctAnswers;
      categoryStats.wrongAnswers += progress.wrongAnswers;
      categoryStats.totalTimeSpent += progress.timeSpent;

      // Update average score
      categoryStats.averageScore =
        (categoryStats.averageScore * (categoryStats.totalQuizzes - 1) +
          progress.percentage) /
        categoryStats.totalQuizzes;

      // Update best score
      if (progress.percentage > categoryStats.bestScore) {
        categoryStats.bestScore = progress.percentage;
      }
    }

    // Update overall accuracy
    userStats.updateAccuracy();

    // Update streak
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const lastActivity = userStats.lastActivityDate
      ? new Date(userStats.lastActivityDate)
      : null;

    if (lastActivity) {
      lastActivity.setHours(0, 0, 0, 0);

      if (lastActivity.getTime() === yesterday.getTime()) {
        userStats.currentStreak += 1;
      } else if (lastActivity < yesterday) {
        userStats.currentStreak = 1;
      }
    } else {
      userStats.currentStreak = 1;
    }

    if (userStats.currentStreak > userStats.longestStreak) {
      userStats.longestStreak = userStats.currentStreak;
    }

    await userStats.save();
  } catch (error) {
    console.error('Error updating user stats:', error);
  }
}
