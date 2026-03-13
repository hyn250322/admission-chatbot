/**
 * services/dbService.js
 * Tầng 2A: Truy vấn DB dựa trên intent đã nhận dạng
 * Trả về object data thô — chưa format
 */

const { INTENT } = require('../config/constants');
const Major       = require('../models/Major');
const FAQ         = require('../models/FAQ');

/**
 * Xử lý câu hỏi bằng DB
 * @returns {{ found: boolean, data: any, intent: string }}
 */
async function handleFromDB(intent, majorCode, message) {
  try {
    switch (intent) {

      case INTENT.DIEM_CHUAN: {
        if (majorCode) {
          const major = await Major.getByCode(majorCode);
          if (major) return { found: true, data: major, intent };
        }
        // Không rõ ngành → trả tất cả điểm chuẩn
        const scores = await Major.getAllScores();
        return { found: true, data: scores, intent };
      }

      case INTENT.HOC_PHI: {
        if (majorCode) {
          const major = await Major.getByCode(majorCode);
          if (major) return { found: true, data: major, intent };
        }
        const all = await Major.getAll();
        return { found: true, data: all, intent };
      }

      case INTENT.CHI_TIEU: {
        if (majorCode) {
          const major = await Major.getByCode(majorCode);
          if (major) return { found: true, data: major, intent };
        }
        const all = await Major.getAll();
        return { found: true, data: all, intent };
      }

      case INTENT.NGANH_HOC: {
        if (majorCode) {
          const major = await Major.getByCode(majorCode);
          if (major) return { found: true, data: major, intent };
        }
        const all = await Major.getAll();
        return { found: true, data: all, intent };
      }

      case INTENT.TO_HOP: {
        if (majorCode) {
          const major = await Major.getByCode(majorCode);
          if (major) return { found: true, data: major, intent };
        }
        const all = await Major.getAll();
        return { found: true, data: all, intent };
      }

      case INTENT.NGHE_NGHIEP: {
        if (majorCode) {
          const major = await Major.getByCode(majorCode);
          if (major) return { found: true, data: major, intent };
        }
        break;
      }

      case INTENT.XET_TUYEN:
      case INTENT.HOC_BONG:
      case INTENT.LIEN_HE:
      case INTENT.THONG_TIN_TRUONG: {
        // Tra cứu trong bảng FAQ
        const faq = await FAQ.search(message);
        if (faq) return { found: true, data: faq, intent };
        break;
      }

      default:
        break;
    }

    return { found: false, data: null, intent };

  } catch (err) {
    console.error('❌ dbService error:', err.message);
    return { found: false, data: null, intent };
  }
}

module.exports = { handleFromDB };
