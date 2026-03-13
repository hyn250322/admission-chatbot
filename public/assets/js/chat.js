/**
 * public/assets/js/chat.js
 * Logic chat — gọi /api/chat trên backend
 * KHÔNG gọi Gemini trực tiếp nữa → API key an toàn
 */

let isLoading    = false;
let hasStarted   = false;
let sessionId    = 'user_' + Date.now(); // ID tạm cho session này

// ─── Khởi tạo ────────────────────────────────────────────────
function initChatPage() {
  renderSuggestChips();
  setGreeting();
  document.getElementById('msgInput')
    ?.addEventListener('input', function () { autoResize(this); });
}

function setGreeting() {
  const el = document.getElementById('greetingText');
  if (!el) return;
  const h = new Date().getHours();
  if      (h >= 5  && h < 12) el.innerHTML = 'Chào buổi sáng <span>☀️</span>';
  else if (h >= 12 && h < 18) el.innerHTML = 'Chào buổi chiều <span>🌤️</span>';
  else if (h >= 18 && h < 22) el.innerHTML = 'Chào buổi tối <span>🌙</span>';
  else                         el.innerHTML = 'Chào bạn <span>👋</span>';
}

function renderSuggestChips() {
  const wrap = document.getElementById('suggestChips');
  if (!wrap) return;
  wrap.innerHTML = SUGGEST_QUESTIONS.map(q => `
    <button class="suggest-chip" onclick="sendSuggest('${q.text.replace(/'/g,"\\'")}')">
      <span>${q.icon}</span> ${q.text}
    </button>
  `).join('');
}

// ─── Gửi tin nhắn ────────────────────────────────────────────
function sendSuggest(q) {
  document.getElementById('msgInput').value = q;
  sendMsg();
}

async function sendMsg() {
  const input = document.getElementById('msgInput');
  const text  = input.value.trim();
  if (!text || isLoading) return;

  input.value = '';
  input.style.height = 'auto';
  addUserMsg(text);

  isLoading = true;
  document.getElementById('sendBtn').disabled = true;
  showTyping();

  try {
    // ── Gọi backend /api/chat ─────────────────────────────
    const res = await fetch(UI_CONFIG.apiEndpoint, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ message: text, userId: sessionId }),
    });

    hideTyping();

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();

    if (data.success) {
      addBotMsg(data.reply);
    } else {
      addBotMsg('❌ ' + (data.error || 'Có lỗi xảy ra. Vui lòng thử lại!'));
    }

  } catch (err) {
    hideTyping();
    console.error('Chat error:', err);
    addBotMsg(`❌ Không kết nối được server. Vui lòng thử lại hoặc liên hệ **${UI_CONFIG.hotline}**`);
  } finally {
    isLoading = false;
    document.getElementById('sendBtn').disabled = false;
    document.getElementById('msgInput').focus();
  }
}

// ─── DOM helpers ─────────────────────────────────────────────
function switchToMessages() {
  if (!hasStarted) {
    hasStarted = true;
    document.getElementById('chatWelcome').style.display  = 'none';
    document.getElementById('messagesArea').style.display = 'flex';
  }
}

function addUserMsg(text) {
  switchToMessages();
  const area = document.getElementById('messagesArea');
  const row  = document.createElement('div');
  row.className = 'msg-row user';
  row.innerHTML = `
    <div class="msg-ava user-ava">👤</div>
    <div class="msg-bubble user-bubble">
      ${escHtml(text)}
      <span class="msg-time">${getTime()}</span>
    </div>`;
  area.appendChild(row);
  scrollBottom();
}

function addBotMsg(text) {
  switchToMessages();
  const area = document.getElementById('messagesArea');
  const row  = document.createElement('div');
  row.className = 'msg-row bot';
  row.innerHTML = `
    <div class="msg-ava bot-ava">🎓</div>
    <div class="msg-bubble bot-bubble">
      ${fmtText(text)}
      <span class="msg-time">${getTime()}</span>
    </div>`;
  area.appendChild(row);
  scrollBottom();
}

function showTyping() {
  switchToMessages();
  const area = document.getElementById('messagesArea');
  const row  = document.createElement('div');
  row.className = 'msg-row bot'; row.id = 'typingRow';
  row.innerHTML = `
    <div class="msg-ava bot-ava">🎓</div>
    <div class="typing-dots"><span></span><span></span><span></span></div>`;
  area.appendChild(row);
  scrollBottom();
}

function hideTyping()  { document.getElementById('typingRow')?.remove(); }

function scrollBottom() {
  const wrap = document.getElementById('chatScrollWrap');
  setTimeout(() => { if (wrap) wrap.scrollTop = wrap.scrollHeight; }, 50);
}

// ─── Utility ─────────────────────────────────────────────────
function getTime() {
  return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}
function fmtText(t) {
  t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\*(.*?)\*/g, '<em>$1</em>');
  t = t.replace(/\n/g, '<br>');
  return t;
}
function escHtml(t) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(t));
  return d.innerHTML;
}
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 110) + 'px';
}
function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
}
