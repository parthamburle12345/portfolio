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

function buildProjectModel(modelId: ProjectModelId, wireframe: boolean): THREE.Group {
  const root = new THREE.Group();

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
    // 311-Band Hyperspectral Cube + Vision Patch Lattice
    const spectrum = [0x38bdf8, 0x818cf8, 0xc084fc, 0xf472b6, 0xfb7185, 0xd6b88d, 0xfde68a];
    spectrum.forEach((hex, idx) => {
      const m = new THREE.MeshPhysicalMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.22,
        roughness: 0.18,
        metalness: 0.25,
        transparent: true,
        opacity: 0.78,
        wireframe,
      });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 1.75), m);
      plate.position.y = (idx - 3) * 0.22;
      plate.name = `spectral-plate-${idx}`;
      root.add(plate);
    });

    const outerCage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.05, 1.95, 2.05)),
      new THREE.LineBasicMaterial({ color: 0xd6b88d, transparent: true, opacity: 0.6 })
    );
    root.add(outerCage);
  } else if (modelId === 'ai-creative-director') {
    // 4-Agent Synchronized Studio Ring + Acoustic Torus Knot
    const centerKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.58, 0.17, 128, 24), roseMat);
    root.add(centerKnot);

    const waveRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.025, 16, 96), goldMat);
    waveRing.rotation.x = Math.PI / 2.4;
    root.add(waveRing);

    const agentRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.015, 16, 96), glassMat);
    agentRing.rotation.set(-0.4, 0.5, 0);
    root.add(agentRing);

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), i % 2 === 0 ? goldMat : roseMat);
      orb.position.set(Math.cos(angle) * 1.42, Math.sin(angle) * 0.4, Math.sin(angle) * 1.42);
      orb.name = `agent-orb-${i}`;
      root.add(orb);
    }
  } else if (modelId === 'resume-builder-agent') {
    // LangGraph Dual-LLM Recruitment State Machine + Document Nodes
    const stateCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), roseMat);
    root.add(stateCore);

    const dualRingA = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.032, 16, 84), goldMat);
    dualRingA.rotation.set(Math.PI / 3, 0.35, 0);
    root.add(dualRingA);

    const dualRingB = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.028, 16, 84), glassMat);
    dualRingB.rotation.set(-Math.PI / 3, -0.35, 0.4);
    root.add(dualRingB);

    // 5 Pipeline Stage Nodes (Gmail OAuth, LangGraph Fraud Screen, Fit Score, MiKTeX PDF, HITL Guard)
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5;
      const stagePlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.44, 0.08),
        i === 4 ? roseMat : i % 2 === 0 ? goldMat : glassMat
      );
      stagePlate.position.set(Math.cos(angle) * 1.42, Math.sin(angle * 2) * 0.25, Math.sin(angle) * 1.42);
      stagePlate.lookAt(0, 0, 0);
      root.add(stagePlate);
    }
  } else if (modelId === '3d-interactive-portfolio') {
    // WebGL Gallery Stage Miniature: Central Prism + Architectural Plinth + Camera Orbit Ring
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.36, 36),
      new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.6, metalness: 0.35, wireframe })
    );
    plinth.position.y = -0.82;
    root.add(plinth);

    const prism = new THREE.Mesh(new THREE.IcosahedronGeometry(0.66, 0), glassMat);
    prism.position.y = 0.25;
    root.add(prism);

    const innerPrism = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 0), roseMat);
    innerPrism.position.y = 0.25;
    root.add(innerPrism);

    const camTrack = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.022, 16, 96), goldMat);
    camTrack.rotation.x = Math.PI / 2.25;
    camTrack.position.y = 0.15;
    root.add(camTrack);

    const frameEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.85, 1.85, 1.85)),
      new THREE.LineBasicMaterial({ color: 0xd6b88d, transparent: true, opacity: 0.45 })
    );
    frameEdges.position.y = 0.12;
    root.add(frameEdges);
  } else if (modelId === 'pharmascheduler') {
    // Multi-Constraint Scheduling Helix & Batch Nodes
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.07, 20, 84), goldMat);
    ring1.rotation.set(0.5, 0.2, 0);
    root.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 20, 84), roseMat);
    ring2.rotation.set(-0.6, 0.7, 0.2);
    root.add(ring2);

    const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), glassMat);
    root.add(core);

    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), i % 2 === 0 ? roseMat : goldMat);
      block.position.set(Math.cos(a) * 1.22, Math.sin(a) * 0.55, Math.sin(a) * 1.02);
      block.name = `batch-node-${i}`;
      root.add(block);
    }
  } else {
    // 2048 4x4 Interactive Matrix Cluster
    const colors = [0x1c1917, 0xd6b88d, 0xf472b6, 0x818cf8];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const valIdx = (row + col) % colors.length;
        const tileMat = new THREE.MeshStandardMaterial({
          color: colors[valIdx],
          emissive: valIdx >= 2 ? colors[valIdx] : 0x000000,
          emissiveIntensity: 0.25,
          roughness: 0.28,
          metalness: 0.45,
          wireframe,
        });
        const height = 0.22 + ((row * 4 + col) % 4) * 0.14;
        const tile = new THREE.Mesh(new THREE.BoxGeometry(0.42, height, 0.42), tileMat);
        tile.position.set((col - 1.5) * 0.52, height / 2 - 0.35, (row - 1.5) * 0.52);
        tile.name = `matrix-tile-${row}-${col}`;
        root.add(tile);
      }
    }
    const baseTray = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 2.35), goldMat);
    baseTray.position.y = -0.45;
    root.add(baseTray);
  }

  return root;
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
  const rotStateRef = useRef({ x: 0.28, y: 0.5, targetX: 0.28, targetY: 0.5 });

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (resetSignal !== resetRef.current) {
      resetRef.current = resetSignal;
      rotStateRef.current.targetX = 0.28;
      rotStateRef.current.targetY = 0.5;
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
    const height = container.clientHeight || 360;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 0.8, 5.1);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);

    const spot = new THREE.SpotLight(0xfff1e6, 28, 20, Math.PI / 4, 0.5, 1.3);
    spot.position.set(3.5, 5.5, 4.5);
    scene.add(spot);

    const roseGlow = new THREE.PointLight(0xf472b6, 12, 12, 1.5);
    roseGlow.position.set(-3, -1.5, 2.5);
    scene.add(roseGlow);

    const modelGroup = buildProjectModel(modelId, wireframe);
    scene.add(modelGroup);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.56, 64),
      new THREE.MeshBasicMaterial({ color: 0xd6b88d, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    );
    floorRing.rotation.x = Math.PI / 2;
    floorRing.position.y = -1.25;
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
      const h = container.clientHeight || 360;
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
      ambient.intensity = themeRef.current === 'dark' ? 0.8 : 1.15;

      if (autoRotateRef.current && !drag.active && !reducedMotion) {
        rotStateRef.current.targetY += 0.0055;
      }

      rotStateRef.current.x += (rotStateRef.current.targetX - rotStateRef.current.x) * 0.1;
      rotStateRef.current.y += (rotStateRef.current.targetY - rotStateRef.current.y) * 0.1;

      modelGroup.rotation.x = rotStateRef.current.x;
      modelGroup.rotation.y = rotStateRef.current.y;
      modelGroup.position.y = Math.sin(t * 1.4) * 0.06;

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
