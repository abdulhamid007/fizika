# Fizika va Astronomiya 3D & AI Laboratoriyasi + Telegram Bot (v2)

10–11-sinf o'quvchilari uchun Fizika va Astronomiya bo'limlari alohida ajratilgan 3D & AI ta'lim platformasi hamda Telegram Mini App boti.

## Fayllar Strukturasi
- `.env` & `.env.example` — `BOT_TOKEN`, `WEB_APP_URL`, `GEMINI_API_KEY` va `PORT` sozlamalari.
- `bot.js` — Express veb-server + Grammy Telegram bot.
- `package.json` — Node.js bog'liqliklari (`express`, `grammy`, `dotenv`, `@google/genai`).
- `public/index.html` — Bosh portal (Telegram WebApp SDK ulangan).
- `public/fizika.html` — Fizika laboratoriyasi (3D Magnit, 7 ta animatsiya, Darslik, AI, Viktorina).
- `public/astranomiya.html` — Astronomiya observatoriyasi (3D Tutilishlar, Quyosh tizimi, Somon Yo'li, Kepler, Darslik).

## Ishga Tushirish
1. `.env` faylini ochib, `@BotFather` dan olgan `BOT_TOKEN` va `WEB_APP_URL` manzilingizni yozing.
2. Terminalda kutubxonalarni o'rnating va ishga tushiring:
```bash
npm install
npm start
```
