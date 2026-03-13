/**
 * public/assets/js/data.js
 * Cấu hình UI và câu hỏi gợi ý
 * KHÔNG còn chứa API key — key đã nằm trong .env ở backend
 */

const UI_CONFIG = {
  schoolName:  "Phân hiệu Trường ĐH Giao thông Vận tải tại TP.HCM",
  shortName:   "UTC2",
  apiEndpoint: "/api/chat",  // Gọi backend, không gọi Gemini trực tiếp
  hotline:     "028.38962819",
  email:       "tuyensinh@utc2.edu.vn",
  website:     "https://utc2.edu.vn",
  facebook:    "https://www.facebook.com/utc2hcmc",
};

const SUGGEST_QUESTIONS = [
  { icon: "📚", text: "Trường có những ngành học nào?" },
  { icon: "🎯", text: "Điểm chuẩn năm 2025 là bao nhiêu?" },
  { icon: "📋", text: "Phương thức xét tuyển năm 2026?" },
  { icon: "🚂", text: "Ngành Đường sắt tốc độ cao học gì?" },
  { icon: "💻", text: "Điểm chuẩn ngành Công nghệ thông tin?" },
  { icon: "📦", text: "Ngành Logistics có triển vọng không?" },
];

const SCHOOL_STATS = [
  { num: "35+",    title: "Năm hình thành", desc: "Thành lập 27/04/1990" },
  { num: "6.000+", title: "Sinh viên",      desc: "Đang theo học các hệ" },
  { num: "29",     title: "Ngành đào tạo",  desc: "Đại học chính quy" },
];
