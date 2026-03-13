/**
 * models/Major.js
 * Tất cả query liên quan đến bảng majors
 */

const { sql, query } = require('../config/db');

const Major = {

  // Lấy tất cả ngành
  getAll: async () => {
    const result = await query(`
      SELECT id, code, name, tuition, quota,
             score_thpt, score_hocba, score_dgnl,
             combinations, careers, methods, note
      FROM   majors
      WHERE  year = 2025
      ORDER  BY name
    `);
    return result.recordset;
  },

  // Tìm ngành theo mã (VD: 7480201)
  getByCode: async (code) => {
    const result = await query(
      `SELECT * FROM majors WHERE code = @code`,
      { code: { type: sql.VarChar(20), value: code } }
    );
    return result.recordset[0] || null;
  },

  // Tìm ngành theo từ khóa tên
  searchByName: async (keyword) => {
    const result = await query(
      `SELECT * FROM majors
       WHERE  name LIKE @keyword OR careers LIKE @keyword
       ORDER  BY name`,
      { keyword: { type: sql.NVarChar(200), value: `%${keyword}%` } }
    );
    return result.recordset;
  },

  // Lấy điểm chuẩn tất cả ngành
  getAllScores: async () => {
    const result = await query(`
      SELECT code, name, score_thpt, score_hocba, score_dgnl
      FROM   majors
      WHERE  year = 2025
      ORDER  BY score_thpt DESC
    `);
    return result.recordset;
  },

};

module.exports = Major;
