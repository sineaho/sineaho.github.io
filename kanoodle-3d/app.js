/**
 * CineAHO Kanoodle 3D - Three.js 3D Puzzle Engine & Acoustic Plate Shake Physics
 */

// 12 Distinct Kanoodle Pieces (Total 55 spheres = 11x5 board)
const KANOODLE_PIECES = [
  { id: 0,  code: 'L5', name: '빨강 L5', color: '#ef4444', cells: [[0,0],[0,1],[0,2],[0,3],[1,3]] },
  { id: 1,  code: 'Y',  name: '주황 Y',  color: '#f97316', cells: [[0,0],[0,1],[0,2],[0,3],[1,1]] },
  { id: 2,  code: 'P',  name: '분홍 P',  color: '#ec4899', cells: [[0,0],[1,0],[0,1],[1,1],[0,2]] },
  { id: 3,  code: 'U',  name: '노랑 U',  color: '#eab308', cells: [[0,0],[2,0],[0,1],[1,1],[2,1]] },
  { id: 4,  code: 'V5', name: '연두 V5', color: '#84cc16', cells: [[0,0],[0,1],[0,2],[1,2],[2,2]] },
  { id: 5,  code: 'W',  name: '초록 W',  color: '#10b981', cells: [[0,0],[0,1],[1,1],[1,2],[2,2]] },
  { id: 6,  code: 'N',  name: '민트 N',  color: '#06b6d4', cells: [[0,0],[0,1],[1,1],[1,2],[1,3]] },
  { id: 7,  code: 'X',  name: '파랑 X',  color: '#3b82f6', cells: [[1,0],[0,1],[1,1],[2,1],[1,2]] },
  { id: 8,  code: 'I4', name: '보라 I4', color: '#a855f7', cells: [[0,0],[1,0],[2,0],[3,0]] },
  { id: 9,  code: 'L4', name: '체리 L4', color: '#f43f5e', cells: [[0,0],[0,1],[0,2],[1,2]] },
  { id: 10, code: 'O4', name: '골드 O4', color: '#f59e0b', cells: [[0,0],[1,0],[0,1],[1,1]] },
  { id: 11, code: 'V3', name: '실버 V3', color: '#e2e8f0', cells: [[0,0],[0,1],[1,1]] }
];

// Verified 11x5 Solutions (each number corresponds to KANOODLE_PIECES index 0..11)
const VERIFIED_SOLUTIONS = [
  [[6,6,0,0,0,0,2,2,2,10,10],[8,6,6,6,7,0,2,2,1,10,10],[8,9,5,7,7,7,11,4,1,3,3],[8,9,5,5,7,11,11,4,1,1,3],[8,9,9,5,5,4,4,4,1,3,3]],
  [[6,6,0,0,0,0,2,2,2,10,10],[8,6,6,6,7,0,2,2,1,10,10],[8,4,11,7,7,7,5,9,1,3,3],[8,4,11,11,7,5,5,9,1,1,3],[8,4,4,4,5,5,9,9,1,3,3]],
  [[6,6,0,0,0,0,2,2,2,10,10],[8,6,6,6,9,0,2,2,5,10,10],[8,3,3,7,9,9,9,5,5,11,4],[8,3,7,7,7,1,5,5,11,11,4],[8,3,3,7,1,1,1,1,4,4,4]],
  [[6,6,0,0,0,0,2,2,2,10,10],[5,6,6,6,1,0,7,2,2,10,10],[5,5,3,3,1,7,7,7,4,4,4],[11,5,5,3,1,1,7,9,9,9,4],[11,11,3,3,1,8,8,8,8,9,4]],
  [[6,6,0,0,0,0,2,2,1,3,3],[8,6,6,6,7,0,2,2,1,1,3],[8,9,5,7,7,7,2,4,1,3,3],[8,9,5,5,7,10,10,4,1,11,11],[8,9,9,5,5,10,10,4,4,4,11]],
  [[6,6,0,0,0,0,2,2,4,4,4],[1,6,6,6,7,0,2,2,4,9,9],[1,1,5,7,7,7,2,3,4,3,9],[1,11,5,5,7,10,10,3,3,3,9],[1,11,11,5,5,10,10,8,8,8,8]]
];

