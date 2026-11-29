const express = require('express');
const chatController = require('../controllers/chatController');
const auth = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/:room/messages', auth, chatController.getMessages);
router.post('/:room/messages', auth, chatController.sendMessage);

module.exports = router;
