const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  selectedOption: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0
  }
}, { _id: true, timestamps: true });

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  mode: {
    type: String,
    enum: ['practice', 'quiz', 'browse'],
    required: true
  },
  answers: [answerSchema],
  score: {
    type: Number,
    default: 0
  },
  totalQuestions: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  wrongAnswers: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0
  },
  timeSpent: {
    type: Number, // total time in seconds
    default: 0
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed'],
    default: 'in-progress'
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Calculate stats before saving
progressSchema.pre('save', function(next) {
  if (this.status === 'completed') {
    this.correctAnswers = this.answers.filter(a => a.isCorrect).length;
    this.wrongAnswers = this.answers.filter(a => !a.isCorrect).length;
    this.percentage = (this.correctAnswers / this.totalQuestions) * 100;
    this.completedAt = new Date();
  }
  next();
});

// Add indexes for faster queries
progressSchema.index({ user: 1, category: 1 });
progressSchema.index({ user: 1, status: 1 });
progressSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Progress', progressSchema);
