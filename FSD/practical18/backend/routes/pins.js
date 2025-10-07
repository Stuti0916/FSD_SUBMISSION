const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { body, validationResult } = require('express-validator');
const Pin = require('../models/Pin');
const User = require('../models/User');
const Board = require('../models/Board');
const { authMiddleware, optionalAuth } = require('../middleware/auth');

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
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// @route   POST /api/pins
// @desc    Create a new pin
// @access  Private
router.post('/', authMiddleware, upload.single('image'), [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title must be less than 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('link')
    .optional()
    .isURL()
    .withMessage('Please provide a valid URL'),
  body('category')
    .optional()
    .isIn(['food', 'travel', 'fashion', 'home', 'art', 'photography', 'technology', 'health', 'fitness', 'beauty', 'education', 'business', 'music', 'sports', 'nature', 'animals', 'other'])
    .withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    // Upload image to Cloudinary
    const result = await cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'pinterest-clone/pins',
        transformation: [
          { width: 1000, height: 1000, crop: 'limit' },
          { quality: 'auto' }
        ]
      },
      async (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return res.status(500).json({ message: 'Error uploading image' });
        }

        try {
          const { title, description, link, tags, category, boardId } = req.body;
          
          // Parse tags if provided as string
          const tagArray = tags ? (typeof tags === 'string' ? tags.split(',').map(tag => tag.trim().toLowerCase()) : tags) : [];

          const pin = new Pin({
            title,
            description,
            imageUrl: result.secure_url,
            imagePublicId: result.public_id,
            link,
            tags: tagArray,
            author: req.user._id,
            category: category || 'other'
          });

          await pin.save();

          // Add pin to user's boards if boardId is provided
          if (boardId) {
            const board = await Board.findById(boardId);
            if (board && board.owner.toString() === req.user._id.toString()) {
              board.pins.push(pin._id);
              await board.save();
            }
          }

          // Populate author information
          await pin.populate('author', 'username firstName lastName profilePicture');

          res.status(201).json({
            message: 'Pin created successfully',
            pin
          });
        } catch (error) {
          console.error('Pin creation error:', error);
          res.status(500).json({ message: 'Error creating pin' });
        }
      }
    );

    // Send the buffer to Cloudinary
    result.end(req.file.buffer);
  } catch (error) {
    console.error('Pin creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/pins
// @desc    Get all pins with pagination and filtering
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const { category, search, author } = req.query;
    
    // Build query
    const query = { isPublic: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (author) {
      query.author = author;
    }
    
    if (search) {
      query.$text = { $search: search };
    }

    const pins = await Pin.find(query)
      .populate('author', 'username firstName lastName profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Pin.countDocuments(query);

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
    console.error('Get pins error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/pins/:id
// @desc    Get a single pin by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id)
      .populate('author', 'username firstName lastName profilePicture bio website')
      .populate('comments', 'content author createdAt')
      .populate('comments.author', 'username firstName lastName profilePicture');

    if (!pin) {
      return res.status(404).json({ message: 'Pin not found' });
    }

    // Increment view count
    pin.views += 1;
    await pin.save();

    res.json({ pin });
  } catch (error) {
    console.error('Get pin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/pins/:id
// @desc    Update a pin
// @access  Private (only by author)
router.put('/:id', authMiddleware, [
  body('title')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Title must be less than 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('link')
    .optional()
    .isURL()
    .withMessage('Please provide a valid URL')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const pin = await Pin.findById(req.params.id);
    
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found' });
    }

    if (pin.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this pin' });
    }

    const { title, description, link, tags, category } = req.body;
    
    if (title !== undefined) pin.title = title;
    if (description !== undefined) pin.description = description;
    if (link !== undefined) pin.link = link;
    if (tags !== undefined) {
      pin.tags = typeof tags === 'string' ? tags.split(',').map(tag => tag.trim().toLowerCase()) : tags;
    }
    if (category !== undefined) pin.category = category;

    await pin.save();
    await pin.populate('author', 'username firstName lastName profilePicture');

    res.json({
      message: 'Pin updated successfully',
      pin
    });
  } catch (error) {
    console.error('Update pin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/pins/:id
// @desc    Delete a pin
// @access  Private (only by author)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id);
    
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found' });
    }

    if (pin.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this pin' });
    }

    // Delete image from Cloudinary
    try {
      await cloudinary.uploader.destroy(pin.imagePublicId);
    } catch (error) {
      console.error('Error deleting image from Cloudinary:', error);
    }

    // Remove pin from all boards
    await Board.updateMany(
      { pins: pin._id },
      { $pull: { pins: pin._id } }
    );

    // Remove pin from users' saved pins
    await User.updateMany(
      { savedPins: pin._id },
      { $pull: { savedPins: pin._id } }
    );

    await Pin.findByIdAndDelete(req.params.id);

    res.json({ message: 'Pin deleted successfully' });
  } catch (error) {
    console.error('Delete pin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/pins/:id/like
// @desc    Like/unlike a pin
// @access  Private
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id);
    
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found' });
    }

    const existingLike = pin.likes.find(
      like => like.user.toString() === req.user._id.toString()
    );

    if (existingLike) {
      // Unlike
      pin.likes = pin.likes.filter(
        like => like.user.toString() !== req.user._id.toString()
      );
      await pin.save();
      
      res.json({ message: 'Pin unliked', liked: false });
    } else {
      // Like
      pin.likes.push({ user: req.user._id });
      await pin.save();
      
      res.json({ message: 'Pin liked', liked: true });
    }
  } catch (error) {
    console.error('Like pin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/pins/:id/save
// @desc    Save/unsave a pin
// @access  Private
router.post('/:id/save', authMiddleware, async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id);
    
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found' });
    }

    const user = await User.findById(req.user._id);
    const isSaved = user.savedPins.includes(pin._id);

    if (isSaved) {
      // Unsave
      user.savedPins = user.savedPins.filter(
        savedPin => savedPin.toString() !== pin._id.toString()
      );
      pin.saves = pin.saves.filter(
        save => save.user.toString() !== req.user._id.toString()
      );
      
      await user.save();
      await pin.save();
      
      res.json({ message: 'Pin unsaved', saved: false });
    } else {
      // Save
      user.savedPins.push(pin._id);
      pin.saves.push({ user: req.user._id });
      
      await user.save();
      await pin.save();
      
      res.json({ message: 'Pin saved', saved: true });
    }
  } catch (error) {
    console.error('Save pin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
