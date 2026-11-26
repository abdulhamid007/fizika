// ==========================================
// 1. REALISTIK 3D KOINOT & TUTILISHLAR
// ==========================================
let astroScene, astroCamera, astroRenderer, astroControls;
let eclipseGroup, solarGroup, galaxyGroup;
let earthMesh, cloudsMesh, moonMesh, umbraConeMesh;
let planetMeshes = [];
let astroMode = "eclipse";
let autoMoon = false;
let moonAngleDeg = 0;

function createProceduralEarthTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const ctx = c.getContext("2d");

  // Deep Ocean
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#1e3a8a");
  grad.addColorStop(0.5, "#0369a1");
  grad.addColorStop(1, "#1e3a8a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Continents (procedural organic shapes)
  const continents = [
    { x: 240, y: 170, rx: 85, ry: 55 },  // North America
    { x: 310, y: 330, rx: 55, ry: 85 },  // South America
    { x: 540, y: 165, rx: 110, ry: 50 }, // Eurasia
    { x: 540, y: 285, rx: 65, ry: 80 },  // Africa
    { x: 800, y: 350, rx: 55, ry: 40 }   // Australia
  ];
  continents.forEach(ct => {
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.ellipse(ct.x, ct.y, ct.rx, ct.ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ca8a04";
    ctx.beginPath();
    ctx.ellipse(ct.x + 12, ct.y - 6, ct.rx * 0.55, ct.ry * 0.45, -0.3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Polar ice caps
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, 1024, 28);
  ctx.fillRect(0, 482, 1024, 30);

  return new THREE.CanvasTexture(c);
}

function createCloudsTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 512, 256);
  ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
  for (let i = 0; i < 95; i++) {
    ctx.beginPath();
    ctx.ellipse(Math.random() * 512, 30 + Math.random() * 196, 18 + Math.random() * 45, 5 + Math.random() * 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

function initAstro3D() {
  const container = document.getElementById("astro3DContainer");
  if (!container) return;

  astroScene = new THREE.Scene();
  astroScene.background = new THREE.Color(0x02040a);

  astroCamera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 400);
  astroCamera.position.set(0, 5.5, 13);

  astroRenderer = new THREE.WebGLRenderer({ antialias: true });
  astroRenderer.setSize(container.clientWidth, container.clientHeight);
  astroRenderer.shadowMap.enabled = true;
  container.appendChild(astroRenderer.domElement);

  astroControls = new THREE.OrbitControls(astroCamera, astroRenderer.domElement);
  astroControls.enableDamping = true;

  // Starfield background
  const starGeo = new THREE.BufferGeometry();
  const starVerts = [];
  for (let i = 0; i < 4000; i++) {
    starVerts.push((Math.random() - 0.5) * 240, (Math.random() - 0.5) * 240, (Math.random() - 0.5) * 240);
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starVerts, 3));
  astroScene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.25 })));

  buildEclipseScene();
  buildSolarSystemScene();
  buildGalaxyScene();
  setAstroScene("eclipse");

  window.addEventListener("resize", () => {
    if (!container.clientWidth) return;
    astroCamera.aspect = container.clientWidth / container.clientHeight;
    astroCamera.updateProjectionMatrix();
    astroRenderer.setSize(container.clientWidth, container.clientHeight);
  });

  animateAstro3D();
}

function buildEclipseScene() {
  eclipseGroup = new THREE.Group();

  // Sun light from left (-X)
  const sunLight = new THREE.PointLight(0xfff7ed, 2.4, 80);
  sunLight.position.set(-18, 0, 0);
  sunLight.castShadow = true;
  eclipseGroup.add(sunLight);
  eclipseGroup.add(new THREE.AmbientLight(0x1e293b, 0.45));

  // Glowing Sun Sphere on left
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  sunMesh.position.set(-16, 0, 0);
  eclipseGroup.add(sunMesh);

  // Realistic Earth
  const earthTex = createProceduralEarthTexture();
  earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 48, 48),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55, metalness: 0.1 })
  );
  earthMesh.receiveShadow = true;
  earthMesh.castShadow = true;
  eclipseGroup.add(earthMesh);

  // Cloud Layer
  cloudsMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.84, 48, 48),
    new THREE.MeshStandardMaterial({ map: createCloudsTexture(), transparent: true, opacity: 0.85, depthWrite: false })
  );
  earthMesh.add(cloudsMesh);

  // Atmospheric Blue Halo
  const atmosMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.94, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, side: THREE.BackSide })
  );
  earthMesh.add(atmosMesh);

  // Moon Orbit Ring
  const orbitPts = [];
  const orbitR = 5.4;
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    orbitPts.push(new THREE.Vector3(-Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR));
  }
  const orbitLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(orbitPts),
    new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.5 })
  );
  eclipseGroup.add(orbitLine);

  // Moon
  moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 })
  );
  moonMesh.castShadow = true;
  moonMesh.receiveShadow = true;
  eclipseGroup.add(moonMesh);

  // Umbra Shadow Cone
  const coneGeo = new THREE.ConeGeometry(0.55, 6.2, 24, 1, true);
  coneGeo.rotateZ(-Math.PI / 2);
  umbraConeMesh = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
  );
  eclipseGroup.add(umbraConeMesh);

  astroScene.add(eclipseGroup);
  updateEclipseFromSlider();
}

