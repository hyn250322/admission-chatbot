/**
 * app.js — Entry point
 * Khởi động Express server + kết nối DB
 */

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const { connectDB } = require('./config/db');

// Routes
const apiRoutes     = require('./routes/api');
const webhookRoutes = require('./routes/webhook');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public')); // Serve Web Chat frontend

// ─── Routes ───────────────────────────────────────────────────
app.use('/api',     apiRoutes);
app.use('/webhook', webhookRoutes);

// Health check — test server còn sống không
app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: new Date().toISOString() });
});

// ─── Khởi động ────────────────────────────────────────────────
async function start() {
  await connectDB();   // Kết nối DB trước
  app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
    console.log(`📡 Web Chat  : http://localhost:${PORT}`);
    console.log(`🔗 API Chat  : POST http://localhost:${PORT}/api/chat`);
    console.log(`🔗 Webhook   : http://localhost:${PORT}/webhook/messenger`);
    console.log(`💚 Health    : http://localhost:${PORT}/health`);
  });
}

start();
