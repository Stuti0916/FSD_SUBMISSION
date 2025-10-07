const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  coverImage: {
    type: String,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pins: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pin'
  }],
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['viewer', 'editor'],
      default: 'viewer'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isSecret: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    enum: [
      'food', 'travel', 'fashion', 'home', 'art', 'photography',
      'technology', 'health', 'fitness', 'beauty', 'education',
      'business', 'music', 'sports', 'nature', 'animals', 'other'
    ],
    default: 'other'
  },
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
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
boardSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better performance
boardSchema.index({ owner: 1, createdAt: -1 });
boardSchema.index({ name: 'text', description: 'text' });
boardSchema.index({ category: 1 });

// Virtual for pin count
boardSchema.virtual('pinCount').get(function() {
  return this.pins.length;
});

// Virtual for follower count
boardSchema.virtual('followerCount').get(function() {
  return this.followers.length;
});

// Ensure virtual fields are serialized
boardSchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('Board', boardSchema);
