require("dotenv").config();
const path = require("path");
const express = require("express");
const { Bot, InlineKeyboard } = require("grammy");

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEB_APP_URL = process.env.WEB_APP_URL || "https://example.com";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const PORT = process.env.PORT || 3000;

// 1. Express Web Server (Mini App fayllarini uzatish uchun)
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
  res.json({ status: "ok", app: "Fizika & Astronomiya 3D AI Lab v2" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server ishga tushdi: http://localhost:${PORT}`);
});

// 2. Telegram Bot (grammy)
if (!BOT_TOKEN || BOT_TOKEN.includes("BU_YERGA")) {
  console.warn("⚠️ DIQQAT: .env faylida haqiqiy BOT_TOKEN kiritilmagan! Faqat veb-server ishlamoqda.");
} else {
  const bot = new Bot(BOT_TOKEN);

  bot.command("start", async (ctx) => {
    const firstName = ctx.from?.first_name || "O'quvchi";
    const keyboard = new InlineKeyboard()
      .webApp("⚛️ Bosh Portalni Ochish", `${WEB_APP_URL}/index.html`)
      .row()
      .webApp("⚡ Fizika 3D & AI", `${WEB_APP_URL}/fizika.html`)
      .webApp("🪐 Astronomiya 3D", `${WEB_APP_URL}/astranomiya.html`);

    await ctx.reply(
      `Assalomu alaykum, *${firstName}*! 👋\n\n` +
      `10–11-sinf *Fizika va Astronomiya 3D & AI Laboratoriyasi*ga xush kelibsiz!\n\n` +
      `🔹 *Fizika bo'limi:* Taktil 3D magnitlar, solenoid, 7 ta jonli formula animatsiyasi, 11-sinf darslik va AI ustoz.\n` +
      `🔹 *Astronomiya bo'limi:* Realistik 3D Yer, Quyosh va Oy tutilishlari, 8 ta sayyora, Somon Yo'li galaktikasi va kosmik o'yinlar.\n\n` +
      `Quyidagi tugmalardan birini bosing 👇`,
      { parse_mode: "Markdown", reply_markup: keyboard }
    );
  });

  // Mini App dan kelgan XP yoki natijalarni qabul qilish
  bot.on("message:web_app_data", async (ctx) => {
    try {
      const data = JSON.parse(ctx.message.web_app_data.data);
      if (data.type === "xp_sync") {
        await ctx.reply(
          `🏆 *Natija saqlandi!*\n` +
          `• Unvon: *${data.rank}*\n` +
          `• Jami ball: *${data.xp} XP*`,
          { parse_mode: "Markdown" }
        );
      }
    } catch (err) {
      console.error("WebApp data parse error:", err);
    }
  });

  // Oddiy matnli savollarga Gemini AI orqali javob berish
  bot.on("message:text", async (ctx) => {
    if (!GEMINI_API_KEY || GEMINI_API_KEY.includes("BU_YERGA")) {
      return ctx.reply("💡 AI savol-javob uchun .env fayliga GEMINI_API_KEY qo'shing yoki Mini App ichidan foydalaning.");
    }
    const waitMsg = await ctx.reply("⏳ AI Ustoz hisoblamoqda...");
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Sen O'zbekiston maktablarining 10-11-sinf Fizika va Astronomiya o'qituvchisisisan. Javobni o'zbek tilida, qisqa va aniq formulalar bilan ber.\n\nSavol: ${ctx.message.text}`
            }]
          }]
        })
      });
      const json = await res.json();
      const answer = json?.candidates?.[0]?.content?.parts?.[0]?.text || "Javob olinmadi.";
      await ctx.api.editMessageText(ctx.chat.id, waitMsg.message_id, answer);
    } catch (e) {
      await ctx.api.editMessageText(ctx.chat.id, waitMsg.message_id, "❌ Xatolik yuz berdi: " + e.message);
    }
  });

  bot.start();
  console.log("🤖 Telegram Bot ishga tushdi!");
}
