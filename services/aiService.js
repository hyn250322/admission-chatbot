/**
 * services/aiService.js
 * - Cache system prompt khi khởi động server
 * - Tự rebuild nếu DB lỗi → dùng fallback data tĩnh
 */

const axios      = require('axios');
const Major      = require('../models/Major');
require('dotenv').config();

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${
  process.env.GEMINI_MODEL || 'gemini-2.5-flash'
}:generateContent`;

// ─── Cache ────────────────────────────────────────────────────
let cachedPrompt   = null;
let cacheBuiltAt   = null;
const CACHE_TTL_MS = 30 * 60 * 1000; // rebuild mỗi 30 phút

// ─── Dữ liệu tĩnh fallback (khi DB chưa có school_info) ──────
const STATIC_INFO = `
== KÝ TÚC XÁ ==
KTX UTC2 nằm trong khuôn viên trường, diện tích 8ha. Sức chứa 1.400 sinh viên (200+ phòng).
Nhà 7 tầng: 128 phòng, 1.016 chỗ. 6 khu nhà cấp bốn ~400 chỗ.
Tỷ lệ đáp ứng ~25% sinh viên — cao nhất TP.HCM.
Phòng chất lượng cao: 6 SV/phòng, có giường + tủ + bàn học riêng.
Tiện ích: sân bóng đá cỏ nhân tạo, sân bóng rổ, bóng chuyền, phòng gym, căng tin, giặt ủi.
Ưu tiên: tân sinh viên, SV tỉnh xa, diện chính sách.
Tham quan VR 360°: https://vr360.utc2.edu.vn/

== HỌC PHÍ ==
Tính theo tín chỉ (~30-35 TC/năm):
- Khối III (QTKD, Kế toán, Tài chính-NH, Kinh doanh QT): 448.869đ/TC → ~13,5–15,7 triệu/năm
- Khối V (CNTT, Logistics, Kỹ thuật ô tô, Cơ điện tử, Xây dựng, Điện, Điện tử...): 526.174đ/TC → ~15,8–18,4 triệu/năm
- Khối VII (Khai thác vận tải, Du lịch): 479.375đ/TC → ~14,4–16,8 triệu/năm
Cử nhân 4 năm: ~140 TC. Kỹ sư 5 năm: ~180 TC.
Được học vượt để ra trường sớm hoặc học song song 2 ngành.

== HỌC BỔNG ==
1. Học bổng KKHT (theo học kỳ): GPA Khá/Giỏi/Xuất sắc + điểm rèn luyện tương ứng, không có môn dưới 5.0 lần đầu.
2. Học bổng truyền thống Giao thông: GPA Khá+, ưu tiên hoàn cảnh khó khăn.
3. Học bổng doanh nghiệp & cựu SV tài trợ: GPA Khá+, ưu tiên diện chính sách, khó khăn.

== HỒ SƠ NHẬP HỌC ==
Cần: Giấy CN tốt nghiệp THPT, học bạ THPT, giấy khai sinh, CMND/CCCD, ảnh 3x4 (6 ảnh), giấy khám sức khỏe, hộ khẩu/KT3, giấy tờ ưu tiên (nếu có).
Xác nhận nhập học trực tuyến trước 17h00 ngày 30/08/2026.
Website: https://nhaphoctms.utc2.edu.vn/

== CƠ SỞ VẬT CHẤT ==
Khuôn viên 16ha tại TP. Thủ Đức. Giảng đường hiện đại, thư viện, phòng máy tính, xưởng thực hành kỹ thuật, phòng thí nghiệm.
Tham quan VR 360°: https://vr360.utc2.edu.vn/

== PHƯƠNG THỨC XÉT TUYỂN 2026 ==
PT1: Điểm thi THPT (môn Toán nhân 2). Xét thẳng HS giỏi quốc gia/quốc tế.
PT2: Học bạ kết hợp điểm thi (điểm Toán ≥ 5.0, không môn nào dưới 5.5).
PT3: Đánh giá năng lực ĐHQG-HCM 2026.
Tổng chỉ tiêu: 2.000 sinh viên.
Hạn xác nhận nhập học: 17h00 ngày 30/08/2026.

== ƯU TIÊN XÉT TUYỂN ==
- HS giỏi cấp Tỉnh/TP (còn hiệu lực đến 30/6/2026)
- IELTS từ 5.0 trở lên (cấp sau 30/6/2024)

== CHƯƠNG TRÌNH ĐẶC BIỆT ==
CLC Việt-Anh: Logistics, Cầu-đường bộ, Kỹ thuật ô tô.
Vi mạch bán dẫn: Kỹ thuật máy tính (7480106), Điện tử-viễn thông (7520207-BD).
Đường sắt tốc độ cao: Xây dựng CTGT (7580205-DS), Tự động hóa (7520216-DS).
Các hình thức khác: Liên thông, Văn bằng 2, Vừa làm vừa học, Đào tạo từ xa.
Sau đại học: 12 ngành thạc sĩ.

