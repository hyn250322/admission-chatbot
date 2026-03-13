/**
 * controllers/chatbotController.js
 * Điều phối luồng xử lý — có hỗ trợ lịch sử hội thoại cho AI
 */

const { detectIntent }    = require('../services/intentService');
const { handleFromDB }    = require('../services/dbService');
const { askAI }           = require('../services/aiService');
const { formatDBResponse,
        wrapForPlatform } = require('../services/responseService');
const ChatHistory         = require('../models/ChatHistory');
const { PLATFORM, INTENT, LIMITS } = require('../config/constants');

/**
 * Xử lý 1 tin nhắn
 * @param {string} message
 * @param {string} platform  - 'web' | 'messenger' | 'zalo'
 * @param {string} userId
 * @returns {Promise<string>}
 */
async function handleMessage(message, platform = PLATFORM.WEB, userId = 'anonymous') {
  let responseText   = '';
  let isAI           = false;
  let detectedIntent = INTENT.UNKNOWN;

  try {
    // ── Bước 1: Nhận dạng intent ──────────────────────────
    const { intent, majorCode } = detectIntent(message);
    detectedIntent = intent;

    console.log(`[${platform}] "${message}" → intent: ${intent} | major: ${majorCode || '-'}`);

    // ── Bước 2A: Tra cứu DB (nếu intent rõ ràng) ─────────
    if (intent !== INTENT.UNKNOWN) {
      const dbResult = await handleFromDB(intent, majorCode, message);
      if (dbResult.found) {
        const formatted = formatDBResponse(intent, dbResult.data);
        if (formatted) {
          responseText = wrapForPlatform(formatted, platform);
          isAI = false;
        }
      }
    }

    // ── Bước 2B: AI xử lý (câu hỏi tư vấn / không rõ) ───
    if (!responseText) {
      // Lấy lịch sử gần đây của user làm context cho AI
      const recentHistory = await getRecentHistoryForAI(userId);

      console.log(`[AI] Chuyển lên Gemini — có ${recentHistory.length} lượt context`);
      const aiReply = await askAI(message, recentHistory);
      responseText = wrapForPlatform(aiReply, platform);
      isAI = true;
    }

  } catch (err) {
    console.error('❌ handleMessage error:', err.message);
    responseText = 'Xin lỗi, hệ thống đang gặp sự cố. Vui lòng liên hệ **028.38962819** để được hỗ trợ!';
  }

  // ── Bước 3: Lưu lịch sử ──────────────────────────────
  try {
    await ChatHistory.save({
      platform,
      userId,
      message,
      intent: detectedIntent,
      response: responseText,
      isAI,
    });
  } catch (err) {
    console.error('⚠️ Không lưu được chat_history:', err.message);
  }

  return responseText;
}

/**
 * Lấy lịch sử chat gần đây → chuyển sang định dạng Gemini
 * [{ role: 'user', parts: [{ text }] }, { role: 'model', parts: [{ text }] }, ...]
 */
async function getRecentHistoryForAI(userId) {
  try {
    const rows = await ChatHistory.getByUser(userId, LIMITS.CHAT_HISTORY_KEEP);
    const history = [];
    for (const row of rows) {
      history.push({ role: 'user',  parts: [{ text: row.message }] });
      history.push({ role: 'model', parts: [{ text: row.response }] });
    }
    return history;
  } catch {
    return []; // Nếu lỗi thì không có context, vẫn chạy được
  }
}

module.exports = { handleMessage };