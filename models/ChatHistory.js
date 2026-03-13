/**
 * models/ChatHistory.js
 * Lưu và đọc lịch sử chat — dùng cho analytics
 */

const { sql, query } = require('../config/db');

const ChatHistory = {

  // Lưu 1 lượt chat
  save: async ({ platform, userId, message, intent, response, isAI }) => {
    await query(
      `INSERT INTO chat_history
         (platform, user_id, message, intent, response, is_ai)
       VALUES
         (@platform, @userId, @message, @intent, @response, @isAI)`,
      {
        platform: { type: sql.VarChar(20),     value: platform },
        userId:   { type: sql.VarChar(100),    value: userId || 'anonymous' },
        message:  { type: sql.NVarChar(sql.MAX), value: message },
        intent:   { type: sql.VarChar(50),     value: intent || 'UNKNOWN' },
        response: { type: sql.NVarChar(sql.MAX), value: response },
        isAI:     { type: sql.Bit,             value: isAI ? 1 : 0 },
      }
    );
  },

  // Thống kê intent phổ biến nhất (dùng cho dashboard)
  getTopIntents: async (limit = 10) => {
    const result = await query(
      `SELECT   TOP (@limit) intent, COUNT(*) AS total
       FROM     chat_history
       GROUP BY intent
       ORDER BY total DESC`,
      { limit: { type: sql.Int, value: limit } }
    );
    return result.recordset;
  },

  // Lấy lịch sử chat của 1 user (context cho AI)
  getByUser: async (userId, limit = 10) => {
    const result = await query(
      `SELECT   TOP (@limit) message, response, created_at
       FROM     chat_history
       WHERE    user_id = @userId
       ORDER BY created_at DESC`,
      {
        userId: { type: sql.VarChar(100), value: userId },
        limit:  { type: sql.Int,          value: limit },
      }
    );
    // Đảo ngược để đúng thứ tự thời gian
    return result.recordset.reverse();
  },

};

module.exports = ChatHistory;
