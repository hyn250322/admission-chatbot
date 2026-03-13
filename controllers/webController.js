/**
 * controllers/webController.js
 * Xử lý tin nhắn từ Web Chat
 * Flow: message → intentService → dbService → (nếu cần) aiService → lưu history → trả về
 */

const { detectIntent, extractMajorName } = require('../services/intentService');
const { handleByDB }                     = require('../services/dbService');
const { askAI }                          = require('../services/aiService');
const ChatHistory                        = require('../models/ChatHistory');

/**
 * POST /api/chat
 * Body: { message, userId?, history? }
 */
async function chat(req, res) {
  const { message, userId = 'anonymous', history = [] } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Tin nhắn không được để trống' });
  }

  let answer = null;
  let intent = 'unknown';
  let isAI   = false;

  try {
    // ── Tầng 1: Phân loại intent ──────────────────────────
    const detected = detectIntent(message);

    if (detected) {
      intent = detected.intent;
      const majorKeyword = extractMajorName(message);

      // ── Tầng 2A: Truy vấn DB ──────────────────────────
      const dbResult = await handleByDB(intent, majorKeyword);

      if (dbResult.found) {
        answer = dbResult.answer;
      }
    }

    // ── Tầng 2B: Gọi AI nếu DB không có câu trả lời ──
    if (!answer) {
      intent = intent === 'unknown' ? 'ai_fallback' : `${intent}_ai`;
      answer = await askAI(message, history);
      isAI   = true;
    }

    // ── Lưu lịch sử chat ─────────────────────────────────
    await ChatHistory.save({
      platform: 'web',
      userId,
      message,
      intent,
      response: answer,
      isAI,
    });

    return res.json({ answer, intent, isAI });

  } catch (err) {
    console.error('❌ webController lỗi:', err.message);
    return res.status(500).json({ error: 'Lỗi server, vui lòng thử lại!' });
  }
}

/**
 * GET /api/majors
 * Trả về danh sách ngành cho frontend
 */
async function getMajors(req, res) {
  const Major = require('../models/Major');
  try {
    const majors = await Major.getAll();
    return res.json({ data: majors });
  } catch (err) {
    return res.status(500).json({ error: 'Lỗi lấy danh sách ngành' });
  }
}

module.exports = { chat, getMajors };
