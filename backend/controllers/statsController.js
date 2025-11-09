const UserStats = require('../models/UserStats');
const Progress = require('../models/Progress');
const User = require('../models/User');

// @desc    Get user statistics
// @route   GET /api/stats
// @access  Private
exports.getUserStats = async (req, res) => {
  try {
    let userStats = await UserStats.findOne({ user: req.user._id })
      .populate('categoryStats.category', 'name color icon');

    if (!userStats) {
      userStats = await UserStats.create({ user: req.user._id });
    }

    res.json({
      success: true,
      data: userStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get leaderboard
// @route   GET /api/stats/leaderboard
// @access  Private
exports.getLeaderboard = async (req, res) => {
  try {
    const { category, limit = 10 } = req.query;

    let query = {};

    if (category) {
      query['categoryStats.category'] = category;
    }

    const leaderboard = await UserStats.find(query)
      .populate('user', 'name email avatar')
      .sort({ overallAccuracy: -1, totalQuizzes: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: leaderboard.length,
      data: leaderboard
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get admin dashboard statistics
// @route   GET /api/stats/admin/dashboard
// @access  Private/Admin
exports.getAdminStats = async (req, res) => {
  try {
    const User = require('../models/User');
    const Category = require('../models/Category');
    const Question = require('../models/Question');

    // Get counts
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalCategories = await Category.countDocuments({ isActive: true });
    const totalQuestions = await Question.countDocuments({ isActive: true });
    const totalQuizzes = await Progress.countDocuments({ status: 'completed' });

    // Get recent activities
    const recentQuizzes = await Progress.find({ status: 'completed' })
      .populate('user', 'name email')
      .populate('category', 'name')
      .sort({ completedAt: -1 })
      .limit(10);

    // Get category-wise question distribution
    const questionsByCategory = await Question.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $project: {
          name: '$category.name',
          count: 1
        }
      }
    ]);

    // Get difficulty distribution
    const questionsByDifficulty = await Question.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$difficulty',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get user engagement (quizzes per day for last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyEngagement = await Progress.aggregate([
      {
        $match: {
          status: 'completed',
          completedAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$completedAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalCategories,
          totalQuestions,
          totalQuizzes
        },
        recentQuizzes,
        questionsByCategory,
        questionsByDifficulty,
        dailyEngagement
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all users (admin)
// @route   GET /api/stats/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await User.countDocuments(query);

    // Get stats for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const stats = await UserStats.findOne({ user: user._id });
        return {
          ...user.toObject(),
          stats: stats || null
        };
      })
    );

    res.json({
      success: true,
      count: usersWithStats.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: usersWithStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
