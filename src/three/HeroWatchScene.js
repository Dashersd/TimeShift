import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Shared procedural textures cache across instances
const textureCache = new Map();

function createDialTexture(themeKey) {
    const cacheKey = `dial-${themeKey}`;
    if (textureCache.has(cacheKey)) return textureCache.get(cacheKey);

    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.48;

    const palettes = {
        'rose-gold': {
            bgInner: '#181412',
            bgMid: '#0d0b0a',
            bgOuter: '#050404',
            accent: '#E2BE82',
            accentSoft: 'rgba(226, 190, 130, 0.38)',
            track: 'rgba(226, 190, 130, 0.72)',
            rayColor: 'rgba(235, 198, 138, 0.055)',
            text: '#EAD1A3'
        },
        platinum: {
            bgInner: '#13284A',
            bgMid: '#0B1A33',
            bgOuter: '#050C1A',
            accent: '#E2E7F0',
            accentSoft: 'rgba(226, 231, 240, 0.35)',
            track: 'rgba(226, 231, 240, 0.78)',
            rayColor: 'rgba(175, 210, 255, 0.065)',
            text: '#EBF0FA'
        },
        obsidian: {
            bgInner: '#1C1D22',
            bgMid: '#101115',
            bgOuter: '#060608',
            accent: '#D9A86C',
            accentSoft: 'rgba(217, 168, 108, 0.32)',
            track: 'rgba(217, 168, 108, 0.68)',
            rayColor: 'rgba(255, 255, 255, 0.04)',
            text: '#DFB683'
        }
    };

    const p = palettes[themeKey] || palettes['rose-gold'];

    // Base radial sunburst gradient
    const grad = ctx.createRadialGradient(cx, cy - radius * 0.12, radius * 0.05, cx, cy, radius);
    grad.addColorStop(0, p.bgInner);
    grad.addColorStop(0.58, p.bgMid);
    grad.addColorStop(1, p.bgOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fine sunray engine-turning guilloche lines
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 240; i++) {
        const angle = (i / 240) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        ctx.strokeStyle = i % 2 === 0 ? p.rayColor : 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
    }

    // Concentric guilloche rose-engine wave rings in inner medallion
    for (let r = radius * 0.18; r < radius * 0.68; r += 12) {
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.03) {
            const wave = Math.sin(a * 36) * 2.2;
            const px = Math.cos(a) * (r + wave);
            const py = Math.sin(a) * (r + wave);
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
    }

    // Outer railway minute track
    const trackOuter = radius * 0.92;
    const trackInner = radius * 0.865;
    ctx.strokeStyle = p.accentSoft;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, trackOuter, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, trackInner, 0, Math.PI * 2);
    ctx.stroke();

    // 60 precision minute/second divisions
    for (let i = 0; i < 60; i++) {
        const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const isFive = i % 5 === 0;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * (isFive ? trackInner - 7 : trackInner), Math.sin(angle) * (isFive ? trackInner - 7 : trackInner));
        ctx.lineTo(Math.cos(angle) * trackOuter, Math.sin(angle) * trackOuter);
        ctx.strokeStyle = isFive ? p.accent : p.track;
        ctx.lineWidth = isFive ? 3.2 : 1.4;
        ctx.stroke();
    }

    // Inner chapter circle
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.71, 0, Math.PI * 2);
    ctx.strokeStyle = p.accentSoft;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Left sub-dial (Day & 24H) at 9 o'clock
    const drawSubdial = (sx, sy, sr, labels) => {
        ctx.save();
        ctx.translate(sx, sy);
        const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, sr);
        sg.addColorStop(0, 'rgba(0,0,0,0.45)');
        sg.addColorStop(1, 'rgba(255,255,255,0.03)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        ctx.fill();

        // Concentric snailed grooves
        for (let rr = sr * 0.25; rr < sr * 0.95; rr += 5) {
            ctx.beginPath();
            ctx.arc(0, 0, rr, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255,255,255,0.045)';
            ctx.lineWidth = 0.9;
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        ctx.strokeStyle = p.accentSoft;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = p.text;
        ctx.font = '600 15px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        labels.forEach((lbl, idx) => {
            const a = (idx / labels.length) * Math.PI * 2 - Math.PI / 2;
            ctx.fillText(lbl, Math.cos(a) * (sr * 0.74), Math.sin(a) * (sr * 0.74));
        });

        // Micro sub-hand
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sr * 0.56, -sr * 0.28);
        ctx.stroke();
        ctx.fillStyle = p.accent;
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    drawSubdial(-radius * 0.43, -radius * 0.02, radius * 0.21, ['SUN', 'TUE', 'THU', 'SAT']);
    drawSubdial(radius * 0.43, -radius * 0.02, radius * 0.21, ['DEC', 'MAR', 'JUN', 'SEP']);

    // Perpetual Calendar Aperture Window at 12 o'clock
    ctx.fillStyle = '#070709';
    ctx.fillRect(-72, -radius * 0.50, 66, 36);
    ctx.fillRect(6, -radius * 0.50, 66, 36);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-72, -radius * 0.50, 66, 36);
    ctx.strokeRect(6, -radius * 0.50, 66, 36);

    const now = new Date();
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    ctx.fillStyle = '#F7F1E4';
    ctx.font = '600 19px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(days[now.getDay()], -39, -radius * 0.50 + 19);
    ctx.fillText(months[now.getMonth()], 39, -radius * 0.50 + 19);

    // Maison Signature
    ctx.fillStyle = p.text;
    ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('TIMESHIFT', 0, -radius * 0.28);
    ctx.fillStyle = p.accent;
    ctx.font = '500 15px "Inter", sans-serif';
    ctx.fillText('G E N È V E', 0, -radius * 0.205);

    // Swiss Made & Tourbillon notation along bottom rim
    ctx.fillStyle = p.accentSoft;
    ctx.font = '500 13px "Inter", sans-serif';
    ctx.fillText('T O U R B I L L O N   ·   S W I S S   M A D E', 0, radius * 0.79);

    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    textureCache.set(cacheKey, texture);
    return texture;
}

function createGenevaStripesTexture() {
    if (textureCache.has('geneva-stripes')) return textureCache.get('geneva-stripes');

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#c8c3b8';
    ctx.fillRect(0, 0, size, size);

    const stripeCount = 12;
    const stripeW = size / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
        const x = i * stripeW;
        const g = ctx.createLinearGradient(x, 0, x + stripeW, 0);
        g.addColorStop(0, '#969188');
        g.addColorStop(0.2, '#e2ddd2');
        g.addColorStop(0.55, '#b8b2a5');
        g.addColorStop(0.9, '#ede8dc');
        g.addColorStop(1, '#7c776f');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, stripeW, size);

        // Subtle curved grain lines
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let y = 0; y < size; y += 6) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + stripeW * 0.5, y - 5, x + stripeW, y);
            ctx.stroke();
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    textureCache.set('geneva-stripes', texture);
    return texture;
}

