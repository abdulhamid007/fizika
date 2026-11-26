// ==========================================
// 1. TAKTIL 3D MAGNIT VA SOLENOID SIMULYATORI
// ==========================================
let magScene, magCamera, magRenderer, magControls;
let magnetA, magnetB, solenoidGroup, fieldLinesGroup, compassGroup;
let magnetMode = "bars";
let polA = 1; // +1: N o'ngda, -1: S o'ngda
let polB = 1; // +1: S chapda (tortishish), -1: N chapda (itarilish)
let draggingMagnet = null;
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);

function createBarMagnetMesh(labelLeft, labelRight, colorLeft, colorRight) {
  const group = new THREE.Group();
  const geoHalf = new THREE.BoxGeometry(1.4, 0.7, 0.9);
  const matLeft = new THREE.MeshStandardMaterial({ color: colorLeft, metalness: 0.55, roughness: 0.28 });
  const matRight = new THREE.MeshStandardMaterial({ color: colorRight, metalness: 0.55, roughness: 0.28 });

  const leftMesh = new THREE.Mesh(geoHalf, matLeft);
  leftMesh.position.x = -0.7;
  leftMesh.castShadow = true;

  const rightMesh = new THREE.Mesh(geoHalf, matRight);
  rightMesh.position.x = 0.7;
  rightMesh.castShadow = true;

  // Pole labels using canvas texture
  const makeLabel = (txt) => {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 76px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, 64, 68);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), mat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0.36;
    return plane;
  };

  const lblL = makeLabel(labelLeft);
  lblL.position.x = -0.7;
  const lblR = makeLabel(labelRight);
  lblR.position.x = 0.7;

  group.add(leftMesh, rightMesh, lblL, lblR);
  return group;
}

function initMagnet3D() {
  const container = document.getElementById("magnet3DContainer");
  if (!container) return;

  magScene = new THREE.Scene();
  magScene.background = new THREE.Color(0x060b16);

  magCamera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  magCamera.position.set(0, 6.5, 8.5);

  magRenderer = new THREE.WebGLRenderer({ antialias: true });
  magRenderer.setSize(container.clientWidth, container.clientHeight);
  magRenderer.shadowMap.enabled = true;
  container.appendChild(magRenderer.domElement);

  magControls = new THREE.OrbitControls(magCamera, magRenderer.domElement);
  magControls.enableDamping = true;
  magControls.maxPolarAngle = Math.PI / 2.1;

  // Lights
  const amb = new THREE.AmbientLight(0xffffff, 0.65);
  const dir = new THREE.DirectionalLight(0xffffff, 1.1);
  dir.position.set(5, 10, 6);
  dir.castShadow = true;
  magScene.add(amb, dir);

  // Lab Table Grid
  const tableGeo = new THREE.PlaneGeometry(22, 16);
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  magScene.add(table);

  const grid = new THREE.GridHelper(20, 20, 0x334155, 0x1e293b);
  grid.position.y = 0.01;
  magScene.add(grid);

  rebuildMagnets();
  buildCompasses();
  buildSolenoid();
  updateMagnetParams();

  // Drag & Drop Events
  const dom = magRenderer.domElement;
  dom.addEventListener("pointerdown", (e) => {
    if (magnetMode !== "bars") return;
    const rect = dom.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, magCamera);

    const hitsA = raycaster.intersectObjects(magnetA.children, true);
    const hitsB = raycaster.intersectObjects(magnetB.children, true);
    if (hitsA.length > 0) {
      draggingMagnet = magnetA;
      magControls.enabled = false;
    } else if (hitsB.length > 0) {
      draggingMagnet = magnetB;
      magControls.enabled = false;
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (!draggingMagnet) return;
    const rect = dom.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, magCamera);
    const targetPt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(dragPlane, targetPt)) {
      draggingMagnet.position.x = Math.max(-6.5, Math.min(6.5, targetPt.x));
      draggingMagnet.position.z = Math.max(-4.5, Math.min(4.5, targetPt.z));
      updateMagnetParams();
    }
  });

  window.addEventListener("pointerup", () => {
    if (draggingMagnet) {
      draggingMagnet = null;
      magControls.enabled = true;
    }
  });

  window.addEventListener("resize", () => {
    if (!container.clientWidth) return;
    magCamera.aspect = container.clientWidth / container.clientHeight;
    magCamera.updateProjectionMatrix();
    magRenderer.setSize(container.clientWidth, container.clientHeight);
  });

  animateMagnet3D();
}

