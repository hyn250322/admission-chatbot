/**
 * models/FAQ.js
 * Query bảng faq — câu hỏi thường gặp
 */

const { sql, query } = require('../config/db');

const FAQ = {

  // Tìm câu trả lời theo từ khóa
  search: async (keyword) => {
    const result = await query(
      `SELECT TOP 1 question, answer
       FROM   faq
       WHERE  keywords LIKE @keyword OR question LIKE @keyword
       ORDER  BY id`,
      { keyword: { type: sql.NVarChar(200), value: `%${keyword}%` } }
    );
    return result.recordset[0] || null;
  },

  // Lấy theo category
  getByCategory: async (category) => {
    const result = await query(
      `SELECT question, answer FROM faq WHERE category = @category`,
      { category: { type: sql.NVarChar(50), value: category } }
    );
    return result.recordset;
  },

};

module.exports = FAQ;
