import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ProjectModelId } from '../data/portfolioData';
import { disposeObject3D } from '../three/disposeObject';
import { isWebGLAvailable, prefersReducedMotion } from '../three/webglSupport';

interface ModelInspector3DProps {
  modelId: ProjectModelId;
  wireframe: boolean;
  autoRotate: boolean;
  resetSignal: number;
  theme: 'dark' | 'light';
}

interface AnimatedRig {
  update: (t: number) => void;
}

/**
 * Generates a Pavia-style spatial hyperspectral land-cover classification texture
 * for the top spatial plane (X × Y) of the HSI cube.
 */
function createHSISpatialTopTexture(variant: 'rgb' | 'ndvi' | 'class' = 'rgb'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grid = 16;
    const cell = canvas.width / grid;
    const palettes = {
      rgb: ['#334155', '#475569', '#15803d', '#166534', '#a16207', '#0ea5e9', '#94a3b8', '#78350f'],
      ndvi: ['#1e293b', '#14532d', '#16a34a', '#4ade80', '#bbf7d0', '#334155', '#22c55e', '#0f172a'],
      class: ['#38bdf8', '#f472b6', '#22c55e', '#facc15', '#a855f7', '#fb7185', '#d6b88d', '#60a5fa'],
    }[variant];

    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        // Deterministic spatial urban + vegetation cluster pattern
        const hash = Math.abs(Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233) * 43758.5453);
        const idx = Math.floor((hash % 1) * palettes.length);
        ctx.fillStyle = palettes[idx];
        ctx.fillRect(x * cell, y * cell, cell, cell);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x * cell, y * cell, cell, cell);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  return tex;
}

/**
 * Generates a continuous 311-band hyperspectral wavelength cross-section texture (400nm - 2500nm)
 * including realistic VNIR/NIR/SWIR gradients and atmospheric absorption trenches.
 */
function createHSISpectralSideTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cols = 32;
    const colW = canvas.width / cols;
    const bandStops: Array<[number, string]> = [
      [0.0, '#1e3a8a'],   // 400nm Blue
      [0.14, '#0284c7'],  // 480nm Cyan
      [0.24, '#10b981'],  // 550nm Green peak
      [0.34, '#84cc16'],  // 680nm Red-edge start
      [0.44, '#f59e0b'],  // 750nm Red-edge jump
      [0.54, '#f43f5e'],  // 950nm NIR plateau
      [0.62, '#111827'],  // 1400nm H2O absorption trench
      [0.72, '#c084fc'],  // 1650nm SWIR-1
      [0.82, '#0f172a'],  // 1900nm H2O absorption trench
      [0.92, '#d6b88d'],  // 2200nm SWIR-2
      [1.0, '#7c2d12'],   // 2500nm Thermal edge
    ];

    for (let x = 0; x < cols; x++) {
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      const jitter = Math.sin(x * 1.7) * 0.025;
      bandStops.forEach(([stop, color]) => {
        grad.addColorStop(THREE.MathUtils.clamp(stop + jitter, 0, 1), color);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(x * colW, 0, colW + 0.5, canvas.height);

      // Subtle vertical pixel profile trace
      ctx.fillStyle = x % 3 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(x * colW, 0, 1.5, canvas.height);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a crisp miniature ATS LaTeX Resume Sheet CanvasTexture for the Recruitment Agent.
 */
function createResumeSheetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#faf8f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('PARTH AMBURLE', 20, 34);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(20, 44, 216, 2.5);

    // Sub-meta
    ctx.fillStyle = '#64748b';
    ctx.font = '10px sans-serif';
    ctx.fillText('AI / ML Engineer  •  ATS Verified PDF', 20, 62);

    // Sections
    const sections = [88, 154, 224, 286];
    sections.forEach((y, idx) => {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(20, y, 76, 5);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(20, y + 12, 210, 4);
      ctx.fillRect(20, y + 22, 185, 4);
      ctx.fillRect(20, y + 32, 198 - idx * 8, 4);
    });

    // HITL Approved Stamp
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2;
    ctx.strokeRect(148, 288, 86, 28);
    ctx.fillStyle = '#16a34a';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('ATS 98% FIT', 157, 306);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a crisp Digital Kitchen Token Display CanvasTexture for Hotel Ajit & Biryani House.
 */
function createBiryaniTokenTexture(tokenLabel: string, statusText: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich dark display background
    ctx.fillStyle = '#18130f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer saffron/gold border
    ctx.strokeStyle = '#d6b88d';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    // Top accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(10, 10, canvas.width - 20, 34);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HOTEL AJIT & BIRYANI HOUSE', canvas.width / 2, 27);

    // Main token text
    ctx.fillStyle = '#faf8f5';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(tokenLabel, canvas.width / 2, 92);

    // Subtitle
    ctx.fillStyle = '#d6b88d';
    ctx.font = '13px sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, 128);

    // Divider
    ctx.fillStyle = 'rgba(214, 184, 141, 0.35)';
    ctx.fillRect(36, 148, canvas.width - 72, 2);

    // Status pill
    ctx.fillStyle = accent;
    ctx.fillRect(68, 162, canvas.width - 136, 32);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(statusText, canvas.width / 2, 178);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an authentic numbered 2048 tile texture.
 */
function create2048TileTexture(value: number, bg: string, fg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 122, 122);

    ctx.fillStyle = fg;
    ctx.font = `bold ${value >= 1024 ? 36 : value >= 128 ? 44 : 52}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(value), 64, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildProjectModel(modelId: ProjectModelId, wireframe: boolean): { group: THREE.Group; rig: AnimatedRig } {
  const root = new THREE.Group();
  let updateFn: (t: number) => void = () => {};

  const roseMat = new THREE.MeshPhysicalMaterial({
    color: 0xf472b6,
    emissive: 0x9d174d,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.65,
    wireframe,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd6b88d,
    roughness: 0.28,
    metalness: 0.85,
    wireframe,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x818cf8,
    emissive: 0x312e81,
    emissiveIntensity: 0.25,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.74,
    wireframe,
  });

  if (modelId === 'siglip-lpformer') {
    // 1. REAL 3D HYPERSPECTRAL DATA CUBE (Spatial X×Y top + 311 continuous λ wavelength bands on sides)
    const topSpatialTex = createHSISpatialTopTexture('rgb');
    const sideSpectralTex = createHSISpectralSideTexture();
    const bottomClassTex = createHSISpatialTopTexture('class');

    const topMat = new THREE.MeshStandardMaterial({ map: topSpatialTex, roughness: 0.35, wireframe });
    const sideMat = new THREE.MeshStandardMaterial({ map: sideSpectralTex, roughness: 0.25, wireframe });
    const bottomMat = new THREE.MeshStandardMaterial({ map: bottomClassTex, roughness: 0.35, wireframe });

    // [right, left, top, bottom, front, back]
    const cubeMaterials = [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];
    const hsiCube = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 1.75), cubeMaterials);
    hsiCube.position.y = 0.28;
    root.add(hsiCube);

    const cubeWireframe = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.78, 1.48, 1.78)),
      new THREE.LineBasicMaterial({ color: 0xd6b88d, transparent: true, opacity: 0.6 })
    );
    cubeWireframe.position.copy(hsiCube.position);
    root.add(cubeWireframe);

    // 2. Extracted Exploded Geospatial Layers Below (NDVI & Dense Segmentation Map)
    const ndviLayer = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.04, 1.75),
      new THREE.MeshStandardMaterial({ map: createHSISpatialTopTexture('ndvi'), transparent: true, opacity: 0.9, wireframe })
    );
    ndviLayer.position.y = -0.68;
    root.add(ndviLayer);

    const classLayer = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.04, 1.75),
      new THREE.MeshStandardMaterial({ map: bottomClassTex, transparent: true, opacity: 0.95, wireframe })
    );
    classLayer.position.y = -0.96;
    root.add(classLayer);

    // 3. Laser Wavelength Scanner Plane sweeping along λ axis
    const scanPlane = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.025, 1.94),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, wireframe })
    );
    root.add(scanPlane);

    const scanRim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.96, 0.03, 1.96)),
      new THREE.LineBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.9 })
    );
    root.add(scanRim);

    // 4. 3D Spectral Reflectance Signature Curve along λ depth
    const sigPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const y = 0.98 - u * 1.42;
      // Vegetation/mineral reflectance profile (green peak + red-edge jump + water absorption dips)
      const reflectance =
        0.15 +
        0.22 * Math.exp(-Math.pow((u - 0.22) * 8, 2)) +
        0.45 * (1 / (1 + Math.exp(-(u - 0.4) * 18))) * (1 - 0.55 * Math.exp(-Math.pow((u - 0.62) * 14, 2))) *
          (1 - 0.65 * Math.exp(-Math.pow((u - 0.82) * 16, 2)));
      sigPoints.push(new THREE.Vector3(1.12 + reflectance * 0.55, y, 1.12));
    }
    const sigCurve = new THREE.CatmullRomCurve3(sigPoints);
    const sigTube = new THREE.Mesh(
      new THREE.TubeGeometry(sigCurve, 48, 0.026, 8, false),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    root.add(sigTube);

    updateFn = (t: number) => {
      const scanY = 0.28 + Math.sin(t * 1.35) * 0.68;
      scanPlane.position.y = scanY;
      scanRim.position.y = scanY;
      ndviLayer.position.y = -0.68 + Math.sin(t * 1.2) * 0.025;
      classLayer.position.y = -0.98 - Math.sin(t * 1.2) * 0.025;
    };
  } else if (modelId === 'ai-creative-director') {
    // 4-AGENT AUDIO STUDIO + LIVE 3D ACOUSTIC SPECTRUM ANALYZER
    const barCount = 28;
    const bars: THREE.Mesh[] = [];
    for (let i = 0; i < barCount; i++) {
      const angle = (i / barCount) * Math.PI * 2;
      const barMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xf472b6 : 0xd6b88d,
        emissive: i % 2 === 0 ? 0x831843 : 0x78350f,
        emissiveIntensity: 0.4,
        roughness: 0.25,
        metalness: 0.6,
        wireframe,
      });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1, 0.085), barMat);
      bar.position.set(Math.cos(angle) * 0.88, 0, Math.sin(angle) * 0.88);
      bar.lookAt(0, 0, 0);
      bars.push(bar);
      root.add(bar);
    }

    // Center Mastering Core
    const masterCore = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 24), roseMat);
    root.add(masterCore);

    // 4 Synchronized Agent Nodes (Script -> Style -> Voice -> Audio Mix)
    const agentColors = [0x38bdf8, 0xc084fc, 0xf472b6, 0xd6b88d];
    const outerRadius = 1.62;
    const pipelineRing = new THREE.Mesh(new THREE.TorusGeometry(outerRadius, 0.018, 16, 96), goldMat);
    pipelineRing.rotation.x = Math.PI / 2;
    root.add(pipelineRing);

    agentColors.forEach((hex, i) => {
      const angle = (i * Math.PI) / 2;
      const agentMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.35,
          roughness: 0.25,
          metalness: 0.7,
          wireframe,
        })
      );
      agentMesh.position.set(Math.cos(angle) * outerRadius, 0.08, Math.sin(angle) * outerRadius);
      root.add(agentMesh);
    });

    // Traveling Audio/JSON Data Packet around Agent Ring
    const packet = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    root.add(packet);

    updateFn = (t: number) => {
      bars.forEach((bar, i) => {
        const amp = 0.35 + Math.abs(Math.sin(t * 3.4 + i * 0.48) * Math.cos(t * 1.7 + i * 0.25)) * 0.95;
        bar.scale.y = amp;
      });
      const pAngle = t * 1.6;
      packet.position.set(Math.cos(pAngle) * outerRadius, 0.08, Math.sin(pAngle) * outerRadius);
      masterCore.scale.setScalar(1 + Math.sin(t * 4.0) * 0.05);
    };
  } else if (modelId === 'resume-builder-agent') {
    // LANGGRAPH DUAL-LLM PIPELINE + COMPILED ATS LATEX RESUME SHEET
    const resumeTex = createResumeSheetTexture();
    const resumeCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 1.56, 0.04),
      [
        goldMat,
        goldMat,
        goldMat,
        goldMat,
        new THREE.MeshStandardMaterial({ map: resumeTex, roughness: 0.4, wireframe }),
        new THREE.MeshStandardMaterial({ map: resumeTex, roughness: 0.4, wireframe }),
      ]
    );
    resumeCard.position.set(0, 0.05, 0);
    root.add(resumeCard);

    // Dual-LLM Routing Rings (Gemini Flash Primary + Ollama Local Fallback)
    const geminiRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.022, 16, 84), glassMat);
    geminiRing.rotation.set(Math.PI / 3.4, 0.3, 0);
    root.add(geminiRing);

    const ollamaRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.02, 16, 84), goldMat);
    ollamaRing.rotation.set(-Math.PI / 3.2, -0.35, 0.2);
    root.add(ollamaRing);

    // 4 Graph Nodes (Gmail OAuth -> Fraud Screen -> Fit Score -> HITL Guard)
    const nodeHexes = [0x38bdf8, 0xf59e0b, 0xf472b6, 0x22c55e];
    const nodes: THREE.Mesh[] = [];
    nodeHexes.forEach((hex, i) => {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const n = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.35,
          roughness: 0.25,
          metalness: 0.6,
          wireframe,
        })
      );
      n.position.set(Math.cos(angle) * 1.42, Math.sin(angle * 2) * 0.28, Math.sin(angle) * 1.42);
      nodes.push(n);
      root.add(n);
    });

    updateFn = (t: number) => {
      resumeCard.rotation.y = Math.sin(t * 0.9) * 0.22;
      nodes.forEach((n, idx) => {
        n.rotation.y = t + idx;
      });
    };
  } else if (modelId === 'ajit-biryani') {
    // DIGITAL KITCHEN TOKEN & LIVE ORDER QUEUE DISPLAY
    const mainTokenTex = createBiryaniTokenTexture(
      'TOKEN #042',
      'STATUS: PREPARING',
      'Karanjade, Panvel  •  5% GST  •  UPI/Cash',
      '#f59e0b'
    );
    const tokenDisplay = new THREE.Mesh(
      new THREE.BoxGeometry(1.78, 1.24, 0.06),
      [
        goldMat,
        goldMat,
        goldMat,
        goldMat,
        new THREE.MeshStandardMaterial({ map: mainTokenTex, roughness: 0.32, wireframe }),
        new THREE.MeshStandardMaterial({ map: mainTokenTex, roughness: 0.32, wireframe }),
      ]
    );
    tokenDisplay.position.set(0, 0.12, 0.24);
    root.add(tokenDisplay);

    // Floating stack of pending queue cards behind the main token display
    const queueSpecs = [
      { token: 'TOKEN #043', status: 'RECEIVED', sub: 'Live Queue  •  EN / MR', accent: '#38bdf8', z: -0.22, y: 0.04, x: 0.14 },
      { token: 'TOKEN #044', status: 'RECEIVED', sub: 'Live Queue  •  Dine-In', accent: '#a855f7', z: -0.52, y: -0.06, x: -0.12 },
      { token: 'TOKEN #045', status: 'QUEUED', sub: 'Live Queue  •  Takeaway', accent: '#22c55e', z: -0.82, y: -0.16, x: 0.1 },
    ];
    const queueCards: Array<{ mesh: THREE.Mesh; baseY: number; baseX: number; phase: number }> = [];
    queueSpecs.forEach((spec, idx) => {
      const qTex = createBiryaniTokenTexture(spec.token, `STATUS: ${spec.status}`, spec.sub, spec.accent);
      const qMat = new THREE.MeshStandardMaterial({
        map: qTex,
        roughness: 0.38,
        transparent: true,
        opacity: 0.9 - idx * 0.12,
        wireframe,
      });
      const qCard = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 1.02, 0.035),
        [goldMat, goldMat, goldMat, goldMat, qMat, qMat]
      );
      qCard.position.set(spec.x, spec.y, spec.z);
      root.add(qCard);
      queueCards.push({ mesh: qCard, baseY: spec.y, baseX: spec.x, phase: idx * 1.15 });
    });

    // Progress ring with orbiting order pulse
    const queueRingRadius = 1.68;
    const queueRing = new THREE.Mesh(
      new THREE.TorusGeometry(queueRingRadius, 0.02, 16, 96),
      goldMat
    );
    queueRing.rotation.x = Math.PI / 2;
    queueRing.position.y = -0.68;
    root.add(queueRing);

    // 4 animated status beacon nodes: Received -> Preparing -> Ready -> Served
    const stageColors = [0x38bdf8, 0xf59e0b, 0x22c55e, 0xf472b6];
    const stageBeacons: THREE.Mesh[] = [];
    stageColors.forEach((hex, idx) => {
      const angle = (idx * Math.PI) / 2 + Math.PI / 4;
      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.45,
          roughness: 0.22,
          metalness: 0.65,
          wireframe,
        })
      );
      beacon.position.set(
        Math.cos(angle) * queueRingRadius,
        -0.68,
        Math.sin(angle) * queueRingRadius
      );
      stageBeacons.push(beacon);
      root.add(beacon);
    });

    // Orbiting order pulse traveling around the 4-stage progress ring
    const orderPulse = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff7ed })
    );
    root.add(orderPulse);

    updateFn = (t: number) => {
      tokenDisplay.position.y = 0.12 + Math.sin(t * 1.5) * 0.05;
      tokenDisplay.rotation.y = Math.sin(t * 0.8) * 0.08;

      queueCards.forEach((card) => {
        card.mesh.position.y = card.baseY + Math.sin(t * 1.3 + card.phase) * 0.045;
        card.mesh.position.x = card.baseX + Math.cos(t * 0.9 + card.phase) * 0.03;
      });

      const activeStage = Math.floor(t * 1.2) % stageBeacons.length;
      stageBeacons.forEach((beacon, idx) => {
        const isCurrent = idx === activeStage;
        const scale = isCurrent ? 1.25 + Math.sin(t * 6) * 0.1 : 0.92;
        beacon.scale.setScalar(scale);
        beacon.position.y = -0.68 + (isCurrent ? 0.14 : Math.sin(t * 2 + idx) * 0.04);
        beacon.rotation.y = t * 1.4 + idx;
      });

      const pAngle = t * 1.45;
      orderPulse.position.set(
        Math.cos(pAngle) * queueRingRadius,
        -0.68 + Math.sin(t * 4) * 0.03,
        Math.sin(pAngle) * queueRingRadius
      );
    };
  } else if (modelId === 'pharmascheduler') {
    // 3D MULTI-REACTOR GANTT BATCH SCHEDULER
    const laneHeights = [0.65, 0.0, -0.65];
    const trackMat = new THREE.MeshStandardMaterial({ color: 0x3b352f, roughness: 0.6, metalness: 0.5, wireframe });

    const animatedBlocks: Array<{ mesh: THREE.Mesh; baseX: number; speed: number; range: number }> = [];
    const blockColors = [0xf472b6, 0xd6b88d, 0x38bdf8, 0xc084fc];

    laneHeights.forEach((y, laneIdx) => {
      // Reactor rail bar
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.05, 0.16), trackMat);
      rail.position.set(0, y - 0.16, 0);
      root.add(rail);

      // Scheduled non-overlapping batch blocks on each reactor track
      const slots = [-0.95, -0.1, 0.85];
      slots.forEach((slotX, sIdx) => {
        const w = sIdx === 1 ? 0.62 : 0.48;
        const hex = blockColors[(laneIdx + sIdx) % blockColors.length];
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(w, 0.26, 0.34),
          new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.25,
            roughness: 0.25,
            metalness: 0.45,
            wireframe,
          })
        );
        block.position.set(slotX, y, 0);
        root.add(block);
        animatedBlocks.push({
          mesh: block,
          baseX: slotX,
          speed: 0.8 + laneIdx * 0.25,
          range: 0.09,
        });
      });
    });

    // Outer Constraint Solver Frame
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.05, 2.05, 0.72)),
      new THREE.LineBasicMaterial({ color: 0xd6b88d, transparent: true, opacity: 0.45 })
    );
    root.add(frame);

    updateFn = (t: number) => {
      animatedBlocks.forEach((b, i) => {
        b.mesh.position.x = b.baseX + Math.sin(t * b.speed + i * 0.8) * b.range;
      });
    };
  } else {
    // AUTHENTIC 3D 4×4 2048 GAME BOARD WITH NUMBERED TILES
    const boardValues = [
      [2, 4, 16, 32],
      [8, 64, 128, 256],
      [4, 32, 512, 1024],
      [2, 16, 64, 2048],
    ];
    const tileStyles: Record<number, { bg: string; fg: string }> = {
      2: { bg: '#eee4da', fg: '#3f3a34' },
      4: { bg: '#ede0c8', fg: '#3f3a34' },
      8: { bg: '#f2b179', fg: '#ffffff' },
      16: { bg: '#f59563', fg: '#ffffff' },
      32: { bg: '#f67c5f', fg: '#ffffff' },
      64: { bg: '#f65e3b', fg: '#ffffff' },
      128: { bg: '#edcf72', fg: '#ffffff' },
      256: { bg: '#edcc61', fg: '#ffffff' },
      512: { bg: '#d6b88d', fg: '#1c1917' },
      1024: { bg: '#e879f9', fg: '#ffffff' },
      2048: { bg: '#f472b6', fg: '#ffffff' },
    };

    const boardTray = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 0.14, 2.45),
      new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.5, metalness: 0.4, wireframe })
    );
    boardTray.position.y = -0.35;
    root.add(boardTray);

    let peakTile: THREE.Mesh | null = null;
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.4, metalness: 0.5, wireframe });

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const val = boardValues[row][col];
        const style = tileStyles[val] ?? tileStyles[2];
        const tex = create2048TileTexture(val, style.bg, style.fg);
        const topFace = new THREE.MeshStandardMaterial({
          map: tex,
          emissive: val >= 1024 ? new THREE.Color(style.bg) : new THREE.Color(0x000000),
          emissiveIntensity: val >= 1024 ? 0.25 : 0,
          roughness: 0.28,
          wireframe,
        });
        const height = 0.14 + Math.log2(val) * 0.035;
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, height, 0.48),
          [sideMat, sideMat, topFace, sideMat, sideMat, sideMat]
        );
        tile.position.set((col - 1.5) * 0.56, -0.28 + height / 2, (row - 1.5) * 0.56);
        root.add(tile);
        if (val === 2048) peakTile = tile;
      }
    }

    updateFn = (t: number) => {
      if (peakTile) {
        peakTile.position.y = -0.28 + (0.14 + 11 * 0.035) / 2 + Math.sin(t * 2.4) * 0.05;
      }
    };
  }

  return { group: root, rig: { update: updateFn } };
}

export const ModelInspector3D: React.FC<ModelInspector3DProps> = ({
  modelId,
  wireframe,
  autoRotate,
  resetSignal,
  theme,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const autoRotateRef = useRef(autoRotate);
  const resetRef = useRef(resetSignal);
  const themeRef = useRef(theme);
  const rotStateRef = useRef({ x: 0.35, y: 0.62, targetX: 0.35, targetY: 0.62 });

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (resetSignal !== resetRef.current) {
      resetRef.current = resetSignal;
      rotStateRef.current.targetX = 0.35;
      rotStateRef.current.targetY = 0.62;
    }
  }, [resetSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setWebglReady(false);
      return;
    }

    const reducedMotion = prefersReducedMotion();
    const scene = new THREE.Scene();
    const width = container.clientWidth || 460;
    const height = container.clientHeight || 380;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 0.9, 5.1);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const spot = new THREE.SpotLight(0xfff1e6, 30, 22, Math.PI / 4, 0.5, 1.3);
    spot.position.set(3.5, 5.8, 4.8);
    scene.add(spot);

    const roseGlow = new THREE.PointLight(0xf472b6, 10, 12, 1.5);
    roseGlow.position.set(-3.2, -1.2, 2.8);
    scene.add(roseGlow);

    const { group: modelGroup, rig } = buildProjectModel(modelId, wireframe);
    scene.add(modelGroup);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.58, 1.63, 64),
      new THREE.MeshBasicMaterial({ color: 0xd6b88d, side: THREE.DoubleSide, transparent: true, opacity: 0.3 })
    );
    floorRing.rotation.x = Math.PI / 2;
    floorRing.position.y = -1.28;
    scene.add(floorRing);

    const drag = { active: false, lastX: 0, lastY: 0 };

    const onDown = (e: PointerEvent) => {
      drag.active = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      container.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (!drag.active) return;
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      rotStateRef.current.targetY += dx * 0.012;
      rotStateRef.current.targetX = THREE.MathUtils.clamp(rotStateRef.current.targetX + dy * 0.01, -1.0, 1.0);
    };

    const onUp = (e: PointerEvent) => {
      drag.active = false;
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
    };

    container.addEventListener('pointerdown', onDown);
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup', onUp);
    container.addEventListener('pointercancel', onUp);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    let isVisible = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    visObs.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = reducedMotion ? 0 : clock.getElapsedTime();
      ambient.intensity = themeRef.current === 'dark' ? 0.9 : 1.25;

      if (autoRotateRef.current && !drag.active && !reducedMotion) {
        rotStateRef.current.targetY += 0.0045;
      }

      rotStateRef.current.x += (rotStateRef.current.targetX - rotStateRef.current.x) * 0.1;
      rotStateRef.current.y += (rotStateRef.current.targetY - rotStateRef.current.y) * 0.1;

      modelGroup.rotation.x = rotStateRef.current.x;
      modelGroup.rotation.y = rotStateRef.current.y;
      rig.update(t);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObs.disconnect();
      visObs.disconnect();
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointercancel', onUp);
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelId, wireframe]);

  if (!webglReady) {
    return (
      <div className="inspector-fallback">
        <i className="fa-solid fa-cube" aria-hidden="true"></i>
        <span>3D WebGL preview unavailable on this device</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="inspector-canvas"
      title="Drag to rotate 360°"
      aria-label="Interactive 3D project model viewport"
    />
  );
};