// 15 Curated Levels with Locked Pieces
const LEVELS = [
  { id: 1,  diff: '입문', solIdx: 0, locked: [0, 2, 6, 8, 9, 10, 5, 7, 1] },
  { id: 2,  diff: '입문', solIdx: 1, locked: [0, 2, 6, 8, 4, 7, 5, 11] },
  { id: 3,  diff: '입문', solIdx: 2, locked: [0, 2, 6, 8, 3, 9, 5, 7] },
  { id: 4,  diff: '보통', solIdx: 3, locked: [0, 2, 6, 5, 1, 7] },
  { id: 5,  diff: '보통', solIdx: 4, locked: [0, 2, 6, 8, 9, 5] },
  { id: 6,  diff: '보통', solIdx: 5, locked: [0, 2, 6, 1, 7, 4] },
  { id: 7,  diff: '보통', solIdx: 0, locked: [6, 8, 9, 5, 7, 4] },
  { id: 8,  diff: '어려움', solIdx: 1, locked: [0, 7, 5, 9, 3] },
  { id: 9,  diff: '어려움', solIdx: 2, locked: [6, 3, 7, 1, 4] },
  { id: 10, diff: '어려움', solIdx: 3, locked: [5, 3, 1, 8] },
  { id: 11, diff: '어려움', solIdx: 4, locked: [8, 9, 7, 10] },
  { id: 12, diff: '마스터', solIdx: 5, locked: [1, 7, 10] },
  { id: 13, diff: '마스터', solIdx: 0, locked: [7, 11, 4] },
  { id: 14, diff: '마스터', solIdx: 2, locked: [9, 5] },
  { id: 15, diff: '마스터', solIdx: 4, locked: [7, 1] }
];

const BOARD_W = 11;
const BOARD_H = 5;
const CELL_SIZE = 1.05;
const SPHERE_RADIUS = 0.44;

// Web Audio API Sound Engine (including Realistic Plastic Beads Rattle Sound when Shaking!)
const SoundEngine = {
  ctx: null,
  enabled: true,
  lastRattleTime: 0,

  init() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        console.warn('Web Audio not supported:', e);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  play(type) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === 'snap') {
      // Crisp plastic click-snap into tray socket
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(980, t + 0.05);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.start(t);
      osc.stop(t + 0.08);
    } else if (type === 'remove') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.07);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.start(t);
      osc.stop(t + 0.08);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.linearRampToValueAtTime(110, t + 0.12);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.start(t);
      osc.stop(t + 0.14);
    } else if (type === 'rotate') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.exponentialRampToValueAtTime(760, t + 0.04);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.start(t);
      osc.stop(t + 0.05);
    } else if (type === 'spill') {
      // Cascading rattle when pieces spill out after vigorous shake
      for (let i = 0; i < 8; i++) {
        this._spawnClack(t + i * 0.045, 0.12 - i * 0.01, 900 + Math.random() * 900);
      }
    } else if (type === 'win') {
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      notes.forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.connect(g);
        g.connect(this.ctx.destination);
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t + idx * 0.08);
        g.gain.setValueAtTime(0.11, t + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.35);
        o.start(t + idx * 0.08);
        o.stop(t + idx * 0.08 + 0.35);
      });
    }
  },

  // Synthesizes realistic plastic-on-plastic rattle/clack sound while shaking the plate
  playRattle(intensity = 0.5) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const nowMs = performance.now();
    const minInterval = Math.max(38, 110 - intensity * 70);
    if (nowMs - this.lastRattleTime < minInterval) return;
    this.lastRattleTime = nowMs;

    const t = this.ctx.currentTime;
    const clackCount = intensity > 0.65 ? 3 : 2;
    for (let i = 0; i < clackCount; i++) {
      const offset = i * (0.015 + Math.random() * 0.02);
      const vol = Math.min(0.16, 0.03 + intensity * 0.11) * (0.7 + Math.random() * 0.3);
      const pitch = 750 + Math.random() * 1400;
      this._spawnClack(t + offset, vol, pitch);
    }
  },

  _spawnClack(startTime, volume, centerFreq) {
    // 1. Short percussive plastic body click
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(centerFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(centerFreq * 0.45, startTime + 0.032);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.035);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.038);

    // 2. Bandpass-filtered noise burst for realistic tray friction/rattle
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.028);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq * 1.4, startTime);
    filter.Q.setValueAtTime(2.5, startTime);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(volume * 0.85, startTime);
    nGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.028);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(startTime);
  }
};

// Geometry Helper Functions
function normalizeCells(cells) {
  const minX = Math.min(...cells.map(c => c[0]));
  const minY = Math.min(...cells.map(c => c[1]));
  return cells.map(([x, y]) => [x - minX, y - minY]);
}

function rotateCellsCW(cells) {
  return normalizeCells(cells.map(([x, y]) => [-y, x]));
}

function flipCellsX(cells) {
  return normalizeCells(cells.map(([x, y]) => [-x, y]));
}

// Extract piece placements from a verified 11x5 solution matrix
function extractPlacementsFromSolution(solMatrix) {
  const map = {};
  for (let y = 0; y < BOARD_H; y++) {
    for (let x = 0; x < BOARD_W; x++) {
      const pi = solMatrix[y][x];
      if (!map[pi]) map[pi] = [];
      map[pi].push([x, y]);
    }
  }
  return map;
}