function rebuildMagnets() {
  const posA = magnetA ? magnetA.position.clone() : new THREE.Vector3(-2.6, 0.36, 0);
  const posB = magnetB ? magnetB.position.clone() : new THREE.Vector3(2.6, 0.36, 0);
  if (magnetA) magScene.remove(magnetA);
  if (magnetB) magScene.remove(magnetB);

  // polA === 1 => S chapda (ko'k), N o'ngda (qizil)
  magnetA = polA === 1
    ? createBarMagnetMesh("S", "N", 0x2563eb, 0xdc2626)
    : createBarMagnetMesh("N", "S", 0xdc2626, 0x2563eb);
  magnetA.position.copy(posA);

  // polB === 1 => S chapda (ko'k), N o'ngda (qizil)
  magnetB = polB === 1
    ? createBarMagnetMesh("S", "N", 0x2563eb, 0xdc2626)
    : createBarMagnetMesh("N", "S", 0xdc2626, 0x2563eb);
  magnetB.position.copy(posB);

  magScene.add(magnetA, magnetB);
}

function flipMagnet(which) {
  if (which === "A") polA *= -1;
  else polB *= -1;
  rebuildMagnets();
  updateMagnetParams();
}

function resetMagnets() {
  polA = 1; polB = 1;
  rebuildMagnets();
  magnetA.position.set(-2.6, 0.36, 0);
  magnetB.position.set(2.6, 0.36, 0);
  updateMagnetParams();
}

function buildCompasses() {
  compassGroup = new THREE.Group();
  for (let x = -6; x <= 6; x += 2) {
    for (let z = -4; z <= 4; z += 2) {
      const cGroup = new THREE.Group();
      cGroup.position.set(x, 0.08, z);
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      const needleN = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.2, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      needleN.rotation.z = -Math.PI / 2;
      needleN.position.set(0.1, 0.05, 0);

      const needleS = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.2, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      needleS.rotation.z = Math.PI / 2;
      needleS.position.set(-0.1, 0.05, 0);

      cGroup.add(base, needleN, needleS);
      compassGroup.add(cGroup);
    }
  }
  magScene.add(compassGroup);
}

function buildSolenoid() {
  solenoidGroup = new THREE.Group();
  solenoidGroup.visible = false;
  magScene.add(solenoidGroup);
}

function updateSolenoidParams() {
  const I = parseFloat(document.getElementById("solCurrent").value);
  const N = parseInt(document.getElementById("solTurns").value, 10);
  const hasCore = document.getElementById("solIronCore").checked;
  document.getElementById("solCurrentVal").innerText = I.toFixed(1);
  document.getElementById("solTurnsVal").innerText = N;

  while (solenoidGroup.children.length) solenoidGroup.remove(solenoidGroup.children[0]);

  if (hasCore) {
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 5.2, 24),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.2 })
    );
    core.rotation.z = Math.PI / 2;
    core.position.y = 0.8;
    solenoidGroup.add(core);
  }

  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25 });
  for (let i = 0; i < N; i++) {
    const x = -2.2 + (i / (N - 1)) * 4.4;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.06, 12, 32), copperMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, 0.8, 0);
    solenoidGroup.add(ring);
  }

  const mu = hasCore ? 400 : 1;
  const B_mT = (4 * Math.PI * 1e-7 * mu * (N / 0.2) * Math.abs(I) * 1000).toFixed(1);
  const poleDir = I >= 0 ? "O'ng tomon: N qutb | Chap tomon: S qutb" : "Chap tomon: N qutb | O'ng tomon: S qutb";
  document.getElementById("solenoidBReadout").innerText = `B = ${B_mT} mT (${poleDir})`;
}

function setMagnetMode(mode) {
  magnetMode = mode;
  document.getElementById("btnModeBars").classList.toggle("active", mode === "bars");
  document.getElementById("btnModeSolenoid").classList.toggle("active", mode === "solenoid");
  document.getElementById("barsControls").style.display = mode === "bars" ? "block" : "none";
  document.getElementById("solenoidControls").style.display = mode === "solenoid" ? "block" : "none";

  magnetA.visible = mode === "bars";
  magnetB.visible = mode === "bars";
  if (fieldLinesGroup) fieldLinesGroup.visible = mode === "bars";
  compassGroup.visible = mode === "bars";
  solenoidGroup.visible = mode === "solenoid";
  if (mode === "solenoid") updateSolenoidParams();
}

