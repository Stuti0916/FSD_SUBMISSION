const mongoose = require('mongoose');

const pinSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  imageUrl: {
    type: String,
    required: true
  },
  imagePublicId: {
    type: String,
    required: true
  },
  link: {
    type: String,
    default: ''
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  boards: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board'
  }],
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  saves: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  category: {
    type: String,
    enum: [
      'food', 'travel', 'fashion', 'home', 'art', 'photography',
      'technology', 'health', 'fitness', 'beauty', 'education',
      'business', 'music', 'sports', 'nature', 'animals', 'other'
    ],
    default: 'other'
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
pinSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better search performance
pinSchema.index({ title: 'text', description: 'text', tags: 'text' });
pinSchema.index({ author: 1, createdAt: -1 });
pinSchema.index({ category: 1 });
pinSchema.index({ createdAt: -1 });

// Virtual for like count
pinSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Virtual for save count
pinSchema.virtual('saveCount').get(function() {
  return this.saves.length;
});

// Virtual for comment count
pinSchema.virtual('commentCount').get(function() {
  return this.comments.length;
});

// Ensure virtual fields are serialized
pinSchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('Pin', pinSchema);
