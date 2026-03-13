/**
 * services/intentService.js
 * Chỉ nhận dạng câu hỏi TRA CỨU RÕ RÀNG → DB
 * Còn lại đẩy lên AI để tư vấn thông minh
 */

const { INTENT } = require('../config/constants');

/**
 * Các pattern tra cứu CỤ THỂ
 * Phải có đủ: intent + đối tượng rõ ràng
 * Câu hỏi mơ hồ / tư vấn → UNKNOWN → AI xử lý
 */
const LOOKUP_PATTERNS = [

  // ── ĐIỂM CHUẨN cụ thể ──────────────────────────────────
  { intent: INTENT.DIEM_CHUAN, majorCode: '7480201',
    pattern: /điểm.*(cntt|công nghệ thông tin|lập trình|phần mềm)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7510605',
    pattern: /điểm.*(logistics|chuỗi cung ứng)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7520130',
    pattern: /điểm.*(kỹ thuật ô tô|ô tô)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7340101',
    pattern: /điểm.*(quản trị kinh doanh|qtkd)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7340120',
    pattern: /điểm.*(kinh doanh quốc tế|kdqt)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7340201',
    pattern: /điểm.*(tài chính|ngân hàng)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7340301',
    pattern: /điểm.*(kế toán)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7480106',
    pattern: /điểm.*(máy tính|vi mạch|bán dẫn|chip)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7520114',
    pattern: /điểm.*(cơ điện tử|mechatronics)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7520116',
    pattern: /điểm.*(cơ khí động lực|cơ khí)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7520201',
    pattern: /điểm.*(kỹ thuật điện)\b/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7520207',
    pattern: /điểm.*(điện tử|viễn thông)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7520216',
    pattern: /điểm.*(tự động hóa|điều khiển)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7580101',
    pattern: /điểm.*(kiến trúc)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7580201',
    pattern: /điểm.*(xây dựng)\b/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7580205',
    pattern: /điểm.*(cầu đường|công trình giao thông)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7580205-DS',
    pattern: /điểm.*(đường sắt|tốc độ cao|metro)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7580301',
    pattern: /điểm.*(kinh tế xây dựng)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7580302',
    pattern: /điểm.*(quản lý xây dựng|quản lý dự án)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7810103',
    pattern: /điểm.*(du lịch|lữ hành)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7840101',
    pattern: /điểm.*(khai thác vận tải|vận tải thương mại)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7840104',
    pattern: /điểm.*(kinh tế vận tải)/i },
  { intent: INTENT.DIEM_CHUAN, majorCode: '7220201',
    pattern: /điểm.*(ngôn ngữ anh|tiếng anh)/i },
  // Hỏi điểm chuẩn chung (không rõ ngành)
  { intent: INTENT.DIEM_CHUAN, majorCode: null,
    pattern: /điểm chuẩn (năm|2024|2025|các ngành|toàn trường|tất cả)/i },

  // ── CHỈ TIÊU cụ thể ────────────────────────────────────
  { intent: INTENT.CHI_TIEU, majorCode: null,
    pattern: /chỉ tiêu (năm|2025|2026|các ngành|tất cả|tổng)/i },
  { intent: INTENT.CHI_TIEU, majorCode: '7480201',
    pattern: /chỉ tiêu.*(cntt|công nghệ thông tin)/i },
  { intent: INTENT.CHI_TIEU, majorCode: '7510605',
    pattern: /chỉ tiêu.*(logistics)/i },

  // ── HỌC PHÍ cụ thể ─────────────────────────────────────
  { intent: INTENT.HOC_PHI, majorCode: null,
    pattern: /học phí (là|bao nhiêu|như thế nào|các ngành|tất cả)/i },
  { intent: INTENT.HOC_PHI, majorCode: '7480201',
    pattern: /học phí.*(cntt|công nghệ thông tin)/i },
  { intent: INTENT.HOC_PHI, majorCode: '7510605',
    pattern: /học phí.*(logistics)/i },

  // ── TỔ HỢP cụ thể ──────────────────────────────────────
  { intent: INTENT.TO_HOP, majorCode: '7480201',
    pattern: /tổ hợp.*(cntt|công nghệ thông tin)/i },
  { intent: INTENT.TO_HOP, majorCode: '7510605',
    pattern: /tổ hợp.*(logistics)/i },
  { intent: INTENT.TO_HOP, majorCode: '7520130',
    pattern: /tổ hợp.*(ô tô)/i },
  { intent: INTENT.TO_HOP, majorCode: null,
    pattern: /tổ hợp (xét tuyển|môn|khối|các ngành)/i },

  // ── LIÊN HỆ ────────────────────────────────────────────
  { intent: INTENT.LIEN_HE, majorCode: null,
    pattern: /(hotline|số điện thoại|email tuyển sinh|địa chỉ trường|liên hệ tuyển sinh)/i },

  // ── THÔNG TIN TRƯỜNG ───────────────────────────────────
  { intent: INTENT.THONG_TIN_TRUONG, majorCode: null,
    pattern: /(utc2 là|trường giao thông vận tải|giới thiệu về trường|trường ở đâu|địa chỉ trường)/i },
];

/**
 * Phân tích câu hỏi
 * Trả về: { intent, majorCode }
 * Nếu không khớp pattern nào → UNKNOWN → AI xử lý
 */
function detectIntent(message) {
  const text = message.toLowerCase().trim();

  for (const { intent, majorCode, pattern } of LOOKUP_PATTERNS) {
    if (pattern.test(text)) {
      return { intent, majorCode };
    }
  }

  // Không khớp pattern tra cứu rõ ràng → đẩy lên AI
  return { intent: INTENT.UNKNOWN, majorCode: null };
}

module.exports = { detectIntent };