function updateEclipseFromSlider() {
  const slider = document.getElementById("moonOrbitSlider");
  const showCone = document.getElementById("showShadowCone").checked;
  if (!slider || !moonMesh) return;

  moonAngleDeg = parseFloat(slider.value);
  document.getElementById("moonAngleVal").innerText = `${Math.round(moonAngleDeg)}°`;

  const rad = (moonAngleDeg * Math.PI) / 180;
  const orbitR = 5.4;
  // 0 deg => Moon between Sun (-X) and Earth (0) => x = -5.4, z = 0
  const mx = -Math.cos(rad) * orbitR;
  const mz = Math.sin(rad) * orbitR;
  moonMesh.position.set(mx, 0, mz);

  // Shadow cone extends away from Sun (+X direction)
  umbraConeMesh.visible = showCone;
  umbraConeMesh.position.set(mx + 3.1, 0, mz);

  // Check Eclipse Alignment
  const banner = document.getElementById("eclipseStatusBanner");
  const distToAxis = Math.abs(mz);

  // Blood Moon tint during Lunar Eclipse (near 180 deg)
  if (mx > 0 && distToAxis < 1.35) {
    moonMesh.material.color.setHex(0xb91c1c); // Blood Moon
    banner.innerHTML = `🌕 <strong>TO'LIQ OY TUTILISHI ("Qonli Oy")!</strong> Yer soyasi Oyni to'liq qopladi (Burchak: ${Math.round(moonAngleDeg)}°)`;
  } else if (mx < 0 && distToAxis < 1.15) {
    moonMesh.material.color.setHex(0xcbd5e1);
    banner.innerHTML = `🌑 <strong>TO'LIQ QUYOSH TUTILISHI!</strong> Oyning Umbra soyasi Yer sirtiga tushmoqda (Burchak: ${Math.round(moonAngleDeg)}°)`;
  } else {
    moonMesh.material.color.setHex(0xcbd5e1);
    banner.innerHTML = `🌗 Oddiy Orbita Fazasi • Burchak: ${Math.round(moonAngleDeg)}° (Tutilish uchun 0° yoki 180° ga keltiring)`;
  }
}

function setPresetEclipse(deg) {
  autoMoon = false;
  document.getElementById("autoMoonOrbit").checked = false;
  document.getElementById("moonOrbitSlider").value = deg;
  updateEclipseFromSlider();
}

function toggleAutoMoon() {
  autoMoon = document.getElementById("autoMoonOrbit").checked;
}

function buildSolarSystemScene() {
  solarGroup = new THREE.Group();
  solarGroup.visible = false;

  const sunLight = new THREE.PointLight(0xffffff, 2.2, 140);
  solarGroup.add(sunLight);
  solarGroup.add(new THREE.AmbientLight(0x334155, 0.6));

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  solarGroup.add(sun);

  const specs = [
    { r: 0.25, d: 4.0, spd: 1.6, col: 0x9ca3af },
    { r: 0.42, d: 5.8, spd: 1.2, col: 0xf59e0b },
    { r: 0.48, d: 7.8, spd: 1.0, col: 0x3b82f6, isEarth: true },
    { r: 0.34, d: 9.8, spd: 0.8, col: 0xef4444 },
    { r: 1.05, d: 13.5, spd: 0.45, col: 0xd97706 },
    { r: 0.88, d: 17.5, spd: 0.32, col: 0xeab308, hasRing: true },
    { r: 0.62, d: 21.0, spd: 0.22, col: 0x06b6d4 },
    { r: 0.60, d: 24.5, spd: 0.16, col: 0x2563eb }
  ];

  planetMeshes = [];
  specs.forEach((sp, idx) => {
    // Orbit ring
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * sp.d, 0, Math.sin(a) * sp.d));
    }
    solarGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x334155 })
    ));

    const mat = sp.isEarth
      ? new THREE.MeshStandardMaterial({ map: createProceduralEarthTexture() })
      : new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.6 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(sp.r, 32, 32), mat);

    if (sp.hasRing) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.15, 1.85, 48),
        new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      ring.rotation.x = Math.PI / 2.4;
      mesh.add(ring);
    }

    solarGroup.add(mesh);
    planetMeshes.push({ mesh, dist: sp.d, speed: sp.spd, angle: idx * 0.8 });
  });

  astroScene.add(solarGroup);
}

