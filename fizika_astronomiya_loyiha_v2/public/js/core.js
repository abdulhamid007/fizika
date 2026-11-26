// Telegram WebApp Integration
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

let userXP = parseInt(localStorage.getItem("edu_lab_xp") || "0", 10);

function getRank(xp) {
  if (xp >= 500) return "🏆 Akademik & Astrofizik";
  if (xp >= 250) return "🥇 Katta Ilmiy Xodim";
  if (xp >= 100) return "🥈 Laborant-Tadqiqotchi";
  return "🥉 Yosh Tadqiqotchi";
}

function updateHUD() {
  const xpEl = document.getElementById("userXP");
  const rankEl = document.getElementById("userRank");
  if (xpEl) xpEl.innerText = `${userXP} XP`;
  if (rankEl) rankEl.innerText = getRank(userXP);

  // Show Telegram user greeting and sync button if inside Telegram
  if (tg && tg.initDataUnsafe?.user) {
    const u = tg.initDataUnsafe.user;
    const sub = document.getElementById("welcomeSub");
    if (sub) sub.innerText = `Xush kelibsiz, ${u.first_name}! (Telegram Mini App)`;
    const syncBtn = document.getElementById("tgSyncBtn");
    if (syncBtn) syncBtn.style.display = "inline-block";
  }
}

function addXP(points) {
  userXP += points;
  localStorage.setItem("edu_lab_xp", userXP.toString());
  updateHUD();
}

function syncXPToTelegram() {
  if (!tg) return;
  tg.sendData(JSON.stringify({
    type: "xp_sync",
    xp: userXP,
    rank: getRank(userXP)
  }));
}

function switchTab(tabId) {
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  const target = document.getElementById(tabId);
  if (target) target.classList.add("active");
  const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  if (btn) btn.classList.add("active");
  window.dispatchEvent(new Event("resize"));
}

function openApiModal() {
  const modal = document.getElementById("apiModal");
  const input = document.getElementById("apiKeyInput");
  const note = document.getElementById("apiStatusNote");
  const saved = localStorage.getItem("gemini_api_key") || "";
  if (input) input.value = saved;
  if (note) note.innerText = saved ? "✅ Kalit ulangan!" : "";
  if (modal) modal.classList.add("open");
}

function closeApiModal() {
  const modal = document.getElementById("apiModal");
  if (modal) modal.classList.remove("open");
}

function saveApiKey() {
  const val = document.getElementById("apiKeyInput").value.trim();
  localStorage.setItem("gemini_api_key", val);
  document.getElementById("apiStatusNote").innerText = val ? "✅ API kalit saqlandi!" : "⚠️ Kalit o'chirildi.";
  setTimeout(closeApiModal, 700);
}

async function callGeminiAI(promptText, systemRole) {
  const apiKey = localStorage.getItem("gemini_api_key");
  if (!apiKey) {
    openApiModal();
    return "⚠️ Iltimos, avval yuqoridagi '🔑 AI Kalit' tugmasi orqali Google Gemini API kalitingizni kiriting!";
  }
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `${systemRole}\n\nO'quvchi savoli: ${promptText}` }]
        }]
      })
    });
    const data = await res.json();
    if (data.error) return `❌ API Xatosi: ${data.error.message}`;
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (reply) {
      addXP(10);
      return reply;
    }
    return "Javob olinmadi. Qaytadan urinib ko'ring.";
  } catch (err) {
    return `❌ Tarmoq xatosi: ${err.message}`;
  }
}

document.addEventListener("DOMContentLoaded", updateHUD);
