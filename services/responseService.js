/**
 * services/responseService.js
 * Format câu trả lời theo từng intent và platform
 * Nhận data thô từ DB → trả về chuỗi text đẹp
 */

const { INTENT, PLATFORM } = require('../config/constants');

/**
 * Format câu trả lời từ DB
 */
function formatDBResponse(intent, data) {
  if (!data) return null;

  switch (intent) {

    case INTENT.DIEM_CHUAN: {
      // Nhiều ngành
      if (Array.isArray(data)) {
        const top5 = data.slice(0, 5);
        const lines = top5.map(m =>
          `• **${m.name}**: THPT ${m.score_thpt ?? '-'} | Học bạ ${m.score_hocba ?? '-'} | ĐGNL ${m.score_dgnl ?? '-'}`
        ).join('\n');
        return `📊 **Điểm chuẩn 2025** (top 5 cao nhất):\n${lines}\n\nBạn muốn xem điểm chuẩn ngành cụ thể nào?`;
      }
      // 1 ngành
      return `🎯 **Điểm chuẩn 2025 — ${data.name}**:\n` +
             `• Theo điểm thi THPT: **${data.score_thpt ?? 'Chưa có'}**\n` +
             `• Theo học bạ: **${data.score_hocba ?? 'Chưa có'}**\n` +
             `• Theo ĐGNL ĐHQG-HCM: **${data.score_dgnl ?? 'Chưa có'}**`;
    }

    case INTENT.HOC_PHI: {
      if (Array.isArray(data)) {
        return `💰 **Học phí** hiện tại: ${data[0]?.tuition || 'Vui lòng liên hệ nhà trường để biết học phí cụ thể theo từng ngành.'}\n📞 Hotline: **028.38962819**`;
      }
      return `💰 **Học phí ngành ${data.name}**: ${data.tuition || 'Liên hệ nhà trường để biết chi tiết'}\n📞 Hotline: **028.38962819**`;
    }

    case INTENT.CHI_TIEU: {
      if (Array.isArray(data)) {
        const total = data.reduce((sum, m) => sum + (m.quota || 0), 0);
        return `📋 **Tổng chỉ tiêu 2026**: **${total} sinh viên** cho ${data.length} ngành.\nBạn muốn biết chỉ tiêu ngành cụ thể nào?`;
      }
      return `📋 **Chỉ tiêu 2026 — ${data.name}**: **${data.quota} sinh viên**`;
    }

    case INTENT.NGANH_HOC: {
      if (Array.isArray(data)) {
        const grouped = {
          'Kinh tế & Quản trị': data.filter(m => ['7340101','7340120','7340201','7340301','7220201'].includes(m.code)),
          'Kỹ thuật & Công nghệ': data.filter(m => m.code.startsWith('748') || m.code.startsWith('752')),
          'Xây dựng & GTVT':     data.filter(m => m.code.startsWith('758') || m.code.startsWith('784')),
          'Du lịch & Logistics': data.filter(m => ['7810103','7510605'].includes(m.code)),
        };
        let text = '📚 **Các ngành đào tạo tại UTC2**:\n\n';
        for (const [group, majors] of Object.entries(grouped)) {
          if (majors.length > 0) {
            text += `**${group}:**\n`;
            text += majors.map(m => `  • ${m.name} (${m.code})`).join('\n') + '\n\n';
          }
        }
        text += 'Bạn muốn tìm hiểu về ngành nào?';
        return text;
      }
      return `📖 **${data.name}** (Mã: ${data.code})\n` +
             `👥 Chỉ tiêu: **${data.quota}** | 💰 Học phí: ${data.tuition}\n` +
             `📝 Tổ hợp: **${data.combinations}**\n` +
             `💼 Nghề nghiệp: ${data.careers}` +
             (data.note ? `\n⭐ ${data.note}` : '');
    }

    case INTENT.TO_HOP: {
      if (Array.isArray(data)) {
        return `📝 **Tổ hợp xét tuyển** theo ngành:\n` +
               data.slice(0, 8).map(m => `• ${m.name}: **${m.combinations}**`).join('\n') +
               '\n\nBạn muốn hỏi tổ hợp của ngành nào cụ thể?';
      }
      return `📝 **Tổ hợp xét tuyển — ${data.name}**: **${data.combinations}**\n` +
             `Phương thức: ${data.methods}`;
    }

    case INTENT.NGHE_NGHIEP: {
      if (!Array.isArray(data)) {
        return `💼 **Cơ hội nghề nghiệp — ${data.name}**:\n${data.careers}`;
      }
      break;
    }

    case INTENT.XET_TUYEN:
    case INTENT.HOC_BONG:
    case INTENT.LIEN_HE:
    case INTENT.THONG_TIN_TRUONG: {
      // Từ bảng FAQ
      if (data.answer) return data.answer;
      break;
    }

    default:
      break;
  }

  return null;
}

/**
 * Wrap câu trả lời theo định dạng platform
 * Web → giữ nguyên markdown
 * Messenger/Zalo → bỏ markdown, xuống dòng thường
 */
function wrapForPlatform(text, platform) {
  if (platform === PLATFORM.WEB) return text;

  // Messenger và Zalo không hỗ trợ markdown
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')  // bỏ bold
    .replace(/\*(.*?)\*/g, '$1');      // bỏ italic
}

module.exports = { formatDBResponse, wrapForPlatform };