function createLeatherTexture() {
    if (textureCache.has('leather')) return textureCache.get('leather');

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#151210';
    ctx.fillRect(0, 0, size, size);

    // Alligator scale pattern
    const rows = 6;
    const cols = 4;
    const cellW = size / cols;
    const cellH = size / rows;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = c * cellW + 4;
            const y = r * cellH + 4;
            const w = cellW - 8;
            const h = cellH - 8;
            const grad = ctx.createLinearGradient(x, y, x + w, y + h);
            grad.addColorStop(0, '#26201c');
            grad.addColorStop(0.5, '#191513');
            grad.addColorStop(1, '#0e0c0a');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 6);
            ctx.fill();
            ctx.strokeStyle = '#070605';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    textureCache.set('leather', tex);
    return tex;
}

function createCasebackRingTexture() {
    if (textureCache.has('caseback-ring')) return textureCache.get('caseback-ring');

    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    ctx.clearRect(0, 0, size, size);

    // Subtle engraved circular text around the exhibition caseback border
    const text = '   TIMESHIFT GENÈVE   ·   CAL. TS-900 TOURBILLON   ·   NO. 01 / 18   ·   SWISS MADE 750   ·';
    const textRadius = size * 0.455;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.font = '600 22px "Inter", sans-serif';
    ctx.fillStyle = 'rgba(24, 18, 10, 0.72)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < text.length; i++) {
        const angle = (i / text.length) * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.rotate(angle);
        ctx.translate(0, -textRadius);
        ctx.fillText(text[i], 0, 0);
        ctx.restore();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    textureCache.set('caseback-ring', tex);
    return tex;
}

function createGearGeometry(outerRadius, innerRadius, teethCount, depth) {
    const shape = new THREE.Shape();
    const step = (Math.PI * 2) / teethCount;
    const rootR = outerRadius * 0.86;

    for (let i = 0; i < teethCount; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.22;
        const a2 = a0 + step * 0.34;
        const a3 = a0 + step * 0.66;
        const a4 = a0 + step * 0.78;

        const pts = [
            [Math.cos(a0) * rootR, Math.sin(a0) * rootR],
            [Math.cos(a1) * rootR, Math.sin(a1) * rootR],
            [Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius],
            [Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius],
            [Math.cos(a4) * rootR, Math.sin(a4) * rootR]
        ];

        pts.forEach(([x, y], idx) => {
            if (i === 0 && idx === 0) shape.moveTo(x, y);
            else shape.lineTo(x, y);
        });
    }
    shape.closePath();

    // Inner spokes cutout (4 spokes for authentic skeletonized horology gear)
    if (innerRadius > 0.08) {
        const spokeCount = 5;
        const holeInner = innerRadius * 0.34;
        const holeOuter = rootR * 0.78;
        if (holeOuter > holeInner + 0.03) {
            for (let s = 0; s < spokeCount; s++) {
                const startA = (s / spokeCount) * Math.PI * 2 + 0.16;
                const endA = ((s + 1) / spokeCount) * Math.PI * 2 - 0.16;
                const hole = new THREE.Path();
                hole.absarc(0, 0, holeOuter, startA, endA, false);
                hole.absarc(0, 0, holeInner, endA, startA, true);
                hole.closePath();
                shape.holes.push(hole);
            }
        }
    }

    const geom = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: depth * 0.12,
        bevelSize: depth * 0.08,
        bevelSegments: 2,
        curveSegments: 8
    });
    geom.center();
    return geom;
}

function createDauphineHand(length, baseWidth, tailLength, material) {
    const shape = new THREE.Shape();
    shape.moveTo(0, -tailLength);
    shape.lineTo(baseWidth * 0.5, 0);
    shape.lineTo(0, length);
    shape.lineTo(-baseWidth * 0.5, 0);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.008,
        bevelSegments: 2
    });
    geom.translate(0, 0, -0.008);
    return new THREE.Mesh(geom, material);
}

const FINISH_PRESETS = {
    'rose-gold': {
        caseColor: 0xdfb17d,
        caseMetalness: 0.96,
        caseRoughness: 0.14,
        accentColor: 0xe6c38d,
        strapColor: 0x1c1411,
        secondHandColor: 0xd9a760,
        ringColor: 0xc9a45c
    },
    platinum: {
        caseColor: 0xe6eaf0,
        caseMetalness: 0.98,
        caseRoughness: 0.11,
        accentColor: 0xf0f4fa,
        strapColor: 0x0f1828,
        secondHandColor: 0x4585e6,
        ringColor: 0x99b8e6
    },
    obsidian: {
        caseColor: 0x262830,
        caseMetalness: 0.88,
        caseRoughness: 0.24,
        accentColor: 0xd9a566,
        strapColor: 0x101114,
        secondHandColor: 0xd65b4a,
        ringColor: 0xc9a45c
    }
};

