const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Please provide option text'],
    trim: true
  },
  isCorrect: {
    type: Boolean,
    default: false
  }
}, { _id: true });

const questionSchema = new mongoose.Schema({
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Please provide a category']
  },
  question: {
    type: String,
    required: [true, 'Please provide a question'],
    trim: true
  },
  options: {
    type: [optionSchema],
    validate: {
      validator: function(options) {
        return options.length >= 2 && options.length <= 6;
      },
      message: 'Question must have between 2 and 6 options'
    }
  },
  explanation: {
    type: String,
    default: null
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  points: {
    type: Number,
    default: 10,
    min: [1, 'Points must be at least 1']
  },
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Validate that exactly one option is correct
questionSchema.pre('save', function(next) {
  const correctAnswers = this.options.filter(opt => opt.isCorrect);
  if (correctAnswers.length !== 1) {
    next(new Error('Question must have exactly one correct answer'));
  }
  next();
});

// Add indexes for faster queries
questionSchema.index({ category: 1, isActive: 1 });
questionSchema.index({ difficulty: 1, isActive: 1 });
questionSchema.index({ tags: 1 });

module.exports = mongoose.model('Question', questionSchema);