function focusOnPlanet(val) {
  if (val === "overview") {
    astroCamera.position.set(0, 18, 28);
    astroControls.target.set(0, 0, 0);
  } else {
    const idx = parseInt(val, 10);
    const p = planetMeshes[idx];
    if (p) {
      astroCamera.position.set(p.mesh.position.x + 2.5, 1.8, p.mesh.position.z + 2.5);
      astroControls.target.copy(p.mesh.position);
    }
  }
}

function buildGalaxyScene() {
  galaxyGroup = new THREE.Group();
  galaxyGroup.visible = false;

  const count = 24000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const colorInside = new THREE.Color("#fde047");
  const colorOutside = new THREE.Color("#6366f1");

  for (let i = 0; i < count; i++) {
    const r = Math.random() * 18;
    const branchAngle = ((i % 4) / 4) * Math.PI * 2;
    const spinAngle = r * 0.65;

    const randX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.9;
    const randY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.45;
    const randZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.9;

    positions[i * 3] = Math.cos(branchAngle + spinAngle) * r + randX;
    positions[i * 3 + 1] = randY;
    positions[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * r + randZ;

    const mixed = colorInside.clone().lerp(colorOutside, r / 18);
    colors[i * 3] = mixed.r;
    colors[i * 3 + 1] = mixed.g;
    colors[i * 3 + 2] = mixed.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size: 0.08, vertexColors: true, blending: THREE.AdditiveBlending });
  galaxyGroup.add(new THREE.Points(geo, mat));

  astroScene.add(galaxyGroup);
}

function setAstroScene(mode) {
  astroMode = mode;
  document.getElementById("btnSceneEclipse").classList.toggle("active", mode === "eclipse");
  document.getElementById("btnSceneSolar").classList.toggle("active", mode === "solar");
  document.getElementById("btnSceneGalaxy").classList.toggle("active", mode === "galaxy");

  document.getElementById("eclipseControlsBox").style.display = mode === "eclipse" ? "block" : "none";
  document.getElementById("solarControlsBox").style.display = mode === "solar" ? "block" : "none";
  document.getElementById("galaxyControlsBox").style.display = mode === "galaxy" ? "block" : "none";

  eclipseGroup.visible = mode === "eclipse";
  solarGroup.visible = mode === "solar";
  galaxyGroup.visible = mode === "galaxy";

  const badge = document.getElementById("astroSceneBadge");
  if (mode === "eclipse") {
    badge.innerText = "🌍 REALISTIK 3D: Quyosh va Oy Tutilishi Simulyatori";
    astroCamera.position.set(0, 5.5, 13);
    astroControls.target.set(0, 0, 0);
  } else if (mode === "solar") {
    badge.innerText = "☀️ REALISTIK 3D: Quyosh Tizimi (8 ta Sayyora)";
    astroCamera.position.set(0, 18, 28);
    astroControls.target.set(0, 0, 0);
  } else {
    badge.innerText = "🌌 REALISTIK 3D: Somon Yo'li Galaktikasi (24 000 Yulduz)";
    astroCamera.position.set(0, 14, 22);
    astroControls.target.set(0, 0, 0);
  }
}