export class Watch3DStage {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            initialMode: options.initialMode || 'assembled', // 'assembled' | 'exploded' | 'caseback'
            initialFinish: options.initialFinish || 'rose-gold',
            showAstrolabe: options.showAstrolabe !== undefined ? options.showAstrolabe : true,
            cameraZ: options.cameraZ || 5.4,
            watchScale: options.watchScale || 1.0,
            offsetX: options.offsetX || 0,
            interactive: options.interactive !== undefined ? options.interactive : true
        };

        this.mode = this.options.initialMode;
        this.finish = this.options.initialFinish;
        this.focusLayer = -1;

        this.isVisible = true;
        this.disposed = false;
        this.clock = new THREE.Clock();

        // Orbit & smooth spring state
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.userRotY = this.mode === 'exploded' ? -0.52 : -0.26;
        this.userRotX = this.mode === 'exploded' ? 0.24 : 0.14;
        this.targetRotY = this.userRotY;
        this.targetRotX = this.userRotX;
        this.currentRotY = this.userRotY;
        this.currentRotX = this.userRotX;
        this.pointerX = 0;
        this.pointerY = 0;

        this.explodeAmount = this.mode === 'exploded' ? 1 : 0;
        this.targetExplode = this.explodeAmount;
        this.flipAmount = this.mode === 'caseback' ? 1 : 0;
        this.targetFlip = this.flipAmount;

        this.initRenderer();
        this.initScene();
        this.buildMaterials();
        this.buildWatch();
        if (this.options.showAstrolabe) {
            this.buildAstrolabeAndParticles();
        }
        this.bindEvents();
        this.setupVisibilityObserver();
        this.animate();
    }

    initRenderer() {
        const width = this.container.clientWidth || 640;
        const height = this.container.clientHeight || 640;

        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.18;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.container.appendChild(this.renderer.domElement);

        this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
        this.camera.position.set(0, 0, this.options.cameraZ);
    }

    initScene() {
        this.scene = new THREE.Scene();

        // Studio reflections via PMREM + RoomEnvironment (zero external network fetches)
        const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
        const roomEnv = new RoomEnvironment();
        this.envRT = pmremGenerator.fromScene(roomEnv, 0.04);
        this.scene.environment = this.envRT.texture;
        roomEnv.dispose();
        pmremGenerator.dispose();

        // Luxury dramatic studio lighting rig
        const ambient = new THREE.AmbientLight(0xfff4df, 0.35);
        this.scene.add(ambient);

        this.keyLight = new THREE.DirectionalLight(0xfff1d6, 2.5);
        this.keyLight.position.set(4.5, 5.2, 6.0);
        this.scene.add(this.keyLight);

        this.rimLight = new THREE.DirectionalLight(0x9bc4ff, 1.55);
        this.rimLight.position.set(-5.0, 2.4, -3.5);
        this.scene.add(this.rimLight);

        this.goldFillLight = new THREE.PointLight(0xd9ab5f, 3.2, 14);
        this.goldFillLight.position.set(2.8, -3.0, 3.6);
        this.scene.add(this.goldFillLight);

        this.backSpotLight = new THREE.PointLight(0xffe1b0, 2.4, 12);
        this.backSpotLight.position.set(-1.5, 2.2, -5.0);
        this.scene.add(this.backSpotLight);

        // Master watch anchor
        this.stageRoot = new THREE.Group();
        this.stageRoot.scale.setScalar(this.options.watchScale);
        this.stageRoot.position.x = this.options.offsetX;
        this.scene.add(this.stageRoot);

        this.watchPivot = new THREE.Group();
        this.stageRoot.add(this.watchPivot);
    }

    buildMaterials() {
        const preset = FINISH_PRESETS[this.finish] || FINISH_PRESETS['rose-gold'];

        this.caseMat = new THREE.MeshStandardMaterial({
            color: preset.caseColor,
            metalness: preset.caseMetalness,
            roughness: preset.caseRoughness,
            envMapIntensity: 1.5
        });

        this.caseBrushedMat = new THREE.MeshStandardMaterial({
            color: preset.caseColor,
            metalness: preset.caseMetalness * 0.96,
            roughness: Math.min(preset.caseRoughness + 0.14, 0.4),
            envMapIntensity: 1.2
        });

        this.accentGoldMat = new THREE.MeshStandardMaterial({
            color: preset.accentColor,
            metalness: 0.98,
            roughness: 0.12,
            envMapIntensity: 1.65
        });

        this.brassGearMat = new THREE.MeshStandardMaterial({
            color: 0xdcb466,
            metalness: 0.94,
            roughness: 0.22,
            envMapIntensity: 1.35
        });

        this.rhodiumMat = new THREE.MeshStandardMaterial({
            color: 0xd4d8df,
            metalness: 0.95,
            roughness: 0.18,
            map: createGenevaStripesTexture(),
            envMapIntensity: 1.3
        });

        this.rotorGoldMat = new THREE.MeshStandardMaterial({
            color: 0xe3b963,
            metalness: 0.97,
            roughness: 0.16,
            map: createGenevaStripesTexture(),
            envMapIntensity: 1.55
        });

        this.rubyMat = new THREE.MeshPhysicalMaterial({
            color: 0xb8143b,
            emissive: 0x3b0411,
            emissiveIntensity: 0.45,
            metalness: 0.1,
            roughness: 0.08,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        });

        this.bluedSteelMat = new THREE.MeshStandardMaterial({
            color: 0x204d9c,
            metalness: 0.92,
            roughness: 0.16,
            envMapIntensity: 1.5
        });

        this.secondHandMat = new THREE.MeshStandardMaterial({
            color: preset.secondHandColor,
            metalness: 0.92,
            roughness: 0.14,
            envMapIntensity: 1.6
        });

        this.sapphireMat = new THREE.MeshPhysicalMaterial({
            color: 0xdceaff,
            transparent: true,
            opacity: 0.19,
            metalness: 0.05,
            roughness: 0.03,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            reflectivity: 1.0,
            envMapIntensity: 2.2,
            depthWrite: false
        });

        this.leatherMat = new THREE.MeshStandardMaterial({
            color: preset.strapColor,
            map: createLeatherTexture(),
            roughness: 0.62,
            metalness: 0.08,
            envMapIntensity: 0.65
        });

        this.dialMat = new THREE.MeshStandardMaterial({
            map: createDialTexture(this.finish),
            metalness: 0.42,
            roughness: 0.34,
            envMapIntensity: 0.95
        });
    }

    buildWatch() {
        // Group layers for exploded view choreography
        this.layers = {
            caseBody: new THREE.Group(),
            bezel: new THREE.Group(),
            crystal: new THREE.Group(),
            hands: new THREE.Group(),
            dial: new THREE.Group(),
            tourbillon: new THREE.Group(),
            gearTrain: new THREE.Group(),
            caseback: new THREE.Group()
        };

        Object.values(this.layers).forEach(g => this.watchPivot.add(g));

        this.buildCaseAndStraps();
        this.buildBezel();
        this.buildSapphireCrystal();
        this.buildDial();
        this.buildHands();
        this.buildTourbillon();
        this.buildGearTrain();
        this.buildCaseback();

        // Store resting vs exploded Z offsets for each layer
        this.layerZConfig = [
            { group: this.layers.crystal, rest: 0.0, exploded: 1.48 },
            { group: this.layers.bezel, rest: 0.0, exploded: 0.96 },
            { group: this.layers.hands, rest: 0.0, exploded: 0.64 },
            { group: this.layers.dial, rest: 0.0, exploded: 0.30 },
            { group: this.layers.tourbillon, rest: 0.0, exploded: -0.06 },
            { group: this.layers.caseBody, rest: 0.0, exploded: -0.36 },
            { group: this.layers.gearTrain, rest: 0.0, exploded: -0.82 },
            { group: this.layers.caseback, rest: 0.0, exploded: -1.42 }
        ];
    }

    buildCaseAndStraps() {
        const g = this.layers.caseBody;

        // Sculpted stepped mid-case using LatheGeometry (rotated to face +Z)
        const caseProfile = [
            new THREE.Vector2(1.25, -0.22),
            new THREE.Vector2(1.42, -0.20),
            new THREE.Vector2(1.50, -0.10),
            new THREE.Vector2(1.52, 0.02),
            new THREE.Vector2(1.48, 0.14),
            new THREE.Vector2(1.36, 0.18),
            new THREE.Vector2(1.26, 0.15),
            new THREE.Vector2(1.26, -0.18),
            new THREE.Vector2(1.25, -0.22)
        ];
        const caseGeom = new THREE.LatheGeometry(caseProfile, 96);
        caseGeom.rotateX(Math.PI / 2);
        const caseMesh = new THREE.Mesh(caseGeom, this.caseMat);
        g.add(caseMesh);

        // Decorative fluted coin-edge band on outer case flank
        const fluteCount = 72;
        const fluteGeom = new THREE.BoxGeometry(0.028, 0.024, 0.16);
        for (let i = 0; i < fluteCount; i++) {
            const a = (i / fluteCount) * Math.PI * 2;
            const flute = new THREE.Mesh(fluteGeom, this.caseBrushedMat);
            flute.position.set(Math.cos(a) * 1.515, Math.sin(a) * 1.515, -0.02);
            flute.rotation.z = a;
            g.add(flute);
        }

        // 4 Architectural Sculpted Lugs
        const lugConfigs = [
            { x: -0.62, y: 1.55, rz: 0.14, rx: 0.18 },
            { x: 0.62, y: 1.55, rz: -0.14, rx: 0.18 },
            { x: -0.62, y: -1.55, rz: -0.14, rx: -0.18 },
            { x: 0.62, y: -1.55, rz: 0.14, rx: -0.18 }
        ];

        const lugShape = new THREE.Shape();
        lugShape.moveTo(-0.14, -0.34);
        lugShape.quadraticCurveTo(-0.15, 0.1, -0.09, 0.42);
        lugShape.lineTo(0.09, 0.42);
        lugShape.quadraticCurveTo(0.15, 0.1, 0.14, -0.34);
        lugShape.closePath();

        const lugGeom = new THREE.ExtrudeGeometry(lugShape, {
            depth: 0.22,
            bevelEnabled: true,
            bevelThickness: 0.035,
            bevelSize: 0.028,
            bevelSegments: 3
        });
        lugGeom.center();

        lugConfigs.forEach(cfg => {
            const lug = new THREE.Mesh(lugGeom, this.caseMat);
            lug.position.set(cfg.x, cfg.y, -0.04);
            lug.rotation.set(cfg.rx, 0, cfg.rz);
            g.add(lug);
        });

        // Winding Crown at 3 o'clock
        const crownGroup = new THREE.Group();
        crownGroup.position.set(1.64, 0, -0.01);

        const crownTube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.11, 0.16, 24),
            this.caseMat
        );
        crownTube.rotation.z = Math.PI / 2;
        crownTube.position.x = -0.08;
        crownGroup.add(crownTube);

        const crownHead = new THREE.Mesh(
            new THREE.CylinderGeometry(0.19, 0.18, 0.14, 36),
            this.caseMat
        );
        crownHead.rotation.z = Math.PI / 2;
        crownGroup.add(crownHead);

        // Knurled crown ridges
        const knurlGeom = new THREE.BoxGeometry(0.125, 0.02, 0.02);
        for (let k = 0; k < 20; k++) {
            const a = (k / 20) * Math.PI * 2;
            const ridge = new THREE.Mesh(knurlGeom, this.accentGoldMat);
            ridge.position.set(0, Math.cos(a) * 0.19, Math.sin(a) * 0.19);
            ridge.rotation.x = a;
            crownGroup.add(ridge);
        }

        // Ruby Cabochon inset in crown tip
        const cabochon = new THREE.Mesh(
            new THREE.SphereGeometry(0.085, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
            this.rubyMat
        );
        cabochon.rotation.z = -Math.PI / 2;
        cabochon.position.x = 0.068;
        crownGroup.add(cabochon);
        g.add(crownGroup);

        // Chronograph / Complication Pushers at 2 & 4 o'clock
        [0.44, -0.44].forEach(ang => {
            const pusherGroup = new THREE.Group();
            const px = Math.cos(ang) * 1.56;
            const py = Math.sin(ang) * 1.56;
            pusherGroup.position.set(px, py, -0.02);
            pusherGroup.rotation.z = ang;

            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 16), this.caseMat);
            stem.rotation.z = Math.PI / 2;
            pusherGroup.add(stem);

            const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.14), this.caseMat);
            cap.position.x = 0.08;
            pusherGroup.add(cap);
            g.add(pusherGroup);
        });

        // Sculpted Curved Alligator Straps (Top & Bottom)
        const buildStrapHalf = (dir) => {
            const strapGroup = new THREE.Group();
            const segments = 7;
            for (let i = 0; i < segments; i++) {
                const t = i / (segments - 1);
                const width = 1.06 - t * 0.14;
                const segGeom = new THREE.BoxGeometry(width, 0.28, 0.11 - t * 0.02);
                const seg = new THREE.Mesh(segGeom, this.leatherMat);
                const y = dir * (1.58 + i * 0.22);
                const z = -0.10 - Math.pow(i * 0.22, 1.72) * 0.42;
                seg.position.set(0, y, z);
                seg.rotation.x = dir * (0.20 + t * 0.85);
                strapGroup.add(seg);

                // Subtle contrast gold stitching along edges
                if (i > 0 && i < segments - 1) {
                    const stitchGeom = new THREE.BoxGeometry(0.02, 0.09, 0.125 - t * 0.02);
                    [-width * 0.42, width * 0.42].forEach(sx => {
                        const stitch = new THREE.Mesh(stitchGeom, this.accentGoldMat);
                        stitch.position.set(sx, y, z + 0.005);
                        stitch.rotation.x = seg.rotation.x;
                        strapGroup.add(stitch);
                    });
                }
            }
            return strapGroup;
        };

        g.add(buildStrapHalf(1));
        g.add(buildStrapHalf(-1));
    }

    buildBezel() {
        const g = this.layers.bezel;

        // Stepped mirror-polished concave bezel (CCW outer-up -> inner-down for outward normals)
        const bezelProfile = [
            new THREE.Vector2(1.30, 0.12),
            new THREE.Vector2(1.48, 0.14),
            new THREE.Vector2(1.46, 0.20),
            new THREE.Vector2(1.36, 0.26),
            new THREE.Vector2(1.26, 0.23),
            new THREE.Vector2(1.22, 0.12),
            new THREE.Vector2(1.30, 0.12)
        ];
        const bezelGeom = new THREE.LatheGeometry(bezelProfile, 96);
        bezelGeom.rotateX(Math.PI / 2);
        const bezelMesh = new THREE.Mesh(bezelGeom, this.caseMat);
        g.add(bezelMesh);

        // Angled polished inner rehaut ring
        const rehautGeom = new THREE.CylinderGeometry(1.23, 1.29, 0.13, 72, 1, true);
        rehautGeom.rotateX(Math.PI / 2);
        const rehautMat = this.caseBrushedMat.clone();
        rehautMat.side = THREE.DoubleSide;
        const rehaut = new THREE.Mesh(rehautGeom, rehautMat);
        rehaut.position.z = 0.16;
        g.add(rehaut);
    }

    buildSapphireCrystal() {
        const g = this.layers.crystal;

        // Precision low-profile box-dome sapphire crystal (flush at z=0.24, graceful apex at z=0.38)
        const domeGeom = new THREE.SphereGeometry(5.695, 64, 32, 0, Math.PI * 2, 0, 0.2222);
        domeGeom.rotateX(Math.PI / 2);
        const dome = new THREE.Mesh(domeGeom, this.sapphireMat);
        dome.position.z = -5.315;
        g.add(dome);

        // Ultra-fine reflective crystal edge bevel ring
        const rimGeom = new THREE.TorusGeometry(1.255, 0.012, 16, 96);
        const rimMat = new THREE.MeshPhysicalMaterial({
            color: 0xc2dcff,
            transparent: true,
            opacity: 0.42,
            metalness: 0.2,
            roughness: 0.05
        });
        const rim = new THREE.Mesh(rimGeom, rimMat);
        rim.position.z = 0.242;
        g.add(rim);
    }

    buildDial() {
        const g = this.layers.dial;

        // Dial disc with an open-heart circular window at 6 o'clock (0, -0.58) for the Flying Tourbillon!
        const dialRadius = 1.27;
        const dialShape = new THREE.Shape();
        dialShape.absarc(0, 0, dialRadius, 0, Math.PI * 2, false);

        const apertureHole = new THREE.Path();
        apertureHole.absarc(0, -0.56, 0.33, 0, Math.PI * 2, true);
        dialShape.holes.push(apertureHole);

        const dialGeom = new THREE.ShapeGeometry(dialShape, 96);

        // Normalize planar UVs to [0..1] for our 1024px Guilloche canvas texture
        const pos = dialGeom.attributes.position;
        const uv = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            uv[i * 2] = x / (dialRadius * 2.08) + 0.5;
            uv[i * 2 + 1] = y / (dialRadius * 2.08) + 0.5;
        }
        dialGeom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

        this.dialMesh = new THREE.Mesh(dialGeom, this.dialMat);
        this.dialMesh.position.z = 0.095;
        g.add(this.dialMesh);

        // Applied 3D Faceted Gold Hour Indices (skip 6 o'clock where the tourbillon lives)
        for (let h = 0; h < 12; h++) {
            if (h === 6) continue;
            const angle = (h / 12) * Math.PI * 2;
            const r = 1.03;
            const x = Math.sin(angle) * r;
            const y = Math.cos(angle) * r;

            if (h === 0) {
                // Double faceted baton at 12 o'clock
                [-0.045, 0.045].forEach(dx => {
                    const idxMesh = new THREE.Mesh(
                        new THREE.BoxGeometry(0.048, 0.21, 0.032),
                        this.accentGoldMat
                    );
                    idxMesh.position.set(dx, r, 0.115);
                    g.add(idxMesh);
                });
            } else {
                const isCardinal = h === 3 || h === 9;
                const idxMesh = new THREE.Mesh(
                    new THREE.BoxGeometry(isCardinal ? 0.052 : 0.036, isCardinal ? 0.19 : 0.15, 0.028),
                    this.accentGoldMat
                );
                idxMesh.position.set(x, y, 0.115);
                idxMesh.rotation.z = -angle;
                g.add(idxMesh);
            }
        }

        // Raised chamfered gold aperture bezel around the 6 o'clock Flying Tourbillon
        const tourbRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.335, 0.024, 20, 64),
            this.accentGoldMat
        );
        tourbRim.position.set(0, -0.56, 0.108);
        g.add(tourbRim);

        // Decorative micro-screws flanking tourbillon aperture
        [-0.37, 0.37].forEach(sx => {
            const screw = new THREE.Mesh(
                new THREE.CylinderGeometry(0.026, 0.026, 0.02, 16),
                this.bluedSteelMat
            );
            screw.rotation.x = Math.PI / 2;
            screw.position.set(sx, -0.56, 0.112);
            g.add(screw);
        });
    }

    buildHands() {
        const g = this.layers.hands;
        const baseZ = 0.155;

        this.hourHandPivot = new THREE.Group();
        this.hourHandPivot.position.z = baseZ;
        const hourMesh = createDauphineHand(0.68, 0.095, 0.16, this.accentGoldMat);
        this.hourHandPivot.add(hourMesh);
        g.add(this.hourHandPivot);

        this.minuteHandPivot = new THREE.Group();
        this.minuteHandPivot.position.z = baseZ + 0.024;
        const minMesh = createDauphineHand(0.98, 0.072, 0.20, this.accentGoldMat);
        this.minuteHandPivot.add(minMesh);
        g.add(this.minuteHandPivot);

        this.secondHandPivot = new THREE.Group();
        this.secondHandPivot.position.z = baseZ + 0.048;
        const secBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.016, 1.32, 0.012),
            this.secondHandMat
        );
        secBar.position.y = 0.36;
        this.secondHandPivot.add(secBar);

        const secTailRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.055, 0.012, 12, 24),
            this.secondHandMat
        );
        secTailRing.position.y = -0.28;
        this.secondHandPivot.add(secTailRing);
        g.add(this.secondHandPivot);

        // Central sculpted pinion cap
        const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.068, 0.075, 0.075, 24),
            this.accentGoldMat
        );
        cap.rotation.x = Math.PI / 2;
        cap.position.z = baseZ + 0.032;
        g.add(cap);
    }

    buildTourbillon() {
        const g = this.layers.tourbillon;
        const ty = -0.56;
        const tz = 0.045;

        // Recessed dark chamber behind tourbillon
        const chamber = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.32, 0.06, 48),
            new THREE.MeshStandardMaterial({ color: 0x070709, metalness: 0.7, roughness: 0.4 })
        );
        chamber.rotation.x = Math.PI / 2;
        chamber.position.set(0, ty, tz - 0.06);
        g.add(chamber);

        // Rotating Flying Tourbillon Carriage
        this.tourbillonCage = new THREE.Group();
        this.tourbillonCage.position.set(0, ty, tz);

        const cageRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.275, 0.014, 16, 48),
            this.rhodiumMat
        );
        this.tourbillonCage.add(cageRing);

        // 3 graceful lyre spokes
        for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2;
            const arm = new THREE.Mesh(
                new THREE.BoxGeometry(0.022, 0.27, 0.014),
                this.rhodiumMat
            );
            arm.position.set(Math.sin(a) * 0.135, Math.cos(a) * 0.135, 0.014);
            arm.rotation.z = -a;
            this.tourbillonCage.add(arm);
        }

        // Escape wheel inside carriage
        this.escapeWheel = new THREE.Mesh(
            createGearGeometry(0.18, 0.11, 15, 0.016),
            this.brassGearMat
        );
        this.escapeWheel.position.z = -0.025;
        this.tourbillonCage.add(this.escapeWheel);

        // Oscillating Gold Balance Wheel with timing weights
        this.balanceWheel = new THREE.Group();
        this.balanceWheel.position.z = -0.005;
        const balRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.225, 0.016, 16, 48),
            this.accentGoldMat
        );
        this.balanceWheel.add(balRim);

        const balCross = new THREE.Mesh(
            new THREE.BoxGeometry(0.44, 0.02, 0.012),
            this.accentGoldMat
        );
        this.balanceWheel.add(balCross);

        // Blued hairspring spiral accent
        const springRing1 = new THREE.Mesh(
            new THREE.TorusGeometry(0.095, 0.006, 8, 32),
            this.bluedSteelMat
        );
        springRing1.position.z = 0.012;
        this.balanceWheel.add(springRing1);
        const springRing2 = new THREE.Mesh(
            new THREE.TorusGeometry(0.06, 0.005, 8, 24),
            this.bluedSteelMat
        );
        springRing2.position.z = 0.014;
        this.balanceWheel.add(springRing2);

        this.tourbillonCage.add(this.balanceWheel);

        // Center Crimson Ruby Jewel in Gold Chaton
        const chaton = new THREE.Mesh(
            new THREE.TorusGeometry(0.044, 0.012, 12, 24),
            this.accentGoldMat
        );
        chaton.position.z = 0.026;
        this.tourbillonCage.add(chaton);

        const ruby = new THREE.Mesh(
            new THREE.CylinderGeometry(0.038, 0.038, 0.022, 20),
            this.rubyMat
        );
        ruby.rotation.x = Math.PI / 2;
        ruby.position.z = 0.026;
        this.tourbillonCage.add(ruby);

        g.add(this.tourbillonCage);

        // Horizontal Polished Bridge spanning the tourbillon opening
        const bridge = new THREE.Mesh(
            new THREE.BoxGeometry(0.72, 0.042, 0.018),
            this.accentGoldMat
        );
        bridge.position.set(0, ty, tz + 0.036);
        g.add(bridge);
    }

    buildGearTrain() {
        const g = this.layers.gearTrain;
        const z = -0.045;

        // Skeletonized Mainplate Ring
        const plateShape = new THREE.Shape();
        plateShape.absarc(0, 0, 1.18, 0, Math.PI * 2, false);
        // Sculpted skeleton cutouts
        const cut1 = new THREE.Path();
        cut1.absarc(-0.48, 0.35, 0.34, 0, Math.PI * 2, true);
        plateShape.holes.push(cut1);
        const cut2 = new THREE.Path();
        cut2.absarc(0.46, 0.28, 0.36, 0, Math.PI * 2, true);
        plateShape.holes.push(cut2);
        const cut3 = new THREE.Path();
        cut3.absarc(0, -0.56, 0.35, 0, Math.PI * 2, true);
        plateShape.holes.push(cut3);

        const plateGeom = new THREE.ExtrudeGeometry(plateShape, {
            depth: 0.05,
            bevelEnabled: true,
            bevelThickness: 0.01,
            bevelSize: 0.01,
            bevelSegments: 2
        });
        plateGeom.center();
        const plateMesh = new THREE.Mesh(plateGeom, this.rhodiumMat);
        plateMesh.position.z = z - 0.04;
        g.add(plateMesh);

        // Meshing Mechanical Cogwheels
        this.gears = [];
        const gearSpecs = [
            { x: 0.0, y: 0.02, r: 0.44, teeth: 32, speed: 0.35, mat: this.brassGearMat, zOff: 0.015 },
            { x: -0.56, y: 0.42, r: 0.36, teeth: 26, speed: -0.43, mat: this.accentGoldMat, zOff: 0.02 },
            { x: 0.56, y: 0.36, r: 0.38, teeth: 28, speed: -0.40, mat: this.rhodiumMat, zOff: 0.005 },
            { x: 0.46, y: -0.34, r: 0.28, teeth: 20, speed: 0.56, mat: this.brassGearMat, zOff: 0.012 },
            { x: -0.48, y: -0.32, r: 0.26, teeth: 18, speed: 0.62, mat: this.brassGearMat, zOff: 0.018 }
        ];

        gearSpecs.forEach(spec => {
            const gearMesh = new THREE.Mesh(
                createGearGeometry(spec.r, spec.r * 0.72, spec.teeth, 0.03),
                spec.mat
            );
            gearMesh.position.set(spec.x, spec.y, z + spec.zOff);
            g.add(gearMesh);

            // Ruby jewel bearing at axle center
            const jewel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.055, 0.055, 0.055, 16),
                this.rubyMat
            );
            jewel.rotation.x = Math.PI / 2;
            jewel.position.set(spec.x, spec.y, z + spec.zOff);
            g.add(jewel);

            const goldCollar = new THREE.Mesh(
                new THREE.TorusGeometry(0.06, 0.014, 10, 20),
                this.accentGoldMat
            );
            goldCollar.position.set(spec.x, spec.y, z + spec.zOff - 0.025);
            g.add(goldCollar);

            this.gears.push({ mesh: gearMesh, speed: spec.speed });
        });

        // Rear Decorative Côtes de Genève Bridges visible from Caseback
        const bridgeArc = new THREE.Shape();
        bridgeArc.absarc(0, 0, 1.12, 0.25, Math.PI - 0.25, false);
        bridgeArc.absarc(0, 0, 0.42, Math.PI - 0.25, 0.25, true);
        bridgeArc.closePath();

        const rearBridgeGeom = new THREE.ExtrudeGeometry(bridgeArc, {
            depth: 0.038,
            bevelEnabled: true,
            bevelThickness: 0.008,
            bevelSize: 0.008,
            bevelSegments: 2
        });
        rearBridgeGeom.center();
        const rearBridge = new THREE.Mesh(rearBridgeGeom, this.rhodiumMat);
        rearBridge.position.set(0, 0.34, z - 0.085);
        g.add(rearBridge);

        // Blued steel movement screws along the rear bridge
        [
            [-0.75, 0.45],
            [0.75, 0.45],
            [0, 0.85],
            [-0.35, 0.72],
            [0.35, 0.72]
        ].forEach(([sx, sy]) => {
            const screw = new THREE.Mesh(
                new THREE.CylinderGeometry(0.036, 0.036, 0.024, 16),
                this.bluedSteelMat
            );
            screw.rotation.x = Math.PI / 2;
            screw.position.set(sx, sy, z - 0.112);
            g.add(screw);
        });
    }

    buildCaseback() {
        const g = this.layers.caseback;
        const z = -0.22;

        // 22K Gold Oscillating Half-Moon Rotor (swings dynamically!)
        this.rotorPivot = new THREE.Group();
        this.rotorPivot.position.set(0, 0, z + 0.048);

        const rotorShape = new THREE.Shape();
        rotorShape.absarc(0, 0, 1.06, -Math.PI * 0.92, -Math.PI * 0.08, false);
        rotorShape.lineTo(0.24, -0.05);
        rotorShape.absarc(0, 0, 0.24, -0.2, Math.PI + 0.2, false);
        rotorShape.closePath();

        // Skeleton window inside rotor
        const rHole = new THREE.Path();
        rHole.absarc(0, 0, 0.72, -Math.PI * 0.8, -Math.PI * 0.2, false);
        rHole.absarc(0, 0, 0.42, -Math.PI * 0.2, -Math.PI * 0.8, true);
        rHole.closePath();
        rotorShape.holes.push(rHole);

        const rotorGeom = new THREE.ExtrudeGeometry(rotorShape, {
            depth: 0.036,
            bevelEnabled: true,
            bevelThickness: 0.008,
            bevelSize: 0.008,
            bevelSegments: 2
        });
        const rotorMesh = new THREE.Mesh(rotorGeom, this.rotorGoldMat);
        rotorMesh.position.z = -0.018;
        this.rotorPivot.add(rotorMesh);

        // Central rotor ball-bearing hub
        const hub = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.16, 0.06, 24),
            this.rhodiumMat
        );
        hub.rotation.x = Math.PI / 2;
        this.rotorPivot.add(hub);

        const hubRuby = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.072, 16),
            this.rubyMat
        );
        hubRuby.rotation.x = Math.PI / 2;
        this.rotorPivot.add(hubRuby);

        g.add(this.rotorPivot);

        // Exhibition Caseback Outer Ring
        const backFrame = new THREE.Mesh(
            new THREE.TorusGeometry(1.26, 0.145, 24, 96),
            this.caseMat
        );
        backFrame.scale.set(1, 1, 0.48);
        backFrame.position.z = z;
        g.add(backFrame);

        // 6 Caseback Security Screws
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
            const s = new THREE.Mesh(
                new THREE.CylinderGeometry(0.038, 0.038, 0.04, 16),
                this.accentGoldMat
            );
            s.rotation.x = Math.PI / 2;
            s.position.set(Math.cos(a) * 1.29, Math.sin(a) * 1.29, z - 0.058);
            g.add(s);
        }

        // Rear Sapphire Exhibition Glass
        const backGlass = new THREE.Mesh(
            new THREE.CircleGeometry(1.16, 64),
            this.sapphireMat
        );
        backGlass.rotation.y = Math.PI;
        backGlass.position.z = z - 0.055;
        g.add(backGlass);

        // Engraved Genevan Hallmark Inscription Ring around caseback rim
        const inscriptionGeom = new THREE.RingGeometry(1.16, 1.38, 96);
        const pos = inscriptionGeom.attributes.position;
        const uv = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
            uv[i * 2] = pos.getX(i) / (1.38 * 2.05) + 0.5;
            uv[i * 2 + 1] = pos.getY(i) / (1.38 * 2.05) + 0.5;
        }
        inscriptionGeom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        const inscriptionMat = new THREE.MeshBasicMaterial({
            map: createCasebackRingTexture(),
            transparent: true,
            depthWrite: false
        });
        const inscriptionRing = new THREE.Mesh(inscriptionGeom, inscriptionMat);
        inscriptionRing.rotation.y = Math.PI;
        inscriptionRing.position.z = z - 0.072;
        g.add(inscriptionRing);
    }

    buildAstrolabeAndParticles() {
        const preset = FINISH_PRESETS[this.finish] || FINISH_PRESETS['rose-gold'];

        this.astrolabeGroup = new THREE.Group();
        this.stageRoot.add(this.astrolabeGroup);

        this.astrolabeMat = new THREE.MeshBasicMaterial({
            color: preset.ringColor,
            transparent: true,
            opacity: 0.24
        });

        // Two sculptural celestial astrolabe meridian rings
        this.ringOuter = new THREE.Mesh(
            new THREE.TorusGeometry(2.55, 0.0055, 12, 140),
            this.astrolabeMat
        );
        this.ringOuter.rotation.set(0.65, 0.4, 0.2);
        this.astrolabeGroup.add(this.ringOuter);

        this.ringInner = new THREE.Mesh(
            new THREE.TorusGeometry(2.15, 0.004, 12, 120),
            this.astrolabeMat
        );
        this.ringInner.rotation.set(-0.55, 0.72, 0.1);
        this.astrolabeGroup.add(this.ringInner);

        // 4 cardinal gold astrolabe nodes on outer ring
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            const node = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.035, 0),
                this.accentGoldMat
            );
            node.position.set(Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0);
            this.ringOuter.add(node);
        }

        // Floating Golden Horological Dust Motes
        const count = 130;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const r = 1.9 + Math.random() * 3.8;
            const theta = Math.random() * Math.PI * 2;
            const phi = (Math.random() - 0.5) * Math.PI * 0.85;
            positions[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
            positions[i * 3 + 1] = Math.sin(phi) * r * 0.75;
            positions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r - 0.6;
        }

        const partGeom = new THREE.BufferGeometry();
        partGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        this.particleMat = new THREE.PointsMaterial({
            color: preset.ringColor,
            size: 0.028,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.particles = new THREE.Points(partGeom, this.particleMat);
        this.stageRoot.add(this.particles);
    }

    setMode(mode) {
        this.mode = mode;
        if (mode === 'assembled') {
            this.targetExplode = 0;
            this.targetFlip = 0;
            this.targetRotY = -0.26;
            this.targetRotX = 0.14;
        } else if (mode === 'exploded') {
            this.targetExplode = 1;
            this.targetFlip = 0;
            this.targetRotY = -0.68;
            this.targetRotX = 0.24;
        } else if (mode === 'caseback') {
            this.targetExplode = 0;
            this.targetFlip = 1;
            this.targetRotY = 0.24;
            this.targetRotX = 0.12;
        }
    }

    setFinish(finishKey) {
        const preset = FINISH_PRESETS[finishKey];
        if (!preset) return;
        this.finish = finishKey;

        this.caseMat.color.setHex(preset.caseColor);
        this.caseMat.metalness = preset.caseMetalness;
        this.caseMat.roughness = preset.caseRoughness;

        this.caseBrushedMat.color.setHex(preset.caseColor);
        this.caseBrushedMat.roughness = Math.min(preset.caseRoughness + 0.14, 0.4);

        this.accentGoldMat.color.setHex(preset.accentColor);
        this.leatherMat.color.setHex(preset.strapColor);
        this.secondHandMat.color.setHex(preset.secondHandColor);

        this.dialMat.map = createDialTexture(finishKey);
        this.dialMat.needsUpdate = true;

        if (this.astrolabeMat) this.astrolabeMat.color.setHex(preset.ringColor);
        if (this.particleMat) this.particleMat.color.setHex(preset.ringColor);
    }

    focusCaliberLayer(layerIdx) {
        this.focusLayer = layerIdx;
        if (layerIdx === 4) {
            this.setMode('caseback');
            this.targetRotY = 0.32;
            this.targetRotX = 0.16;
        } else {
            this.setMode('exploded');
            const angles = [
                { y: -0.58, x: 0.26 }, // Sapphire
                { y: -0.42, x: 0.16 }, // Dial
                { y: -0.78, x: 0.22 }, // Tourbillon
                { y: -1.02, x: 0.26 }  // Gear Train
            ];
            const a = angles[layerIdx] || { y: -0.68, x: 0.22 };
            this.targetRotY = a.y;
            this.targetRotX = a.x;
        }
    }

    resetView() {
        this.setMode(this.mode);
    }

    bindEvents() {
        const dom = this.renderer.domElement;

        if (this.options.interactive) {
            dom.style.cursor = 'grab';

            this.onPointerDown = (e) => {
                this.isDragging = true;
                this.dragStartX = e.clientX;
                this.dragStartY = e.clientY;
                dom.style.cursor = 'grabbing';
            };

            this.onPointerMove = (e) => {
                const rect = this.container.getBoundingClientRect();
                this.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                this.pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;

                if (!this.isDragging) return;
                const dx = e.clientX - this.dragStartX;
                const dy = e.clientY - this.dragStartY;
                this.dragStartX = e.clientX;
                this.dragStartY = e.clientY;

                this.targetRotY += dx * 0.0085;
                this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + dy * 0.0065, -0.75, 0.75);
            };

            this.onPointerUp = () => {
                if (!this.isDragging) return;
                this.isDragging = false;
                dom.style.cursor = 'grab';
            };

            this.onDblClick = () => {
                this.resetView();
            };

            dom.addEventListener('pointerdown', this.onPointerDown);
            window.addEventListener('pointermove', this.onPointerMove);
            window.addEventListener('pointerup', this.onPointerUp);
            dom.addEventListener('dblclick', this.onDblClick);
        }

        this.resizeObserver = new ResizeObserver(() => this.handleResize());
        this.resizeObserver.observe(this.container);
    }

    handleResize() {
        if (this.disposed) return;
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;
        if (w <= 0 || h <= 0) return;

        this.camera.aspect = w / h;
        // Responsive camera pull-back on narrow screens
        const narrowFactor = w < 640 ? 1.28 : w < 1024 ? 1.12 : 1.0;
        this.camera.position.z = this.options.cameraZ * narrowFactor;
        this.stageRoot.position.x = w < 1024 ? 0 : this.options.offsetX;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
    }

    setupVisibilityObserver() {
        this.intersectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    this.isVisible = entry.isIntersecting;
                });
            },
            { threshold: 0.02 }
        );
        this.intersectionObserver.observe(this.container);
    }

    updateClockHands() {
        const now = new Date();
        const ms = now.getMilliseconds();
        const sec = now.getSeconds() + ms / 1000;
        const min = now.getMinutes() + sec / 60;
        const hr = (now.getHours() % 12) + min / 60;

        this.hourHandPivot.rotation.z = -(hr / 12) * Math.PI * 2;
        this.minuteHandPivot.rotation.z = -(min / 60) * Math.PI * 2;
        this.secondHandPivot.rotation.z = -(sec / 60) * Math.PI * 2;
    }

    animate() {
        if (this.disposed) return;
        this.rafId = requestAnimationFrame(() => this.animate());

        if (!this.isVisible) return;

        const elapsed = this.clock.getElapsedTime();

        // Smooth interpolation for explode & flip states
        this.explodeAmount += (this.targetExplode - this.explodeAmount) * 0.065;
        this.flipAmount += (this.targetFlip - this.flipAmount) * 0.065;

        // Apply Z-axis layer explosion
        this.layerZConfig.forEach(item => {
            item.group.position.z = THREE.MathUtils.lerp(item.rest, item.exploded, this.explodeAmount);
        });

        // Smooth watch orbit + subtle floating levitation + pointer parallax
        const parallaxY = this.isDragging ? 0 : this.pointerX * 0.14;
        const parallaxX = this.isDragging ? 0 : this.pointerY * 0.09;
        const flipAngle = this.flipAmount * Math.PI;

        this.currentRotY += (this.targetRotY + parallaxY + flipAngle - this.currentRotY) * 0.065;
        this.currentRotX += (this.targetRotX + parallaxX - this.currentRotX) * 0.065;

        this.watchPivot.rotation.y = this.currentRotY;
        this.watchPivot.rotation.x = this.currentRotX;
        this.watchPivot.position.y = Math.sin(elapsed * 1.15) * 0.055;

        // Live mechanical animations
        this.updateClockHands();

        // Flying tourbillon cage rotation + 4Hz oscillating balance wheel + escape wheel
        this.tourbillonCage.rotation.z = -elapsed * 0.42;
        this.balanceWheel.rotation.z = Math.sin(elapsed * 22.0) * 0.48;
        this.escapeWheel.rotation.z = elapsed * 2.4;

        // Interlocking gear train rotation
        for (let i = 0; i < this.gears.length; i++) {
            this.gears[i].mesh.rotation.z = elapsed * this.gears[i].speed;
        }

        // 22K Gold Micro-Rotor smooth gravity oscillation
        if (this.rotorPivot) {
            this.rotorPivot.rotation.z =
                Math.sin(elapsed * 0.9) * 0.52 + this.currentRotY * 0.45;
        }

        // Subtle sweeping specular key light response
        this.goldFillLight.position.x = 2.6 + Math.sin(elapsed * 0.6) * 0.9;
        this.goldFillLight.position.y = -2.4 + Math.cos(elapsed * 0.5) * 0.8;

        // Celestial astrolabe rings & golden dust drift
        if (this.ringOuter && this.ringInner) {
            this.ringOuter.rotation.z = elapsed * 0.065;
            this.ringOuter.rotation.y = 0.4 + Math.sin(elapsed * 0.25) * 0.12;
            this.ringInner.rotation.z = -elapsed * 0.095;
            this.ringInner.rotation.x = -0.55 + Math.cos(elapsed * 0.22) * 0.1;
        }
        if (this.particles) {
            this.particles.rotation.y = elapsed * 0.025;
            this.particles.rotation.x = Math.sin(elapsed * 0.18) * 0.04;
        }

        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.rafId);
        if (this.resizeObserver) this.resizeObserver.disconnect();
        if (this.intersectionObserver) this.intersectionObserver.disconnect();
        if (this.onPointerDown) {
            this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
            window.removeEventListener('pointermove', this.onPointerMove);
            window.removeEventListener('pointerup', this.onPointerUp);
            this.renderer.domElement.removeEventListener('dblclick', this.onDblClick);
        }
        if (this.envRT) this.envRT.dispose();
        this.renderer.dispose();
        if (this.renderer.domElement.parentNode) {
            this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
        }
    }
}
