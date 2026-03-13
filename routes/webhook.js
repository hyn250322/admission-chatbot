/**
 * routes/webhook.js
 */

const express  = require('express');
const router   = express.Router();
const axios    = require('axios');
const { handleMessage }               = require('../controllers/chatbotController');
const { verifyMessenger, verifyZalo } = require('../middlewares/verifyWebhook');
const { PLATFORM }                    = require('../config/constants');
require('dotenv').config();

// Strip Markdown → text thuần cho Messenger
function stripMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')  // **bold**
    .replace(/\*(.*?)\*/g, '$1')       // *italic*
    .replace(/`(.*?)`/g, '$1')         // `code`
    .replace(/#{1,6}\s/g, '')          // # headers
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // [link](url)
    .trim();
}

// Tách tin nhắn dài (Messenger giới hạn 2000 ký tự)
function splitMessage(text, maxLen = 1900) {
  if (text.length <= maxLen) return [text];
  const chunks = [];
  const lines  = text.split('\n');
  let current  = '';
  for (const line of lines) {
    if ((current + '\n' + line).length > maxLen) {
      if (current) chunks.push(current.trim());
      current = line;
    } else {
      current += (current ? '\n' : '') + line;
    }
  }
  if (current) chunks.push(current.trim());
  return chunks;
}

// ─── MESSENGER ────────────────────────────────────────────────

router.get('/messenger', verifyMessenger);

router.post('/messenger', (req, res) => {
  res.sendStatus(200);

  const body = req.body;
  console.log('📨 Messenger webhook nhận được:', JSON.stringify(body));

  if (body.object !== 'page') return;

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      console.log('📩 Event:', JSON.stringify(event));

      if (event.message?.is_echo) continue;

      const text = event.message?.text;
      if (!text) continue;

      const userId = event.sender.id;
      console.log(`[messenger] "${text}" từ user ${userId}`);

      handleMessage(text, PLATFORM.MESSENGER, userId)
        .then(reply => {
          const clean = stripMarkdown(reply);
          return sendMessengerReply(userId, clean);
        })
        .catch(err => console.error('❌ Xử lý tin nhắn lỗi:', err.message));
    }
  }
});

async function sendMessengerReply(recipientId, text) {
  try {
    const token  = process.env.FB_PAGE_ACCESS_TOKEN;
    const chunks = splitMessage(text);

    for (const chunk of chunks) {
      await axios.post(
        'https://graph.facebook.com/v19.0/me/messages',
        {
          recipient: { id: recipientId },
          message:   { text: chunk },
        },
        { params: { access_token: token } }
      );
    }
    console.log(`✅ Đã gửi reply Messenger cho ${recipientId}`);
  } catch (err) {
    console.error('❌ Gửi Messenger thất bại:', err.response?.data || err.message);
  }
}

// ─── ZALO OA ──────────────────────────────────────────────────

router.get('/zalo', verifyZalo);

router.post('/zalo', (req, res) => {
  res.sendStatus(200);
  const { sender, message } = req.body;
  if (!sender?.id || !message?.text) return;

  handleMessage(message.text, PLATFORM.ZALO, sender.id)
    .then(reply => sendZaloReply(sender.id, reply))
    .catch(err => console.error('❌ Zalo error:', err.message));
});

async function sendZaloReply(userId, text) {
  try {
    await axios.post(
      'https://openapi.zalo.me/v2.0/oa/message',
      { recipient: { user_id: userId }, message: { text } },
      { headers: { access_token: process.env.ZALO_OA_TOKEN } }
    );
  } catch (err) {
    console.error('❌ Gửi Zalo thất bại:', err.response?.data || err.message);
  }
}

module.exports = router;