function animateAstro3D() {
  requestAnimationFrame(animateAstro3D);
  if (astroControls) astroControls.update();

  if (astroMode === "eclipse") {
    if (earthMesh) earthMesh.rotation.y += 0.004;
    if (cloudsMesh) cloudsMesh.rotation.y += 0.002;
    if (autoMoon) {
      moonAngleDeg = (moonAngleDeg + 0.6) % 360;
      document.getElementById("moonOrbitSlider").value = moonAngleDeg;
      updateEclipseFromSlider();
    }
  } else if (astroMode === "solar") {
    const spd = parseFloat(document.getElementById("solarSpeedSlider")?.value || "1");
    planetMeshes.forEach(p => {
      p.angle += 0.008 * p.speed * spd;
      p.mesh.position.set(Math.cos(p.angle) * p.dist, 0, Math.sin(p.angle) * p.dist);
      p.mesh.rotation.y += 0.015;
    });
  } else if (astroMode === "galaxy") {
    if (galaxyGroup) galaxyGroup.rotation.y += 0.0018;
  }

  if (astroRenderer && astroScene && astroCamera) astroRenderer.render(astroScene, astroCamera);
}

// ==========================================
// 2. SAYYORALAR ENSIKLOPEDIYASI & KEPLER
// ==========================================
function renderPlanetsEncyclopedia() {
  const grid = document.getElementById("planetsCardsGrid");
  if (!grid) return;
  grid.innerHTML = PLANETS_DATA.map(p => `
    <div class="planet-card">
      <div class="planet-top">
        <div class="planet-dot" style="background:${p.color}; box-shadow: 0 0 18px ${p.color};"></div>
        <div>
          <h3>${p.name}</h3>
          <small style="color:#94a3b8;">Quyoshdan masofa: ${p.dist}</small>
        </div>
      </div>
      <p style="font-size:13.5px; color:#cbd5e1; line-height:1.5;">${p.desc}</p>
      <div class="planet-specs">
        <div><span>Siderik Davr</span><strong>${p.period}</strong></div>
        <div><span>Harorat</span><strong>${p.temp}</strong></div>
        <div><span>Yo'ldoshlari</span><strong>${p.moons}</strong></div>
        <div><span>Turi</span><strong>${["Merkuriy","Venera","Yer","Mars"].includes(p.name) ? "Yer guruhi" : "Gigant sayyora"}</strong></div>
      </div>
    </div>
  `).join("");
}

