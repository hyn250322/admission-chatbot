/**
 * routes/api.js
 * REST API cho Web Chat
 * POST /api/chat  → nhận câu hỏi, trả câu trả lời
 */

const express    = require('express');
const router     = express.Router();
const { handleMessage } = require('../controllers/chatbotController');
const { PLATFORM, HTTP } = require('../config/constants');

// POST /api/chat
router.post('/chat', async (req, res) => {
  const { message, userId } = req.body;

  if (!message || !message.trim()) {
    return res.status(HTTP.BAD_REQUEST).json({
      success: false,
      error: 'Tin nhắn không được để trống',
    });
  }

  try {
    const reply = await handleMessage(
      message.trim(),
      PLATFORM.WEB,
      userId || 'web_anonymous'
    );
    res.json({ success: true, reply });
  } catch (err) {
    console.error('❌ /api/chat error:', err.message);
    res.status(HTTP.INTERNAL_ERROR).json({
      success: false,
      error: 'Lỗi server, vui lòng thử lại sau.',
    });
  }
});

module.exports = router;
