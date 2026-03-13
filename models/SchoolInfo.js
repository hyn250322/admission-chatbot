/**
 * models/SchoolInfo.js
 * Query bảng school_info
 */
const { sql, query } = require('../config/db');

const SchoolInfo = {

  // Lấy theo category
  getByCategory: async (category) => {
    const result = await query(
      `SELECT title, content FROM school_info WHERE category = @category`,
      { category: { type: sql.VarChar(50), value: category } }
    );
    return result.recordset[0] || null;
  },

  // Lấy tất cả — dùng để nhét vào AI context
  getAll: async () => {
    const result = await query(
      `SELECT category, title, content FROM school_info ORDER BY category`
    );
    return result.recordset;
  },

};

module.exports = SchoolInfo;