== LIÊN HỆ ==
Phòng 109 – E10, 451 Lê Văn Việt, Phường Tăng Nhơn Phú, TP. Thủ Đức, TP.HCM
Hotline: 028.38962819 | Email: tuyensinh@utc2.edu.vn
Website: utc2.edu.vn | Tuyển sinh: tuyensinh.utc2.edu.vn | Fanpage: facebook.com/utc2hcmc
`;

// ─── Build system prompt ──────────────────────────────────────
async function buildSystemPrompt() {
  // Lấy dữ liệu ngành từ DB
  let majorsText = '';
  try {
    const majors = await Major.getAll();
    majorsText = majors.map(m =>
      `[${m.code}] ${m.name}: ` +
      `Chỉ tiêu ${m.quota ?? '?'} | Học phí ${m.tuition} | ` +
      `Điểm THPT ${m.score_thpt ?? '-'} | Học bạ ${m.score_hocba ?? '-'} | ĐGNL ${m.score_dgnl ?? '-'} | ` +
      `Tổ hợp: ${m.combinations} | Nghề nghiệp: ${m.careers}` +
      (m.note ? ` | Ghi chú: ${m.note}` : '')
    ).join('\n');
    console.log(`[AI] Đã load ${majors.length} ngành từ DB`);
  } catch (e) {
    console.warn('[AI] Không load được majors:', e.message);
  }

  // Thử load school_info từ DB, fallback về STATIC_INFO
  let infoText = STATIC_INFO; // Mặc định dùng static
  try {
    const { query, sql } = require('../config/db');
    // Kiểm tra bảng có tồn tại không
    const check = await query(`
      SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_NAME = 'school_info'
    `);
    if (check.recordset[0].cnt > 0) {
      const infos = await query(`SELECT category, title, content FROM school_info ORDER BY category`);
      if (infos.recordset.length > 0) {
        infoText = infos.recordset.map(i => `== ${i.title.toUpperCase()} ==\n${i.content}`).join('\n\n---\n\n');
        console.log(`[AI] Đã load ${infos.recordset.length} mục school_info từ DB`);
      }
    } else {
      console.log('[AI] Bảng school_info chưa có → dùng dữ liệu tĩnh');
    }
  } catch (e) {
    console.warn('[AI] Không load được school_info, dùng static:', e.message);
  }

  return `Bạn là trợ lý tư vấn tuyển sinh của Phân hiệu Trường ĐH Giao thông Vận tải tại TP.HCM (UTC2).

NGUYÊN TẮC TRẢ LỜI:
- Tiếng Việt, thân thiện, ngắn gọn, đúng trọng tâm
- Dùng **bold** cho thông tin quan trọng
- Tư vấn chọn ngành: phân tích dựa trên điểm mạnh/sở thích người hỏi, không liệt kê hết tất cả
- Nếu không có thông tin → hướng dẫn liên hệ 028.38962819

== DỮ LIỆU NGÀNH HỌC ==
${majorsText}

${infoText}`;
}

// ─── Lấy prompt (có cache) ────────────────────────────────────
async function getSystemPrompt() {
  const now = Date.now();
  if (cachedPrompt && cacheBuiltAt && (now - cacheBuiltAt) < CACHE_TTL_MS) {
    return cachedPrompt;
  }
  console.log('[AI] Đang build system prompt...');
  cachedPrompt  = await buildSystemPrompt();
  cacheBuiltAt  = now;
  console.log(`[AI] System prompt built (${cachedPrompt.length} chars)`);
  return cachedPrompt;
}

// Gọi hàm này khi app khởi động để warm up cache
async function warmUpCache() {
  try {
    await getSystemPrompt();
  } catch (e) {
    console.warn('[AI] Warm up cache thất bại:', e.message);
  }
}

// ─── Gọi Gemini ───────────────────────────────────────────────
async function askAI(message, history = [], retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const systemPrompt = await getSystemPrompt();
      const contents = [
        ...history.slice(-10),
        { role: 'user', parts: [{ text: message }] },
      ];
      const response = await axios.post(
        `${GEMINI_URL}?key=${process.env.GEMINI_API_KEY}`,
        {
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
        },
        { timeout: 15000 }
      );
      return response.data.candidates?.[0]?.content?.parts?.[0]?.text
        || 'Xin lỗi, tôi chưa có thông tin về vấn đề này. Vui lòng liên hệ **028.38962819**!';
    } catch (err) {
      const status = err.response?.status;
      if (status === 429 && attempt < retries) {
        const delay = attempt * 3000; // 3s, 6s
        console.warn(`[AI] Rate limit 429 — thử lại sau ${delay/1000}s (lần ${attempt}/${retries})`);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }
      console.error('❌ aiService error:', err.message);
      return 'Hệ thống AI đang bận, vui lòng thử lại sau ít giây hoặc liên hệ **028.38962819**!';
    }
  }
}

module.exports = { askAI, warmUpCache };
// Patch: thêm retry logic ở cuối file (ghi đè hàm askAI)