function updateMagnetParams() {
  if (!magnetA || !magnetB) return;
  const B = parseFloat(document.getElementById("magStrength").value);
  const showLines = document.getElementById("showFieldLines").checked;
  const showComp = document.getElementById("showCompasses").checked;
  document.getElementById("magStrengthVal").innerText = B.toFixed(1);

  if (fieldLinesGroup) magScene.remove(fieldLinesGroup);
  fieldLinesGroup = new THREE.Group();
  fieldLinesGroup.visible = showLines && magnetMode === "bars";

  // Poles world positions
  const nA = new THREE.Vector3(magnetA.position.x + 1.3 * polA, 0.36, magnetA.position.z);
  const sA = new THREE.Vector3(magnetA.position.x - 1.3 * polA, 0.36, magnetA.position.z);
  const sB = new THREE.Vector3(magnetB.position.x - 1.3 * polB, 0.36, magnetB.position.z);
  const nB = new THREE.Vector3(magnetB.position.x + 1.3 * polB, 0.36, magnetB.position.z);

  const drawArc = (p1, p2, archY, archZ, colorHex) => {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid.y += archY;
    mid.z += archZ;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const pts = curve.getPoints(28);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72 });
    fieldLinesGroup.add(new THREE.Line(geo, mat));
  };

  // Internal & external field lines
  [-0.9, -0.45, 0, 0.45, 0.9].forEach(zOff => {
    drawArc(nA, sA, 0.55 + Math.abs(zOff)*0.4, zOff * 1.4, 0x38bdf8);
    drawArc(nB, sB, 0.55 + Math.abs(zOff)*0.4, zOff * 1.4, 0x38bdf8);
    if (nA.distanceTo(sB) < 5.5) {
      drawArc(nA, sB, 0.25 + Math.abs(zOff)*0.3, zOff * 0.8, 0xfbbf24);
    }
  });
  magScene.add(fieldLinesGroup);

  // Update compass needles using dipole vector approximation
  compassGroup.visible = showComp && magnetMode === "bars";
  const poles = [
    { pos: nA, q: B }, { pos: sA, q: -B },
    { pos: nB, q: B }, { pos: sB, q: -B }
  ];
  compassGroup.children.forEach(c => {
    let bx = 0, bz = 0;
    poles.forEach(p => {
      const dx = c.position.x - p.pos.x;
      const dz = c.position.z - p.pos.z;
      const r2 = Math.max(0.3, dx*dx + dz*dz);
      const r3 = Math.pow(r2, 1.5);
      bx += (p.q * dx) / r3;
      bz += (p.q * dz) / r3;
    });
    c.rotation.y = Math.atan2(-bz, bx);
  });

  // Force calculation between facing poles
  const dist = Math.max(1.2, magnetA.position.distanceTo(magnetB.position));
  const sameFacing = (polA !== polB);
  const forceN = ((B * B * 18) / (dist * dist)).toFixed(2);
  const readout = document.getElementById("magnetForceReadout");
  if (readout) {
    readout.innerHTML = sameFacing
      ? `🔴 <strong>ITARILISH KUCHI:</strong> Bir xil qutblar ro'para! Kuch F ≈ ${forceN} N (Masofa: ${dist.toFixed(2)} m)`
      : `🟢 <strong>TORTISHISH KUCHI:</strong> Qarama-qarshi qutblar (N ↔ S)! Kuch F ≈ ${forceN} N (Masofa: ${dist.toFixed(2)} m)`;
  }
}

function animateMagnet3D() {
  requestAnimationFrame(animateMagnet3D);
  if (magControls) magControls.update();
  // Subtle magnetic attraction/repulsion drift when not dragging
  if (!draggingMagnet && magnetMode === "bars" && magnetA && magnetB) {
    const dx = magnetB.position.x - magnetA.position.x;
    const dz = magnetB.position.z - magnetA.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 2.95 && dist < 5.2) {
      const attract = (polA === polB) ? 1 : -1;
      const step = 0.004 * attract;
      magnetA.position.x += (dx / dist) * step;
      magnetB.position.x -= (dx / dist) * step;
      updateMagnetParams();
    }
  }
  if (magRenderer && magScene && magCamera) magRenderer.render(magScene, magCamera);
}

