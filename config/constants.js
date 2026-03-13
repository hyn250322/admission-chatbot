/**
 * config/constants.js
 * Hằng số dùng chung toàn project
 * Thay đổi ở đây = thay đổi toàn bộ app
 */

// ─── Intent names ─────────────────────────────────────────────
const INTENT = {
  DIEM_CHUAN:     'DIEM_CHUAN',      // hỏi điểm chuẩn
  HOC_PHI:        'HOC_PHI',         // hỏi học phí
  CHI_TIEU:       'CHI_TIEU',        // hỏi chỉ tiêu
  NGANH_HOC:      'NGANH_HOC',       // hỏi về ngành học
  XET_TUYEN:      'XET_TUYEN',       // hỏi phương thức xét tuyển
  TO_HOP:         'TO_HOP',          // hỏi tổ hợp môn
  HOC_BONG:       'HOC_BONG',        // hỏi học bổng
  LIEN_HE:        'LIEN_HE',         // hỏi thông tin liên hệ
  THONG_TIN_TRUONG: 'THONG_TIN_TRUONG', // hỏi về trường
  NGHE_NGHIEP:    'NGHE_NGHIEP',     // hỏi cơ hội nghề nghiệp
  UNKNOWN:        'UNKNOWN',         // không nhận ra → đẩy lên AI
};

// ─── Platform ─────────────────────────────────────────────────
const PLATFORM = {
  WEB:       'web',
  MESSENGER: 'messenger',
  ZALO:      'zalo',
};

// ─── HTTP Status ──────────────────────────────────────────────
const HTTP = {
  OK:                  200,
  CREATED:             201,
  BAD_REQUEST:         400,
  UNAUTHORIZED:        401,
  FORBIDDEN:           403,
  NOT_FOUND:           404,
  INTERNAL_ERROR:      500,
};

// ─── Giới hạn ─────────────────────────────────────────────────
const LIMITS = {
  CHAT_HISTORY_KEEP: 20,    // giữ tối đa 20 lượt chat trong context AI
  MAX_RESPONSE_LENGTH: 500, // độ dài tối đa câu trả lời (ký tự)
};

module.exports = { INTENT, PLATFORM, HTTP, LIMITS };
