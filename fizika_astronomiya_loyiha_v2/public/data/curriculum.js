const PHYSICS_CHAPTERS = [
  {
    title: "I BOB. Elektromagnit Tebranishlar va To'lqinlar",
    topics: [
      "Erkin va majburiy elektromagnit tebranishlar. Tebranish konturi",
      "Tebranish konturida energiya aylanishi. Tomson formulasi",
      "O'zgaruvchan elektr toki. Aktiv, sig'im va induktiv qarshiliklar",
      "O'zgaruvchan tok zanjiri uchun Om qonuni. Rezonans hodisasi",
      "Transformatorlar. Elektromagnit to'lqinlar va radioaloqa"
    ],
    formulas: ["T = 2π√(LC)", "ν = 1 / (2π√(LC))", "X_L = ωL", "X_C = 1 / (ωC)", "k = N₁ / N₂"]
  },
  {
    title: "II BOB. Optika (Yorug'lik Hodisalari)",
    topics: [
      "Yorug'likning qaytish va sinish qonunlari. To'la ichki qaytish",
      "Linza. Yupqa linza formulasi. Ko'z va optik asboblar",
      "Yorug'likning interferensiyasi va difraksiyasi. Difraksion panjara",
      "Yorug'likning dispersiyasi va qutblanishi",
      "Elektromagnit nurlanishlar shkalasi (IQ, UB, Rentgen, Gamma)"
    ],
    formulas: ["n = c / v", "sin α / sin β = n₂₁", "1/F = 1/d + 1/f", "d · sin φ = kλ"]
  },
  {
    title: "III BOB. Nisbiylik Nazariyasi Elementlari",
    topics: [
      "Eynshteynning maxsus nisbiylik nazariyasi (MNN) postulatlari",
      "Vaqt va masofaning nisbiyligi. Relyativistik tezliklarni qo'shish",
      "Massa va energiya orasidagi bog'lanish qonuni"
    ],
    formulas: ["E = mc²", "l = l₀√(1 - v²/c²)", "Δt = Δt₀ / √(1 - v²/c²)"]
  },
  {
    title: "IV BOB. Kvant Fizikasi",
    topics: [
      "Issiqlik nurlanishi. Plank gipotezasi. Yorug'lik kvantlari (fotonlar)",
      "Fotoeffekt hodisasi va qonunlari. Eynshteyn formulasi",
      "Yorug'lik bosimi. De Broyl to'lqinlari (korpuskulyar-to'lqin dualizmi)"
    ],
    formulas: ["E = hν", "hν = A_chiq + mv²/2", "λ_qizil = hc / A_chiq", "λ = h / (mv)"]
  },
  {
    title: "V BOB. Atom va Yadro Fizikasi",
    topics: [
      "Rezerford tajribasi. Bor postulatlari. Lazerlar",
      "Atom yadrosining tarkibi. Izotoplar. Bog'lanish energiyasi",
      "Radioaktivlik (α, β, γ nurlar). Yarim yemirilish davri qonuni",
      "Yadro reaksiyalari. Zanjir reaksiyasi. Termoyadro reaksiyalari"
    ],
    formulas: ["E_bog' = Δm · c²", "N = N₀ · 2^(-t/T)", "hν = E_m - E_n"]
  }
];

