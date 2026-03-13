/**
 * middlewares/verifyWebhook.js
 * Xác thực token khi Meta/Zalo gọi vào webhook
 */
require('dotenv').config();

function verifyMessenger(req, res, next) {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.FB_VERIFY_TOKEN) {
    console.log('✅ Messenger webhook verified!');
    return res.status(200).send(challenge);
  }
  console.warn('❌ Messenger webhook verify failed');
  res.sendStatus(403);
}

function verifyZalo(req, res, next) {
  const token = req.query.token;
  if (token === process.env.ZALO_SECRET_KEY) {
    console.log('✅ Zalo webhook verified!');
    return res.status(200).json({ data: token });
  }
  console.warn('❌ Zalo webhook verify failed');
  res.sendStatus(403);
}

module.exports = { verifyMessenger, verifyZalo };
