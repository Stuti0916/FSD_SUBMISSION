const express = require('express');
const { body, validationResult } = require('express-validator');
const Board = require('../models/Board');
const Pin = require('../models/Pin');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/boards
// @desc    Create a new board
// @access  Private
router.post('/', authMiddleware, [
  body('name')
    .notEmpty()
    .withMessage('Board name is required')
    .isLength({ max: 100 })
    .withMessage('Board name must be less than 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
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

    const { name, description, category, isSecret } = req.body;

    const board = new Board({
      name,
      description,
      owner: req.user._id,
      category: category || 'other',
      isSecret: isSecret || false
    });

    await board.save();

    // Add board to user's boards
    await User.findByIdAndUpdate(
      req.user._id,
      { $push: { boards: board._id } }
    );

    await board.populate('owner', 'username firstName lastName profilePicture');

    res.status(201).json({
      message: 'Board created successfully',
      board
    });
  } catch (error) {
    console.error('Board creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/boards
// @desc    Get all boards (public boards and user's own boards)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const { category, search, owner } = req.query;
    
    // Build query
    const query = { isSecret: false };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (owner) {
      query.owner = owner;
    }
    
    if (search) {
      query.$text = { $search: search };
    }

    const boards = await Board.find(query)
      .populate('owner', 'username firstName lastName profilePicture')
      .populate('pins', 'imageUrl title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Board.countDocuments(query);

    res.json({
      boards,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalBoards: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get boards error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/boards/my-boards
// @desc    Get current user's boards
// @access  Private
router.get('/my-boards', authMiddleware, async (req, res) => {
  try {
    const boards = await Board.find({ owner: req.user._id })
      .populate('pins', 'imageUrl title')
      .sort({ createdAt: -1 });

    res.json({ boards });
  } catch (error) {
    console.error('Get user boards error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/boards/:id
// @desc    Get a single board by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const board = await Board.findById(req.params.id)
      .populate('owner', 'username firstName lastName profilePicture bio')
      .populate('pins')
      .populate('pins.author', 'username firstName lastName profilePicture');

    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    res.json({ board });
  } catch (error) {
    console.error('Get board error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/boards/:id
// @desc    Update a board
// @access  Private (only by owner)
router.put('/:id', authMiddleware, [
  body('name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Board name must be less than 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const board = await Board.findById(req.params.id);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this board' });
    }

    const { name, description, category, isSecret } = req.body;
    
    if (name !== undefined) board.name = name;
    if (description !== undefined) board.description = description;
    if (category !== undefined) board.category = category;
    if (isSecret !== undefined) board.isSecret = isSecret;

    await board.save();
    await board.populate('owner', 'username firstName lastName profilePicture');

    res.json({
      message: 'Board updated successfully',
      board
    });
  } catch (error) {
    console.error('Update board error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/boards/:id
// @desc    Delete a board
// @access  Private (only by owner)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this board' });
    }

    // Remove board from user's boards
    await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { boards: board._id } }
    );

    await Board.findByIdAndDelete(req.params.id);

    res.json({ message: 'Board deleted successfully' });
  } catch (error) {
    console.error('Delete board error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/boards/:id/pins/:pinId
// @desc    Add a pin to a board
// @access  Private (only by board owner)
router.post('/:id/pins/:pinId', authMiddleware, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    const pin = await Pin.findById(req.params.pinId);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found' });
    }

    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to add pins to this board' });
    }

    // Check if pin is already in the board
    if (board.pins.includes(pin._id)) {
      return res.status(400).json({ message: 'Pin is already in this board' });
    }

    // Add pin to board
    board.pins.push(pin._id);
    await board.save();

    // Add board to pin's boards
    pin.boards.push(board._id);
    await pin.save();

    res.json({
      message: 'Pin added to board successfully',
      board: await Board.findById(board._id).populate('pins', 'imageUrl title')
    });
  } catch (error) {
    console.error('Add pin to board error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/boards/:id/pins/:pinId
// @desc    Remove a pin from a board
// @access  Private (only by board owner)
router.delete('/:id/pins/:pinId', authMiddleware, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    const pin = await Pin.findById(req.params.pinId);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found' });
    }

    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to remove pins from this board' });
    }

    // Remove pin from board
    board.pins = board.pins.filter(
      boardPin => boardPin.toString() !== pin._id.toString()
    );
    await board.save();

    // Remove board from pin's boards
    pin.boards = pin.boards.filter(
      pinBoard => pinBoard.toString() !== board._id.toString()
    );
    await pin.save();

    res.json({
      message: 'Pin removed from board successfully',
      board: await Board.findById(board._id).populate('pins', 'imageUrl title')
    });
  } catch (error) {
    console.error('Remove pin from board error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/boards/:id/follow
// @desc    Follow/unfollow a board
// @access  Private
router.post('/:id/follow', authMiddleware, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }

    const isFollowing = board.followers.includes(req.user._id);

    if (isFollowing) {
      // Unfollow
      board.followers = board.followers.filter(
        follower => follower.toString() !== req.user._id.toString()
      );
      await board.save();
      
      res.json({ message: 'Board unfollowed', following: false });
    } else {
      // Follow
      board.followers.push(req.user._id);
      await board.save();
      
      res.json({ message: 'Board followed', following: true });
    }
  } catch (error) {
    console.error('Follow board error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
