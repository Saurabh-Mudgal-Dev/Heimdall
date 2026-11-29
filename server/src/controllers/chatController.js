const ChatMessage = require('../models/ChatMessage');
const ApiError = require('../utils/ApiError');
const { emitToRoom } = require('../config/socket');

const getMessages = async (req, res, next) => {
  try {
    const { room } = req.params;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);

    const [messages, total] = await Promise.all([
      ChatMessage.find({ room })
        .populate('sender', 'name role badgeNumber')
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      ChatMessage.countDocuments({ room }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Messages retrieved',
      data: messages,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { room } = req.params;
    const { message, type } = req.body;

    if (!room) throw new ApiError(400, 'Room is required');
    if (!message || !String(message).trim()) {
      throw new ApiError(400, 'Message cannot be empty');
    }

    const chatMsg = await ChatMessage.create({
      room,
      sender: req.user._id,
      message,
      type: type || 'text',
    });

    const populated = await ChatMessage.findById(chatMsg._id).populate(
      'sender',
      'name role badgeNumber'
    );

    emitToRoom(room, 'new_message', populated);

    res.status(201).json({
      success: true,
      message: 'Message sent',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMessages, sendMessage };