function startKeplerLoop() {
  const canvas = document.getElementById("keplerCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let theta = 0;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#04070f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const e = parseFloat(document.getElementById("eccSlider")?.value || "0.45");
    const aScale = parseFloat(document.getElementById("semiMajorSlider")?.value || "1.5");
    document.getElementById("eccVal").innerText = e.toFixed(2);
    document.getElementById("semiMajorVal").innerText = aScale.toFixed(1);

    const a = 140 * aScale;
    const b = a * Math.sqrt(1 - e * e);
    const c = a * e;
    const cx = 410, cy = 240;

    // Orbit Ellipse
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Sun at right focus
    const sunX = cx + c, sunY = cy;
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.arc(sunX, sunY, 18, 0, Math.PI * 2); ctx.fill();

    // Planet position & Kepler II speed
    const px = cx + a * Math.cos(theta);
    const py = cy + b * Math.sin(theta);
    const r = Math.hypot(px - sunX, py - sunY);
    const angularVel = (2600 / (r * r));
    theta += angularVel;

    // Radius vector line
    ctx.strokeStyle = "rgba(168, 85, 247, 0.55)";
    ctx.beginPath(); ctx.moveTo(sunX, sunY); ctx.lineTo(px, py); ctx.stroke();

    // Planet
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();

    const vCurr = (29.8 * Math.sqrt((140 / r))).toFixed(1);
    document.getElementById("keplerTelemetry").innerText =
      `Joriy orbital tezlik: v = ${vCurr} km/s | Fokus masofasi (c): ${(c/140).toFixed(2)} a.b.`;

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

// ==========================================
// 3. 11-SINF ASTRONOMIYA DARSLIK, AI VA O'YINLAR
// ==========================================
function renderAstroTextbook() {
  const container = document.getElementById("astroChaptersList");
  if (!container) return;
  container.innerHTML = ASTRO_CHAPTERS.map(ch => `
    <div class="chapter-card">
      <h3>${ch.title}</h3>
      <ul class="topic-list">${ch.topics.map(t => `<li>${t}</li>`).join("")}</ul>
      <div class="formula-tags">${ch.formulas.map(f => `<span class="f-tag">${f}</span>`).join("")}</div>
      <button class="btn-secondary" onclick="askQuickAstro('${ch.title} bo‘yicha 11-sinf o‘quvchilari uchun tushunarli konspekt tuzib bering.')">🤖 AI Konspekt Olish</button>
    </div>
  `).join("");
}

function askQuickAstro(q) {
  switchTab("tab-astro-ai");
  document.getElementById("astroChatInput").value = q;
  sendAstroChat();
}

async function sendAstroChat() {
  const input = document.getElementById("astroChatInput");
  const box = document.getElementById("astroChatBox");
  const text = input.value.trim();
  if (!text) return;

  box.innerHTML += `<div class="msg user-msg">${text}</div>`;
  input.value = "";
  const loadingId = "aload_" + Date.now();
  box.innerHTML += `<div class="msg ai-msg" id="${loadingId}">🔭 AI Astronom javob tayyorlamoqda...</div>`;
  box.scrollTop = box.scrollHeight;

  const reply = await callGeminiAI(
    text,
    "Sen O'zbekiston maktablarining 11-sinf Astronomiya o'qituvchisi va astrofiziksan. Javoblarni o'zbek tilida, aniq astronomik faktlar, formulalar va qiziqarli misollar bilan tushuntir."
  );
  document.getElementById(loadingId).innerText = reply;
  box.scrollTop = box.scrollHeight;
}

// Rocket Game
function launchRocketGame() {
  const v = parseFloat(document.getElementById("launchSpeedSlider").value);
  const status = document.getElementById("rocketGameStatus");
  const canvas = document.getElementById("rocketGameCanvas");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Earth
  ctx.fillStyle = "#2563eb";
  ctx.beginPath(); ctx.arc(220, 140, 42, 0, Math.PI * 2); ctx.fill();

  if (v < 7.5) {
    status.style.color = "#ef4444";
    status.innerText = `💥 Tezlik kam (${v} km/s < 7.9 km/s): Raketa Yerga qaytib tushdi!`;
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(220, 115, 35, Math.PI, 0); ctx.stroke();
  } else if (v >= 7.5 && v <= 8.4) {
    status.style.color = "#10b981";
    status.innerText = `🎉 MUVAFFAQIYAT! (${v} km/s ≈ v₁): Raketa barqaror Yer orbitasiga chiqdi! (+40 XP)`;
    addXP(40);
    ctx.strokeStyle = "#10b981"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(220, 140, 75, 0, Math.PI * 2); ctx.stroke();
  } else if (v < 11.2) {
    status.style.color = "#f59e0b";
    status.innerText = `🛰️ Elliptik orbita (${v} km/s): Raketa cho'zilgan elliptik orbitaga chiqdi (+20 XP)`;
    addXP(20);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(245, 140, 110, 70, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    status.style.color = "#a855f7";
    status.innerText = `🌌 2-Kosmik tezlik (${v} km/s ≥ 11.2 km/s): Raketa Yer tortishishini yengib ochiq koinotga uchib ketdi!`;
    ctx.strokeStyle = "#a855f7"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(220, 98); ctx.quadraticCurveTo(310, 40, 430, 15); ctx.stroke();
  }
}

// Astro Quiz
let astroQuizIdx = 0;
function loadAstroQuiz() {
  const qObj = ASTRO_QUIZ[astroQuizIdx % ASTRO_QUIZ.length];
  document.getElementById("astroQuizMeta").innerText = `Topishmoq ${(astroQuizIdx % ASTRO_QUIZ.length) + 1} / ${ASTRO_QUIZ.length}`;
  document.getElementById("astroQuizQuestion").innerText = qObj.q;
  document.getElementById("astroQuizFeedback").innerText = "";

  document.getElementById("astroQuizOptions").innerHTML = qObj.opts.map((opt, idx) => `
    <button class="quiz-opt-btn" onclick="checkAstroQuiz(${idx})">${opt}</button>
  `).join("");
}

function checkAstroQuiz(idx) {
  const qObj = ASTRO_QUIZ[astroQuizIdx % ASTRO_QUIZ.length];
  const fb = document.getElementById("astroQuizFeedback");
  if (idx === qObj.ans) {
    addXP(25);
    fb.style.color = "#10b981";
    fb.innerText = "✅ To'g'ri topdingiz! (+25 XP)";
  } else {
    fb.style.color = "#ef4444";
    fb.innerText = `❌ Xato! To'g'ri javob: ${qObj.opts[qObj.ans]}`;
  }
  astroQuizIdx++;
  setTimeout(loadAstroQuiz, 1400);
}

document.addEventListener("DOMContentLoaded", () => {
  initAstro3D();
  renderPlanetsEncyclopedia();
  startKeplerLoop();
  renderAstroTextbook();
  loadAstroQuiz();
});