const ASTRO_CHAPTERS = [
  {
    title: "I BOB. Astronomiya Faniga Kirish va Osmon Sferasi",
    topics: [
      "Al-Xorazmiy, Al-Farg'oniy va Mirzo Ulug'bekning astronomiyaga hissasi",
      "Osmon sferasi va uning asosiy nuqtalari, chiziqlari",
      "Osmon koordinatalari sistemasi. Yulduz turkumlari",
      "Quyosh va yulduz vaqti. Mahalliy va mintaqaviy vaqt. Kalendarlar"
    ],
    formulas: ["h + z = 90°", "φ = h_P", "T_mintaqa = T₀ + n"]
  },
  {
    title: "II BOB. Quyosh Sistemasi Tuzilishi va Harakat Qonunlari",
    topics: [
      "Geotsentrik va geliotsentrik sistemalar (Kopernik, Galiley)",
      "Sayyoralarning ko'rinma harakati. Sinodik va siderik davrlar",
      "Kepler qonunlari. Butun olam tortishish qonuni. Kosmik tezliklar",
      "Parallaks usuli bilan osmon jismlarigacha masofani aniqlash"
    ],
    formulas: ["T₁² / T₂² = a₁³ / a₂³", "v₁ = √(GM/R) = 7.9 km/s", "D = 1 / p'' (parsek)"]
  },
  {
    title: "III BOB. Quyosh Sistemasi Jismlari Fizikasi",
    topics: [
      "Yer va Oy. Quyosh va Oy tutilishlari mexanizmi",
      "Yer guruhi sayyoralari (Merkuriy, Venera, Yer, Mars)",
      "Gigant sayyoralar (Yupiter, Saturn, Uran, Neptun) va halqalari",
      "Asteroidlar, karlik sayyoralar, kometalar va meteor jismlar"
    ],
    formulas: ["g = GM / R²", "ρ = M / V"]
  },
  {
    title: "IV BOB. Quyosh va Yulduzlar",
    topics: [
      "Quyoshning tuzilishi: fotosfera, xromosfera, toj va Quyosh faolligi",
      "Yulduzlarning yorqinligi, ko'rinma va mutlaq yulduz kattaligi",
      "Gershprung–Ressel diagrammasi. Yulduzlar evolyutsiyasi",
      "Oq mitti, neytron yulduz va qora tuynuklar"
    ],
    formulas: ["M = m + 5 - 5·lg(D)", "L = 4πR²σT⁴", "λ_max · T = b"]
  },
  {
    title: "V BOB. Galaktikamiz va Koinot Tuzilishi",
    topics: [
      "Somon Yo'li galaktikasining tuzilishi va tarkibi",
      "Galaktikalar turlari (spiral, elliptik, noto'g'ri). Kvazarlar",
      "Koinotning kengayishi. Xabbl qonuni. Katta Portlash nazariyasi",
      "Zamonaviy kosmonavtika va Maydanak observatoriyasi"
    ],
    formulas: ["v = H · r", "H ≈ 70 km/(s·Mpk)"]
  }
];

const PLANETS_DATA = [
  { name: "Merkuriy", color: "#9ca3af", dist: "0.39 a.b. (57.9 mln km)", period: "88 sutka", temp: "-180°C ... +430°C", moons: "0 ta", desc: "Quyoshga eng yaqin va eng kichik sayyora. Atmosferasi deyarli yo'q, sirti kraterlar bilan qoplangan." },
  { name: "Venera", color: "#f59e0b", dist: "0.72 a.b. (108.2 mln km)", period: "224.7 sutka", temp: "+465°C (Issiqxona effekti)", moons: "0 ta", desc: "Eng issiq sayyora. Zich CO₂ atmosferasi va sulfat kislotali bulutlarga ega. O'z o'qi atrofida teskari aylanadi." },
  { name: "Yer", color: "#3b82f6", dist: "1.00 a.b. (149.6 mln km)", period: "365.25 sutka", temp: "+15°C (O'rtacha)", moons: "1 ta (Oy)", desc: "Sirtining 71% qismi suyuq suv bilan qoplangan, hayot mavjud bo'lgan yagona ma'lum sayyora." },
  { name: "Mars", color: "#ef4444", dist: "1.52 a.b. (227.9 mln km)", period: "687 sutka", temp: "-63°C (O'rtacha)", moons: "2 ta (Fobos, Deymos)", desc: "Temir oksidi (zang) tufayli Qizil sayyora deb ataladi. Quyosh tizimidagi eng baland tog' — Olimp (21.9 km) shu yerda." },
  { name: "Yupiter", color: "#d97706", dist: "5.20 a.b. (778.5 mln km)", period: "11.86 yil", temp: "-110°C", moons: "95 ta (Io, Yevropa, Ganimed...)", desc: "Quyosh tizimidagi eng ulkan gaz giganti. Massasi qolgan barcha sayyoralar yig'indisidan 2.5 barobar katta." },
  { name: "Saturn", color: "#eab308", dist: "9.58 a.b. (1.43 mlrd km)", period: "29.45 yil", temp: "-140°C", moons: "146 ta (Titan, Enselad...)", desc: "Muz va tosh bo'laklaridan iborat muhtasham halqalar tizimiga ega. O'rtacha zichligi suvnikidan ham kichik (0.69 g/sm³)." },
  { name: "Uran", color: "#06b6d4", dist: "19.2 a.b. (2.87 mlrd km)", period: "84 yil", temp: "-195°C", moons: "28 ta", desc: "Muz giganti. Aylanish o'qi orbita tekisligiga 98° og'gan bo'lib, go'yo 'yonboshlab' aylanadi." },
  { name: "Neptun", color: "#2563eb", dist: "30.1 a.b. (4.50 mlrd km)", period: "164.8 yil", temp: "-200°C", moons: "16 ta (Triton)", desc: "Quyoshdan eng uzoq sayyora. Atmosferasida tezligi 2100 km/soat ga yetadigan eng kuchli shamollar esadi." }
];