// ==========================================
// 2. 7 TA JONLI FIZIKA ANIMATSIYASI
// ==========================================
let currentPhysSim = "thomson";
let simParams = {
  thomson: { L: 0.2, C: 50 },
  photo: { freq: 7.5, work: 2.1 },
  lens: { F: 120, d: 240 },
  radio: { T: 3.0 },
  pendulum: { l: 1.5, g: 9.8 },
  gas: { V: 2.0, T: 300 },
  ohm: { U: 12, R: 6 }
};

function selectPhysSim(type, btn) {
  currentPhysSim = type;
  document.querySelectorAll(".sim-pill").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderSimSliders();
}

function renderSimSliders() {
  const box = document.getElementById("simSlidersContainer");
  if (!box) return;
  const p = simParams[currentPhysSim];
  let html = "";

  if (currentPhysSim === "thomson") {
    html = `
      <div class="control-group"><label>Induktivlik (L): <strong>${p.L} Gn</strong></label>
      <input type="range" min="0.05" max="1.0" step="0.05" value="${p.L}" oninput="simParams.thomson.L=+this.value;renderSimSliders()"></div>
      <div class="control-group"><label>Sig'im (C): <strong>${p.C} mkF</strong></label>
      <input type="range" min="10" max="200" step="10" value="${p.C}" oninput="simParams.thomson.C=+this.value;renderSimSliders()"></div>`;
  } else if (currentPhysSim === "photo") {
    html = `
      <div class="control-group"><label>Yorug'lik chastotasi (ν): <strong>${p.freq} × 10¹⁴ Hz</strong></label>
      <input type="range" min="3.0" max="12.0" step="0.5" value="${p.freq}" oninput="simParams.photo.freq=+this.value;renderSimSliders()"></div>
      <div class="control-group"><label>Chiqish ishi (A): <strong>${p.work} eV</strong></label>
      <input type="range" min="1.5" max="4.5" step="0.2" value="${p.work}" oninput="simParams.photo.work=+this.value;renderSimSliders()"></div>`;
  } else if (currentPhysSim === "lens") {
    html = `
      <div class="control-group"><label>Fokus masofasi (F): <strong>${p.F} mm</strong></label>
      <input type="range" min="60" max="180" step="10" value="${p.F}" oninput="simParams.lens.F=+this.value;renderSimSliders()"></div>
      <div class="control-group"><label>Buyum masofasi (d): <strong>${p.d} mm</strong></label>
      <input type="range" min="130" max="360" step="10" value="${p.d}" oninput="simParams.lens.d=+this.value;renderSimSliders()"></div>`;
  } else if (currentPhysSim === "radio") {
    html = `
      <div class="control-group"><label>Yarim yemirilish davri (T₁/₂): <strong>${p.T} s</strong></label>
      <input type="range" min="1.0" max="8.0" step="0.5" value="${p.T}" oninput="simParams.radio.T=+this.value;renderSimSliders()"></div>`;
  } else if (currentPhysSim === "pendulum") {
    html = `
      <div class="control-group"><label>Ip uzunligi (l): <strong>${p.l} m</strong></label>
      <input type="range" min="0.5" max="3.0" step="0.1" value="${p.l}" oninput="simParams.pendulum.l=+this.value;renderSimSliders()"></div>
      <div class="control-group"><label>Erkin tushish tezlanishi (g): <strong>${p.g} m/s²</strong></label>
      <input type="range" min="1.6" max="24.8" step="0.2" value="${p.g}" oninput="simParams.pendulum.g=+this.value;renderSimSliders()"></div>`;
  } else if (currentPhysSim === "gas") {
    html = `
      <div class="control-group"><label>Gaz hajmi (V): <strong>${p.V} L</strong></label>
      <input type="range" min="1.0" max="5.0" step="0.2" value="${p.V}" oninput="simParams.gas.V=+this.value;renderSimSliders()"></div>
      <div class="control-group"><label>Temperatura (T): <strong>${p.T} K</strong></label>
      <input type="range" min="200" max="600" step="20" value="${p.T}" oninput="simParams.gas.T=+this.value;renderSimSliders()"></div>`;
  } else if (currentPhysSim === "ohm") {
    html = `
      <div class="control-group"><label>Kuchlanish (U): <strong>${p.U} V</strong></label>
      <input type="range" min="2" max="24" step="1" value="${p.U}" oninput="simParams.ohm.U=+this.value;renderSimSliders()"></div>
      <div class="control-group"><label>Qarshilik (R): <strong>${p.R} Ω</strong></label>
      <input type="range" min="2" max="20" step="1" value="${p.R}" oninput="simParams.ohm.R=+this.value;renderSimSliders()"></div>`;
  }
  box.innerHTML = html;
}