const KanoodleApp = {
  state: {
    currentLevelIdx: 0,
    completedLevels: [],
    selectedPieceId: null,
    currentCells: [], // active transformed cells of selected piece
    boardGrid: [], // 5x11 grid holding pieceId or -1
    placedPieces: {}, // pieceId -> { cells: [[x,y],...], locked: bool, meshGroup: THREE.Group }
    hintsLeft: 3,
    elapsedSeconds: 0,
    timerInterval: null,
    interactionMode: 'place', // 'place' | 'shake'
    isWon: false,

    // Plate Shake Physics
    isShaking: false,
    lastMouseX: 0,
    lastMouseY: 0,
    targetTiltX: 0,
    targetTiltZ: 0,
    currentTiltX: 0,
    currentTiltZ: 0,
    shakeOffsetX: 0,
    shakeOffsetZ: 0,
    shakeEnergy: 0 // 0 to 100
  },

  // Three.js objects
  scene: null,
  camera: null,
  renderer: null,
  plateGroup: null,
  ghostGroup: null,
  raycaster: null,
  boardPlane: null,
  hoverCell: null,

  init() {
    const saved = localStorage.getItem('cineaho_kanoodle_completed');
    if (saved) {
      try { this.state.completedLevels = JSON.parse(saved); } catch (e) {}
    }

    this.initTheme();
    this.initThreeJS();
    this.renderLevelsGrid();
    this.bindEvents();
    this.loadLevel(0);
    this.animate();
  },

  initTheme() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this._updateThemeBtn(btn, savedTheme);

    btn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      this._updateThemeBtn(btn, next);
    });
  },

  _updateThemeBtn(btn, theme) {
    const icon = btn.querySelector('i');
    const span = btn.querySelector('span');
    if (theme === 'light') {
      icon.className = 'fa-solid fa-moon';
      span.textContent = '다크';
    } else {
      icon.className = 'fa-solid fa-sun';
      span.textContent = '라이트';
    }
  },

  initThreeJS() {
    const container = document.getElementById('three-canvas-container');
    const w = container.clientWidth || 720;
    const h = container.clientHeight || 500;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    this.camera.position.set(0, 12.2, 8.8);
    this.camera.lookAt(0, 0, 0.2);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.58);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
    dirLight.position.set(6, 16, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    this.scene.add(dirLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 0.55, 30);
    rimLight.position.set(-8, 6, -6);
    this.scene.add(rimLight);

    // Build 3D Game Plate Group
    this.plateGroup = new THREE.Group();
    this.scene.add(this.plateGroup);
    this.build3DPlate();

    // Ghost Preview Group
    this.ghostGroup = new THREE.Group();
    this.plateGroup.add(this.ghostGroup);

    // Raycaster & Logical Plane at y = 0.2
    this.raycaster = new THREE.Raycaster();
    this.boardPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2);

    window.addEventListener('resize', () => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        this.camera.aspect = nw / nh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(nw, nh);
      }
    });
  },

  build3DPlate() {
    const plateW = BOARD_W * CELL_SIZE + 0.9;
    const plateH = BOARD_H * CELL_SIZE + 0.9;

    // Outer Case Tray
    const baseGeo = new THREE.BoxGeometry(plateW, 0.45, plateH);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.25
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.15;
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    this.plateGroup.add(baseMesh);

    // Raised Border Frame
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.35
    });
    const rimThickness = 0.28;
    const rimHeight = 0.36;

    const topRim = new THREE.Mesh(new THREE.BoxGeometry(plateW, rimHeight, rimThickness), rimMat);
    topRim.position.set(0, 0.16, -plateH / 2 + rimThickness / 2);
    const botRim = topRim.clone();
    botRim.position.z = plateH / 2 - rimThickness / 2;

    const leftRim = new THREE.Mesh(new THREE.BoxGeometry(rimThickness, rimHeight, plateH), rimMat);
    leftRim.position.set(-plateW / 2 + rimThickness / 2, 0.16, 0);
    const rightRim = leftRim.clone();
    rightRim.position.x = plateW / 2 - rimThickness / 2;

    this.plateGroup.add(topRim, botRim, leftRim, rightRim);

    // Side Grip Handles (Visual cue for grabbing and shaking the plate!)
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3, metalness: 0.5 });
    const leftGrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 2.2), gripMat);
    leftGrip.position.set(-plateW / 2 - 0.12, 0.05, 0);
    const rightGrip = leftGrip.clone();
    rightGrip.position.x = plateW / 2 + 0.12;
    this.plateGroup.add(leftGrip, rightGrip);

    // 11x5 Recessed Socket Rings
    const socketGeo = new THREE.CylinderGeometry(SPHERE_RADIUS * 0.85, SPHERE_RADIUS * 0.65, 0.08, 20);
    const socketMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.8,
      metalness: 0.1
    });

    for (let y = 0; y < BOARD_H; y++) {
      for (let x = 0; x < BOARD_W; x++) {
        const pos = this.gridToLocal(x, y);
        const socket = new THREE.Mesh(socketGeo, socketMat);
        socket.position.set(pos.x, 0.07, pos.z);
        socket.receiveShadow = true;
        this.plateGroup.add(socket);
      }
    }
  },

  gridToLocal(gx, gy) {
    const startX = -((BOARD_W - 1) * CELL_SIZE) / 2;
    const startZ = -((BOARD_H - 1) * CELL_SIZE) / 2;
    return {
      x: startX + gx * CELL_SIZE,
      z: startZ + gy * CELL_SIZE
    };
  },

  createPiece3DMesh(cells, colorHex, isGhost = false, isValid = true) {
    const group = new THREE.Group();
    const color = isGhost ? (isValid ? new THREE.Color(colorHex) : new THREE.Color('#ef4444')) : new THREE.Color(colorHex);

    const mat = new THREE.MeshStandardMaterial({
      color: color,
      roughness: isGhost ? 0.5 : 0.18,
      metalness: isGhost ? 0.0 : 0.12,
      transparent: isGhost,
      opacity: isGhost ? (isValid ? 0.55 : 0.35) : 1.0
    });

    const sphereGeo = new THREE.SphereGeometry(SPHERE_RADIUS, 24, 24);
    const bridgeGeo = new THREE.CylinderGeometry(SPHERE_RADIUS * 0.42, SPHERE_RADIUS * 0.42, CELL_SIZE, 12);

    const cellSet = new Set(cells.map(([cx, cy]) => `${cx},${cy}`));

    cells.forEach(([cx, cy]) => {
      const pos = this.gridToLocal(cx, cy);
      const sphere = new THREE.Mesh(sphereGeo, mat);
      sphere.position.set(pos.x, 0.38, pos.z);
      if (!isGhost) {
        sphere.castShadow = true;
        sphere.receiveShadow = true;
      }
      group.add(sphere);

      // Connect adjacent beads with cylindrical necks for a cohesive molded Kanoodle piece
      if (cellSet.has(`${cx + 1},${cy}`)) {
        const neck = new THREE.Mesh(bridgeGeo, mat);
        neck.rotation.z = Math.PI / 2;
        neck.position.set(pos.x + CELL_SIZE / 2, 0.38, pos.z);
        if (!isGhost) neck.castShadow = true;
        group.add(neck);
      }
      if (cellSet.has(`${cx},${cy + 1}`)) {
        const neck = new THREE.Mesh(bridgeGeo, mat);
        neck.rotation.x = Math.PI / 2;
        neck.position.set(pos.x, 0.38, pos.z + CELL_SIZE / 2);
        if (!isGhost) neck.castShadow = true;
        group.add(neck);
      }
    });

    return group;
  },

  bindEvents() {
    const container = document.getElementById('three-canvas-container');

    // Mode pills
    const btnPlace = document.getElementById('btn-mode-place');
    const btnShake = document.getElementById('btn-mode-shake');
    btnPlace.addEventListener('click', () => this.setInteractionMode('place'));
    btnShake.addEventListener('click', () => this.setInteractionMode('shake'));

    // Prevent context menu on right-click drag
    container.addEventListener('contextmenu', (e) => e.preventDefault());

    container.addEventListener('mousedown', (e) => {
      SoundEngine.init();
      // Right click OR Left click in 'shake' mode starts shaking the plate!
      if (e.button === 2 || (e.button === 0 && this.state.interactionMode === 'shake')) {
        this.state.isShaking = true;
        this.state.lastMouseX = e.clientX;
        this.state.lastMouseY = e.clientY;
        container.classList.add('shaking-active');
        return;
      }

      if (e.button === 0 && this.state.interactionMode === 'place') {
        this.handleBoardClick(e);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.state.isShaking) {
        const dx = e.clientX - this.state.lastMouseX;
        const dy = e.clientY - this.state.lastMouseY;
        this.state.lastMouseX = e.clientX;
        this.state.lastMouseY = e.clientY;

        const speed = Math.hypot(dx, dy);
        this.state.targetTiltZ = Math.max(-0.32, Math.min(0.32, -dx * 0.008));
        this.state.targetTiltX = Math.max(-0.28, Math.min(0.28, dy * 0.008));
        this.state.shakeOffsetX = Math.max(-0.55, Math.min(0.55, dx * 0.015));
        this.state.shakeOffsetZ = Math.max(-0.45, Math.min(0.45, dy * 0.015));

        if (speed > 2.5) {
          const intensity = Math.min(1.0, speed / 35);
          SoundEngine.playRattle(intensity);
          this.state.shakeEnergy = Math.min(100, this.state.shakeEnergy + speed * 0.45);
          this.updateShakeMeter();

          if (this.state.shakeEnergy >= 100) {
            this.spillUnlockedPieces();
          }
        }
        return;
      }

      if (this.state.interactionMode === 'place') {
        this.updateHoverPreview(e);
      }
    });

    window.addEventListener('mouseup', () => {
      if (this.state.isShaking) {
        this.state.isShaking = false;
        this.state.targetTiltX = 0;
        this.state.targetTiltZ = 0;
        this.state.shakeOffsetX = 0;
        this.state.shakeOffsetZ = 0;
        container.classList.remove('shaking-active');
      }
    });

    container.addEventListener('mouseleave', () => {
      this.ghostGroup.clear();
      this.hoverCell = null;
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'r' || e.key === 'R') {
        this.rotateSelectedPiece();
      } else if (e.key === 'f' || e.key === 'F') {
        this.flipSelectedPiece();
      }
    });

    // Action buttons
    document.getElementById('btn-rotate-piece').addEventListener('click', () => this.rotateSelectedPiece());
    document.getElementById('btn-flip-piece').addEventListener('click', () => this.flipSelectedPiece());
    document.getElementById('btn-hint').addEventListener('click', () => this.useHint());
    document.getElementById('btn-reset-level').addEventListener('click', () => {
      SoundEngine.play('remove');
      this.loadLevel(this.state.currentLevelIdx);
    });
    document.getElementById('toggle-sound').addEventListener('change', (e) => {
      SoundEngine.enabled = e.target.checked;
    });
    document.getElementById('btn-next-level').addEventListener('click', () => {
      document.getElementById('result-modal').classList.remove('active');
      const next = (this.state.currentLevelIdx + 1) % LEVELS.length;
      this.loadLevel(next);
    });
  },

  setInteractionMode(mode) {
    this.state.interactionMode = mode;
    const btnPlace = document.getElementById('btn-mode-place');
    const btnShake = document.getElementById('btn-mode-shake');
    const container = document.getElementById('three-canvas-container');

    btnPlace.classList.toggle('active', mode === 'place');
    btnShake.classList.toggle('active', mode === 'shake');

    if (mode === 'shake') {
      container.classList.add('shake-cursor');
      this.ghostGroup.clear();
      this.log('[MODE] 플레이트 잡고 흔들기 모드! 마우스로 드래그하여 보드를 흔들어 보세요.', 'info');
    } else {
      container.classList.remove('shake-cursor');
      this.log('[MODE] 조각 놓기 모드입니다.', 'dim');
    }
  },

  updateShakeMeter() {
    const fill = document.getElementById('shake-meter-fill');
    if (fill) fill.style.width = `${Math.round(this.state.shakeEnergy)}%`;
  },

  spillUnlockedPieces() {
    this.state.shakeEnergy = 0;
    this.updateShakeMeter();

    let removedCount = 0;
    Object.keys(this.state.placedPieces).forEach(pidStr => {
      const pid = parseInt(pidStr, 10);
      const info = this.state.placedPieces[pid];
      if (!info.locked) {
        this.removePieceFromBoard(pid, true);
        removedCount++;
      }
    });

    if (removedCount > 0) {
      SoundEngine.play('spill');
      this.log(`[SHAKE!] 세게 흔들어 고정되지 않은 ${removedCount}개의 조각을 트레이에서 비웠습니다!`, 'hint');
      this.selectFirstAvailablePiece();
      this.renderPalette();
      this.updateHUD();
    } else {
      SoundEngine.playRattle(1.0);
    }
  },

  getGridCellFromMouse(e) {
    const container = document.getElementById('three-canvas-container');
    const rect = container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    this.raycaster.setFromCamera(mouse, this.camera);
    const hitPoint = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.boardPlane, hitPoint)) return null;

    // Convert world point to plate local space
    this.plateGroup.worldToLocal(hitPoint);

    const startX = -((BOARD_W - 1) * CELL_SIZE) / 2;
    const startZ = -((BOARD_H - 1) * CELL_SIZE) / 2;
    const gx = Math.round((hitPoint.x - startX) / CELL_SIZE);
    const gy = Math.round((hitPoint.z - startZ) / CELL_SIZE);

    if (gx < 0 || gx >= BOARD_W || gy < 0 || gy >= BOARD_H) return null;
    return { x: gx, y: gy };
  },

  canPlaceAt(cells, anchorX, anchorY) {
    for (const [cx, cy] of cells) {
      const nx = anchorX + cx;
      const ny = anchorY + cy;
      if (nx < 0 || nx >= BOARD_W || ny < 0 || ny >= BOARD_H) return false;
      if (this.state.boardGrid[ny][nx] !== -1) return false;
    }
    return true;
  },

  updateHoverPreview(e) {
    this.ghostGroup.clear();
    if (this.state.isWon || this.state.selectedPieceId === null) return;
    if (this.state.placedPieces[this.state.selectedPieceId]) return;

    const cell = this.getGridCellFromMouse(e);
    if (!cell) {
      this.hoverCell = null;
      return;
    }
    this.hoverCell = cell;

    const piece = KANOODLE_PIECES[this.state.selectedPieceId];
    const valid = this.canPlaceAt(this.state.currentCells, cell.x, cell.y);
    const translated = this.state.currentCells.map(([cx, cy]) => [cell.x + cx, cell.y + cy]);
    const ghostMesh = this.createPiece3DMesh(translated, piece.color, true, valid);
    this.ghostGroup.add(ghostMesh);
  },

  handleBoardClick(e) {
    if (this.state.isWon) return;
    const cell = this.getGridCellFromMouse(e);
    if (!cell) return;

    // 1. If clicking on an already placed unlocked piece -> remove it back to tray
    const existingPid = this.state.boardGrid[cell.y][cell.x];
    if (existingPid !== -1) {
      const info = this.state.placedPieces[existingPid];
      if (info && !info.locked) {
        this.removePieceFromBoard(existingPid);
        SoundEngine.play('remove');
        this.selectPiece(existingPid);
        this.renderPalette();
        this.updateHUD();
        this.log(`[회수] ${KANOODLE_PIECES[existingPid].name} 조각을 회수했습니다.`, 'dim');
      } else {
        SoundEngine.play('error');
        this.log(`[고정 조각] 초기 고정된 조각은 이동할 수 없습니다.`, 'error');
      }
      return;
    }

    // 2. Try placing selected piece
    if (this.state.selectedPieceId === null || this.state.placedPieces[this.state.selectedPieceId]) {
      this.selectFirstAvailablePiece();
      if (this.state.selectedPieceId === null) return;
    }

    if (this.canPlaceAt(this.state.currentCells, cell.x, cell.y)) {
      const absCells = this.state.currentCells.map(([cx, cy]) => [cell.x + cx, cell.y + cy]);
      this.placePieceOnBoard(this.state.selectedPieceId, absCells, false);
      SoundEngine.play('snap');
      this.ghostGroup.clear();
      this.log(`[배치] ${KANOODLE_PIECES[this.state.selectedPieceId].name} 조각 배치 완료!`, 'success');
      this.selectFirstAvailablePiece();
      this.renderPalette();
      this.updateHUD();
      this.checkWin();
    } else {
      SoundEngine.play('error');
    }
  },

  placePieceOnBoard(pieceId, absCells, locked = false) {
    const piece = KANOODLE_PIECES[pieceId];
    absCells.forEach(([x, y]) => {
      this.state.boardGrid[y][x] = pieceId;
    });

    const meshGroup = this.createPiece3DMesh(absCells, piece.color, false, true);
    // Drop-in animation start height
    meshGroup.position.y = locked ? 0 : 0.45;
    meshGroup.userData.targetY = 0;
    this.plateGroup.add(meshGroup);

    this.state.placedPieces[pieceId] = {
      cells: absCells,
      locked,
      meshGroup
    };
  },

  removePieceFromBoard(pieceId, silent = false) {
    const info = this.state.placedPieces[pieceId];
    if (!info) return;
    info.cells.forEach(([x, y]) => {
      if (this.state.boardGrid[y][x] === pieceId) {
        this.state.boardGrid[y][x] = -1;
      }
    });
    if (info.meshGroup) {
      this.plateGroup.remove(info.meshGroup);
    }
    delete this.state.placedPieces[pieceId];
  },

  rotateSelectedPiece() {
    if (this.state.selectedPieceId === null) return;
    this.state.currentCells = rotateCellsCW(this.state.currentCells);
    SoundEngine.play('rotate');
    this.renderPalette();
  },

  flipSelectedPiece() {
    if (this.state.selectedPieceId === null) return;
    this.state.currentCells = flipCellsX(this.state.currentCells);
    SoundEngine.play('rotate');
    this.renderPalette();
  },

  selectPiece(pieceId) {
    this.state.selectedPieceId = pieceId;
    this.state.currentCells = normalizeCells(KANOODLE_PIECES[pieceId].cells);
    this.renderPalette();
  },

  selectFirstAvailablePiece() {
    const available = KANOODLE_PIECES.find(p => !this.state.placedPieces[p.id]);
    if (available) {
      this.selectPiece(available.id);
    } else {
      this.state.selectedPieceId = null;
      this.state.currentCells = [];
    }
  },

  loadLevel(idx) {
    this.stopTimer();
    this.state.currentLevelIdx = idx;
    this.state.isWon = false;
    this.state.hintsLeft = 3;
    this.state.elapsedSeconds = 0;
    this.state.shakeEnergy = 0;
    this.updateShakeMeter();

    // Clear board & meshes
    Object.keys(this.state.placedPieces).forEach(pid => {
      this.removePieceFromBoard(parseInt(pid, 10), true);
    });
    this.state.boardGrid = Array.from({ length: BOARD_H }, () => Array(BOARD_W).fill(-1));
    this.ghostGroup.clear();

    const lvl = LEVELS[idx];
    const solMatrix = VERIFIED_SOLUTIONS[lvl.solIdx];
    const placements = extractPlacementsFromSolution(solMatrix);

    // Place locked starting pieces
    lvl.locked.forEach(pid => {
      if (placements[pid]) {
        this.placePieceOnBoard(pid, placements[pid], true);
      }
    });

    this.selectFirstAvailablePiece();
    this.renderPalette();
    this.renderLevelsGrid();
    this.updateHUD();
    this.updateGlobalProgress();

    document.getElementById('btn-hint').disabled = false;
    this.log(`[LEVEL ${lvl.id}] (${lvl.diff}) 시작! 남은 ${12 - lvl.locked.length}개 조각을 채우세요.`, 'info');

    this.state.timerInterval = setInterval(() => {
      this.state.elapsedSeconds++;
      const m = String(Math.floor(this.state.elapsedSeconds / 60)).padStart(2, '0');
      const s = String(this.state.elapsedSeconds % 60).padStart(2, '0');
      document.getElementById('timer-display').textContent = `${m}:${s}`;
    }, 1000);
  },

  stopTimer() {
    if (this.state.timerInterval) {
      clearInterval(this.state.timerInterval);
      this.state.timerInterval = null;
    }
  },

  useHint() {
    if (this.state.isWon || this.state.hintsLeft <= 0) return;

    const lvl = LEVELS[this.state.currentLevelIdx];
    const placements = extractPlacementsFromSolution(VERIFIED_SOLUTIONS[lvl.solIdx]);

    // Find an unplaced piece (or misplaced unlocked piece)
    let targetPid = KANOODLE_PIECES.find(p => !this.state.placedPieces[p.id])?.id;
    if (targetPid === undefined) {
      // Remove any unlocked piece that doesn't match the solution
      for (const pidStr of Object.keys(this.state.placedPieces)) {
        const pid = parseInt(pidStr, 10);
        if (!this.state.placedPieces[pid].locked) {
          this.removePieceFromBoard(pid);
          targetPid = pid;
          break;
        }
      }
    }
    if (targetPid === undefined) return;

    // Clear any conflicting unlocked pieces blocking target cells
    const targetCells = placements[targetPid];
    targetCells.forEach(([x, y]) => {
      const occ = this.state.boardGrid[y][x];
      if (occ !== -1 && this.state.placedPieces[occ] && !this.state.placedPieces[occ].locked) {
        this.removePieceFromBoard(occ);
      }
    });

    this.placePieceOnBoard(targetPid, targetCells, false);
    this.state.hintsLeft--;
    SoundEngine.play('snap');

    if (this.state.hintsLeft <= 0) {
      document.getElementById('btn-hint').disabled = true;
    }

    this.selectFirstAvailablePiece();
    this.renderPalette();
    this.updateHUD();
    this.log(`[HINT] ${KANOODLE_PIECES[targetPid].name} 조각을 정답 위치에 배치했습니다.`, 'hint');
    this.checkWin();
  },

  checkWin() {
    for (let y = 0; y < BOARD_H; y++) {
      for (let x = 0; x < BOARD_W; x++) {
        if (this.state.boardGrid[y][x] === -1) return;
      }
    }

    // All 55 cells filled!
    this.stopTimer();
    this.state.isWon = true;
    SoundEngine.play('win');

    if (!this.state.completedLevels.includes(this.state.currentLevelIdx)) {
      this.state.completedLevels.push(this.state.currentLevelIdx);
      localStorage.setItem('cineaho_kanoodle_completed', JSON.stringify(this.state.completedLevels));
      this.renderLevelsGrid();
      this.updateGlobalProgress();
    }

    const m = String(Math.floor(this.state.elapsedSeconds / 60)).padStart(2, '0');
    const s = String(this.state.elapsedSeconds % 60).padStart(2, '0');
    document.getElementById('result-desc-main').textContent = `레벨 ${this.state.currentLevelIdx + 1}의 55개 구슬을 완벽히 채웠습니다!`;
    document.getElementById('result-desc-sub').textContent = `클리어 시간: ${m}:${s}`;

    setTimeout(() => {
      document.getElementById('result-modal').classList.add('active');
    }, 500);
  },

  renderPalette() {
    const grid = document.getElementById('pieces-palette-grid');
    grid.innerHTML = '';

    KANOODLE_PIECES.forEach(piece => {
      const placedInfo = this.state.placedPieces[piece.id];
      const isSelected = this.state.selectedPieceId === piece.id;

      const card = document.createElement('div');
      card.className = 'piece-card';
      if (isSelected) card.classList.add('selected');
      if (placedInfo) card.classList.add('placed');
      if (placedInfo && placedInfo.locked) card.classList.add('locked');

      const cellsToDraw = isSelected ? this.state.currentCells : piece.cells;
      const maxX = Math.max(...cellsToDraw.map(c => c[0])) + 1;
      const maxY = Math.max(...cellsToDraw.map(c => c[1])) + 1;
      const dotSize = 9;
      const svgW = maxX * dotSize + 4;
      const svgH = maxY * dotSize + 4;

      const circles = cellsToDraw.map(([cx, cy]) =>
        `<circle cx="${cx * dotSize + dotSize / 2 + 2}" cy="${cy * dotSize + dotSize / 2 + 2}" r="4" fill="${piece.color}" />`
      ).join('');

      card.innerHTML = `
        <div class="piece-mini-svg">
          <svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">${circles}</svg>
        </div>
        <span class="piece-card-label" style="color:${piece.color}">${piece.name}</span>
      `;

      card.addEventListener('click', () => {
        SoundEngine.init();
        if (placedInfo) {
          if (!placedInfo.locked) {
            this.removePieceFromBoard(piece.id);
            SoundEngine.play('remove');
            this.selectPiece(piece.id);
            this.updateHUD();
          }
        } else {
          SoundEngine.play('rotate');
          this.selectPiece(piece.id);
        }
      });

      grid.appendChild(card);
    });
  },

  renderLevelsGrid() {
    const grid = document.getElementById('levels-grid');
    grid.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.className = 'btn-level';
      if (idx === this.state.currentLevelIdx) btn.classList.add('active');
      if (this.state.completedLevels.includes(idx)) btn.classList.add('completed');
      btn.innerHTML = `<span>${lvl.id}</span><span class="lvl-diff">${lvl.diff}</span>`;
      btn.addEventListener('click', () => {
        SoundEngine.init();
        this.loadLevel(idx);
      });
      grid.appendChild(btn);
    });
  },

  updateHUD() {
    const lvl = LEVELS[this.state.currentLevelIdx];
    const placedCount = Object.keys(this.state.placedPieces).length;
    let filledCells = 0;
    for (let y = 0; y < BOARD_H; y++) {
      for (let x = 0; x < BOARD_W; x++) {
        if (this.state.boardGrid[y][x] !== -1) filledCells++;
      }
    }

    document.getElementById('level-display').textContent = `${String(lvl.id).padStart(2, '0')} / ${LEVELS.length}`;
    document.getElementById('difficulty-display').textContent = lvl.diff;
    document.getElementById('placed-count-display').textContent = `${placedCount} / 12`;
    document.getElementById('filled-cells-display').textContent = `${filledCells} / 55`;
    document.getElementById('hint-count-display').textContent = String(this.state.hintsLeft);
    document.getElementById('remaining-pieces-badge').textContent = `남은 조각: ${12 - placedCount}`;
  },

  updateGlobalProgress() {
    const cleared = this.state.completedLevels.length;
    const pct = Math.round((cleared / LEVELS.length) * 100);
    document.getElementById('global-progress-bar').style.width = `${pct}%`;
    document.getElementById('global-progress-text').textContent = `${cleared} / ${LEVELS.length} 레벨 완료 (${pct}%)`;
  },

  log(msg, type = 'dim') {
    const box = document.getElementById('game-console-logs');
    if (!box) return;
    const p = document.createElement('p');
    p.className = `log-line log-${type}`;
    p.textContent = msg;
    box.appendChild(p);
    while (box.childElementCount > 30) box.removeChild(box.firstChild);
    box.scrollTop = box.scrollHeight;
  },

  animate() {
    requestAnimationFrame(() => this.animate());

    // Smooth spring interpolation for 3D plate tilting & shaking
    this.state.currentTiltX += (this.state.targetTiltX - this.state.currentTiltX) * 0.22;
    this.state.currentTiltZ += (this.state.targetTiltZ - this.state.currentTiltZ) * 0.22;
    this.plateGroup.rotation.x = this.state.currentTiltX;
    this.plateGroup.rotation.z = this.state.currentTiltZ;

    this.plateGroup.position.x += (this.state.shakeOffsetX - this.plateGroup.position.x) * 0.28;
    this.plateGroup.position.z += (this.state.shakeOffsetZ - this.plateGroup.position.z) * 0.28;

    // Decay shake energy gently when not actively shaking
    if (!this.state.isShaking && this.state.shakeEnergy > 0) {
      this.state.shakeEnergy = Math.max(0, this.state.shakeEnergy - 0.8);
      this.updateShakeMeter();
    }

    // Smooth piece drop-in bounce animation
    Object.values(this.state.placedPieces).forEach(info => {
      if (info.meshGroup && info.meshGroup.position.y > 0.005) {
        info.meshGroup.position.y *= 0.72;
      } else if (info.meshGroup) {
        info.meshGroup.position.y = 0;
      }
    });

    this.renderer.render(this.scene, this.camera);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  KanoodleApp.init();
});