const PHYSICS_QUIZ = [
  { q: "Tomson formulasi bo'yicha tebranish konturining davri qanday aniqlanadi?", opts: ["T = 2π√(LC)", "T = 2π√(l/g)", "T = 1 / (2π√LC)", "T = 2π√(m/k)"], ans: 0 },
  { q: "Fotoeffekt uchun Eynshteyn tenglamasi qaysi?", opts: ["hν = A_chiq + mv²/2", "E = mc²", "F = qvB sinα", "1/F = 1/d + 1/f"], ans: 0 },
  { q: "Yupqa linzaning optik kuchi formulasi qaysi?", opts: ["D = 1 / F", "D = F · d", "D = sinα / sinβ", "D = h / λ"], ans: 0 },
  { q: "Yadro bog'lanish energiyasi qanday hisoblanadi?", opts: ["E = Δm · c²", "E = hν", "E = kq₁q₂ / r", "E = LI² / 2"], ans: 0 },
  { q: "O'zgaruvchan tok zanjirida induktiv qarshilik (X_L) nimaga teng?", opts: ["X_L = ωL", "X_L = 1 / (ωC)", "X_L = U / I", "X_L = R² + X²"], ans: 0 },
  { q: "De Broyl to'lqin uzunligi formulasi qaysi?", opts: ["λ = h / (mv)", "λ = c / ν", "λ = d · sinφ", "λ = v · T"], ans: 0 },
  { q: "Radioaktiv yemirilish qonuni qanday yoziladi?", opts: ["N = N₀ · 2^(-t/T)", "N = N₀ · e^(λt)", "N = m / M", "N = I · t / e"], ans: 0 },
  { q: "Transformatorning transformatsiya koeffitsiyenti nimaga teng?", opts: ["k = U₁ / U₂ = N₁ / N₂", "k = I₁ / I₂", "k = P₁ · P₂", "k = R₁ + R₂"], ans: 0 }
];

const ASTRO_QUIZ = [
  { q: "Qaysi sayyora Quyosh tizimidagi eng issiq sayyora (+465°C) hisoblanadi?", opts: ["Venera", "Merkuriy", "Mars", "Yupiter"], ans: 0 },
  { q: "Yer uchun birinchi kosmik tezlik (v₁) nimaga teng?", opts: ["7.9 km/s", "11.2 km/s", "16.7 km/s", "3.0 km/s"], ans: 0 },
  { q: "To'liq Quyosh tutilishi Oyning qaysi fazasida sodir bo'ladi?", opts: ["Yangi Oy (0°)", "To'lin Oy (180°)", "Birinchi chorak (90°)", "Oxirgi chorak (270°)"], ans: 0 },
  { q: "Galaktikalarning uzoqlashish tezligi va masofa orasidagi qonunni kim kashf etgan?", opts: ["Edvin Xabbl (v = Hr)", "Iogann Kepler", "Nikolay Kopernik", "Mirzo Ulug'bek"], ans: 0 },
  { q: "Quyosh tizimidagi eng baland tog' (Olimp, 21.9 km) qaysi sayyorada joylashgan?", opts: ["Mars", "Yer", "Venera", "Saturn"], ans: 0 },
  { q: "Yulduzlarning sirt temperaturasi va yorqinligi orasidagi bog'liqlik diagrammasi nima deb ataladi?", opts: ["Gershprung–Ressel diagrammasi", "Kepler diagrammasi", "Xabbl shkalasi", "Bor modeli"], ans: 0 },
  { q: "1 parsek masofa taxminan necha yorug'lik yiliga teng?", opts: ["3.26 yorug'lik yili", "1.0 yorug'lik yili", "10.5 yorug'lik yili", "149.6 mln km"], ans: 0 },
  { q: "O'zbekistondagi mashhur baland tog' astronomik observatoriyasi qaysi?", opts: ["Maydanak observatoriyasi", "Kitob kenglik stansiyasi", "Chimyonda", "Zominda"], ans: 0 }
];