function startPhysicsCanvasLoop() {
  const canvas = document.getElementById("physicsAnimCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let t0 = performance.now();

  function draw(now) {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#050914";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const titleEl = document.getElementById("simTitle");
    const eqEl = document.getElementById("simFormula");
    const resEl = document.getElementById("simResult");

    if (currentPhysSim === "thomson") {
      const { L, C } = simParams.thomson;
      const T = 2 * Math.PI * Math.sqrt(L * C * 1e-6);
      const omega = 2.5 / Math.sqrt(L * (C / 50));
      const q = Math.cos(omega * t);

      titleEl.innerText = "Tomson Tebranish Konturi (LC)";
      eqEl.innerText = "T = 2π · √(L · C)";
      resEl.innerText = `T = ${(T * 1000).toFixed(1)} ms | Chastota ν = ${(1 / T).toFixed(1)} Hz`;

      // Draw Capacitor & Inductor
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4;
      ctx.strokeRect(220, 120, 380, 220);

      // Capacitor plates
      ctx.fillStyle = "#050914"; ctx.fillRect(200, 200, 40, 60);
      ctx.strokeStyle = q > 0 ? "#ef4444" : "#3b82f6";
      ctx.beginPath(); ctx.moveTo(190, 215); ctx.lineTo(250, 215); ctx.stroke();
      ctx.strokeStyle = q > 0 ? "#3b82f6" : "#ef4444";
      ctx.beginPath(); ctx.moveTo(190, 245); ctx.lineTo(250, 245); ctx.stroke();

      // Electric field bars inside capacitor
      ctx.fillStyle = `rgba(56, 189, 248, ${Math.abs(q) * 0.6})`;
      ctx.fillRect(195, 218, 50, 24);

      // Inductor coil on right
      ctx.fillStyle = "#050914"; ctx.fillRect(580, 170, 40, 120);
      ctx.strokeStyle = "#f59e0b";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(600, 185 + i * 22, 14, -Math.PI/2, Math.PI/2);
        ctx.stroke();
      }
      ctx.fillStyle = "#e2e8f0"; ctx.font = "15px Inter";
      ctx.fillText(`Kondensator energiyasi: ${(q*q*100).toFixed(0)}%`, 130, 100);
      ctx.fillText(`G'altak magnit energiyasi: ${((1-q*q)*100).toFixed(0)}%`, 490, 100);
    }

    else if (currentPhysSim === "photo") {
      const { freq, work } = simParams.photo;
      const E_photon = +(0.4135 * freq).toFixed(2);
      const Ek = Math.max(0, +(E_photon - work).toFixed(2));
      titleEl.innerText = "Fotoeffekt Hodisasi (Eynshteyn Qonuni)";
      eqEl.innerText = "hν = A_chiq + E_k(max)";
      resEl.innerText = `Foton energiyasi: ${E_photon} eV | Chiqish ishi: ${work} eV | E_k = ${Ek} eV`;

      // Metal plate
      ctx.fillStyle = "#475569";
      ctx.fillRect(140, 110, 36, 260);
      ctx.fillStyle = "#fff"; ctx.fillText("Katod (Metall)", 115, 95);

      // Incoming photons
      ctx.strokeStyle = "#a855f7"; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const shift = ((t * 180 + i * 70) % 240);
        const px = 380 - shift;
        const py = 140 + i * 55 + shift * 0.25;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 25, py - 8); ctx.stroke();
      }

      // Emitted electrons if E_photon > work
      if (Ek > 0) {
        const speed = 90 + Ek * 95;
        for (let i = 0; i < 5; i++) {
          const ex = 185 + ((t * speed + i * 95) % 480);
          const ey = 145 + i * 48;
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath(); ctx.arc(ex, ey, 7, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillStyle = "#ef4444"; ctx.font = "bold 16px Inter";
        ctx.fillText("Foton energiyasi yetarli emas (hν < A_chiq) — Elektronlar uchib chiqmaydi!", 220, 240);
      }
    }

    else if (currentPhysSim === "lens") {
      const { F, d } = simParams.lens;
      const f = (F * d) / (d - F);
      const cx = 410, cy = 240;
      titleEl.innerText = "Yig'uvchi Yupqa Linza Formulasi";
      eqEl.innerText = "1 / F = 1 / d + 1 / f";
      resEl.innerText = `F = ${F} mm | d = ${d} mm | Tasvir masofasi f = ${f.toFixed(1)} mm`;

      // Optical axis
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(780, cy); ctx.stroke();

      // Lens
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, 80); ctx.lineTo(cx, 400); ctx.stroke();

      // Object arrow
      const ox = cx - d;
      const oh = 70;
      ctx.strokeStyle = "#10b981"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ox, cy); ctx.lineTo(ox, cy - oh); ctx.stroke();

      // Image arrow
      const ix = cx + f;
      const ih = oh * (f / d);
      ctx.strokeStyle = "#f59e0b";
      ctx.beginPath(); ctx.moveTo(ix, cy); ctx.lineTo(ix, cy + ih); ctx.stroke();

      // Rays
      ctx.strokeStyle = "rgba(251, 191, 36, 0.7)"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, cy - oh); ctx.lineTo(cx, cy - oh); ctx.lineTo(ix, cy + ih);
      ctx.moveTo(ox, cy - oh); ctx.lineTo(ix, cy + ih);
      ctx.stroke();
    }

    else if (currentPhysSim === "radio") {
      const { T } = simParams.radio;
      const cycle = t % (T * 4);
      const remaining = Math.pow(0.5, cycle / T);
      titleEl.innerText = "Radioaktiv Yemirilish Qonuni";
      eqEl.innerText = "N(t) = N₀ · 2^(-t / T₁/₂)";
      resEl.innerText = `Vaqt: ${cycle.toFixed(1)} s | Qolgan yadrolar: ${(remaining * 100).toFixed(1)}%`;

      const total = 100;
      const alive = Math.round(total * remaining);
      for (let i = 0; i < total; i++) {
        const col = i % 10;
        const row = Math.floor(i / 10);
        ctx.fillStyle = i < alive ? "#10b981" : "#334155";
        ctx.beginPath();
        ctx.arc(250 + col * 34, 95 + row * 30, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    else if (currentPhysSim === "pendulum") {
      const { l, g } = simParams.pendulum;
      const T = 2 * Math.PI * Math.sqrt(l / g);
      const omega = (2 * Math.PI) / T;
      const angle = 0.45 * Math.cos(omega * t);
      const px = 410, py = 70, lenPx = 110 + l * 75;
      const bx = px + lenPx * Math.sin(angle);
      const by = py + lenPx * Math.cos(angle);

      titleEl.innerText = "Matematik Mayatnik Tebranishlari";
      eqEl.innerText = "T = 2π · √(l / g)";
      resEl.innerText = `Tebranish davri: T = ${T.toFixed(2)} s | Chastota: ${(1/T).toFixed(2)} Hz`;

      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(bx, by, 22, 0, Math.PI * 2); ctx.fill();
    }

    else if (currentPhysSim === "gas") {
      const { V, T } = simParams.gas;
      const P = ((8.31 * T) / V).toFixed(0);
      titleEl.innerText = "Ideal Gaz Holat Tenglamasi (Mendeleyev–Klapeyron)";
      eqEl.innerText = "P · V = ν · R · T";
      resEl.innerText = `Bosim: P = ${P} Pa | Hajm: V = ${V} L | Temperatura: T = ${T} K`;

      const boxW = 140 + V * 75;
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4;
      ctx.strokeRect(200, 120, boxW, 240);
      const speed = Math.sqrt(T / 150) * 90;
      ctx.fillStyle = "#f59e0b";
      for (let i = 0; i < 28; i++) {
        const mx = 212 + Math.abs(Math.sin(t * (1 + i*0.1) * (speed/120) + i)) * (boxW - 24);
        const my = 132 + Math.abs(Math.cos(t * (1.2 + i*0.07) * (speed/120) + i*2)) * 216;
        ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2); ctx.fill();
      }
    }

    else if (currentPhysSim === "ohm") {
      const { U, R } = simParams.ohm;
      const I = (U / R).toFixed(2);
      titleEl.innerText = "Zanjirning Bir Qismi Uchun Om Qonuni";
      eqEl.innerText = "I = U / R";
      resEl.innerText = `Tok kuchi: I = ${I} A | Kuchlanish: U = ${U} V | Qarshilik: R = ${R} Ω`;

      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4;
      ctx.strokeRect(220, 120, 380, 220);
      ctx.fillStyle = "#ef4444";
      for (let i = 0; i < 12; i++) {
        const pos = ((t * I * 65 + i * 100) % 1200);
        let ex = 220, ey = 120;
        if (pos < 380) { ex = 220 + pos; ey = 120; }
        else if (pos < 600) { ex = 600; ey = 120 + (pos - 380); }
        else if (pos < 980) { ex = 600 - (pos - 600); ey = 340; }
        else { ex = 220; ey = 340 - (pos - 980); }
        ctx.beginPath(); ctx.arc(ex, ey, 6, 0, Math.PI * 2); ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

// ==========================================
// 3. 11-SINF DARSLIK, AI CHAT VA VIKTORINA
// ==========================================
function renderPhysicsTextbook() {
  const container = document.getElementById("physicsChaptersList");
  if (!container) return;
  container.innerHTML = PHYSICS_CHAPTERS.map(ch => `
    <div class="chapter-card">
      <h3>${ch.title}</h3>
      <ul class="topic-list">${ch.topics.map(t => `<li>${t}</li>`).join("")}</ul>
      <div class="formula-tags">${ch.formulas.map(f => `<span class="f-tag">${f}</span>`).join("")}</div>
      <button class="btn-secondary" onclick="askQuickPhys('${ch.title} bo‘yicha qisqa va tushunarli konspekt hamda 1 ta namuna masala yechib bering.')">🤖 AI Konspekt Olish</button>
    </div>
  `).join("");
}

function askQuickPhys(q) {
  switchTab("tab-ai");
  document.getElementById("physChatInput").value = q;
  sendPhysChat();
}

async function sendPhysChat() {
  const input = document.getElementById("physChatInput");
  const box = document.getElementById("physChatBox");
  const text = input.value.trim();
  if (!text) return;

  box.innerHTML += `<div class="msg user-msg">${text}</div>`;
  input.value = "";
  const loadingId = "load_" + Date.now();
  box.innerHTML += `<div class="msg ai-msg" id="${loadingId}">⏳ AI Fizika ustozi hisoblamoqda...</div>`;
  box.scrollTop = box.scrollHeight;

  const reply = await callGeminiAI(
    text,
    "Sen O'zbekiston maktablarining 10-11-sinf Fizika o'qituvchisisisan. Javoblarni o'zbek tilida, aniq formulalar, SI birliklari va qadam-baqadam tushuntirish bilan ber."
  );
  document.getElementById(loadingId).innerText = reply;
  box.scrollTop = box.scrollHeight;
}

let physQuizIdx = 0, physStreak = 0;
function loadPhysQuiz() {
  const qObj = PHYSICS_QUIZ[physQuizIdx % PHYSICS_QUIZ.length];
  document.getElementById("physQuizMeta").innerText = `Savol ${(physQuizIdx % PHYSICS_QUIZ.length) + 1} / ${PHYSICS_QUIZ.length} • Joriy seriya: ${physStreak}`;
  document.getElementById("physQuizQuestion").innerText = qObj.q;
  document.getElementById("physQuizFeedback").innerText = "";

  const optsBox = document.getElementById("physQuizOptions");
  optsBox.innerHTML = qObj.opts.map((opt, idx) => `
    <button class="quiz-opt-btn" onclick="checkPhysQuiz(${idx})">${opt}</button>
  `).join("");
}

function checkPhysQuiz(idx) {
  const qObj = PHYSICS_QUIZ[physQuizIdx % PHYSICS_QUIZ.length];
  const fb = document.getElementById("physQuizFeedback");
  if (idx === qObj.ans) {
    physStreak++;
    addXP(25);
    fb.style.color = "#10b981";
    fb.innerText = "✅ Barakalla! To'g'ri javob (+25 XP)";
  } else {
    physStreak = 0;
    fb.style.color = "#ef4444";
    fb.innerText = `❌ Noto'g'ri. To'g'ri javob: ${qObj.opts[qObj.ans]}`;
  }
  physQuizIdx++;
  setTimeout(loadPhysQuiz, 1400);
}

document.addEventListener("DOMContentLoaded", () => {
  initMagnet3D();
  renderSimSliders();
  startPhysicsCanvasLoop();
  renderPhysicsTextbook();
  loadPhysQuiz();
});
