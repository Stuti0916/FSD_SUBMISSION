const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Pin = require('../models/Pin');
const Board = require('../models/Board');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// @route   GET /api/users/:id
// @desc    Get user profile by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('boards', 'name description pins')
      .populate('boards.pins', 'imageUrl title');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's pins
    const pins = await Pin.find({ author: user._id, isPublic: true })
      .populate('author', 'username firstName lastName profilePicture')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      user,
      pins
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/:id/pins
// @desc    Get user's pins
// @access  Public
router.get('/:id/pins', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const pins = await Pin.find({ 
      author: req.params.id, 
      isPublic: true 
    })
      .populate('author', 'username firstName lastName profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Pin.countDocuments({ 
      author: req.params.id, 
      isPublic: true 
    });

    res.json({
      pins,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPins: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get user pins error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/:id/boards
// @desc    Get user's boards
// @access  Public
router.get('/:id/boards', async (req, res) => {
  try {
    const boards = await Board.find({ 
      owner: req.params.id, 
      isSecret: false 
    })
      .populate('pins', 'imageUrl title')
      .sort({ createdAt: -1 });

    res.json({ boards });
  } catch (error) {
    console.error('Get user boards error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/:id/follow
// @desc    Follow/unfollow a user
// @access  Private
router.post('/:id/follow', authMiddleware, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const isFollowing = req.user.following.includes(targetUser._id);

    if (isFollowing) {
      // Unfollow
      req.user.following = req.user.following.filter(
        userId => userId.toString() !== targetUser._id.toString()
      );
      targetUser.followers = targetUser.followers.filter(
        userId => userId.toString() !== req.user._id.toString()
      );
      
      await req.user.save();
      await targetUser.save();
      
      res.json({ message: 'User unfollowed', following: false });
    } else {
      // Follow
      req.user.following.push(targetUser._id);
      targetUser.followers.push(req.user._id);
      
      await req.user.save();
      await targetUser.save();
      
      res.json({ message: 'User followed', following: true });
    }
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/profile-picture
// @desc    Update user profile picture
// @access  Private
router.post('/profile-picture', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    // Upload image to Cloudinary
    const result = await cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'pinterest-clone/profile-pictures',
        transformation: [
          { width: 400, height: 400, crop: 'fill', gravity: 'face' },
          { quality: 'auto' }
        ]
      },
      async (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return res.status(500).json({ message: 'Error uploading image' });
        }

        try {
          // Delete old profile picture if exists
          if (req.user.profilePicture) {
            try {
              await cloudinary.uploader.destroy(req.user.profilePicture);
            } catch (error) {
              console.error('Error deleting old profile picture:', error);
            }
          }

          // Update user profile picture
          const user = await User.findByIdAndUpdate(
            req.user._id,
            { profilePicture: result.secure_url },
            { new: true }
          ).select('-password');

          res.json({
            message: 'Profile picture updated successfully',
            user: {
              id: user._id,
              username: user.username,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              profilePicture: user.profilePicture,
              bio: user.bio,
              website: user.website,
              isVerified: user.isVerified,
              createdAt: user.createdAt
            }
          });
        } catch (error) {
          console.error('Profile picture update error:', error);
          res.status(500).json({ message: 'Error updating profile picture' });
        }
      }
    );

    // Send the buffer to Cloudinary
    result.end(req.file.buffer);
  } catch (error) {
    console.error('Profile picture upload error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/search
// @desc    Search users
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const skip = (page - 1) * limit;
    
    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } }
      ]
    })
      .select('-password')
      .sort({ username: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } }
      ]
    });

    res.json({
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
