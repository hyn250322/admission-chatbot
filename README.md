# 🎓 Admission Chatbot — UTC2

Chatbot tư vấn tuyển sinh đa kênh: Web Chat + Messenger + Zalo OA.

## 🛠 Stack
- **Node.js** + Express
- **SQL Server** (Windows Authentication)
- **Gemini AI** (Google)

## 🚀 Setup từ đầu

### 1. Cài Node.js & clone project
```bash
npm install
```

### 2. Tạo file .env
```bash
cp .env.example .env
# Mở .env và điền GEMINI_API_KEY
```

### 3. Tạo Database trong SSMS
```
Mở SSMS → New Query → Mở file config/database.sql → Execute (F5)
```

### 4. Kiểm tra .env
```env
DB_SERVER=localhost          # hoặc localhost\SQLEXPRESS
DB_NAME=AdmissionChatbot
GEMINI_API_KEY=AIzaSy...
```

### 5. Chạy server
```bash
# Development (tự restart khi sửa code)
npm run dev

# Production
npm start
```

### 6. Test
- Web Chat : http://localhost:3000/chat.html
- Health   : http://localhost:3000/health
- API Chat : POST http://localhost:3000/api/chat

```json
// Body test API
{
  "message": "Điểm chuẩn ngành CNTT là bao nhiêu?",
  "userId": "test_user"
}
```

## 📂 Cấu trúc
```
admission-chatbot/
├── app.js                      ← Khởi động server
├── .env                        ← Config (không commit git!)
├── .env.example                ← Mẫu config
├── config/
│   ├── db.js                   ← Kết nối SQL Server
│   └── database.sql            ← Script tạo DB & bảng
├── routes/
│   ├── api.js                  ← REST API Web Chat
│   └── webhook.js              ← Messenger + Zalo
├── controllers/
│   └── webController.js        ← Xử lý Web Chat
├── services/
│   ├── intentService.js        ← Tầng 1: phân loại câu hỏi
│   ├── dbService.js            ← Tầng 2A: trả lời từ DB
│   └── aiService.js            ← Tầng 2B: gọi Gemini
├── models/
│   ├── Major.js                ← Query bảng majors
│   └── ChatHistory.js          ← Lưu lịch sử chat
└── public/                     ← Web Chat frontend
```

## 📅 Timeline
| Tuần | Việc |
|------|------|
| 1 ✅ | Setup project + DB + kết nối |
| 2    | Intent handler + DB query hoàn chỉnh |
| 3    | Tích hợp Gemini AI |
| 4    | Webhook Messenger + Zalo |
| 5    | Web Chat frontend + lịch sử |
| 6    | Test + báo cáo |
