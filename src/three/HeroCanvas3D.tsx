import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { disposeObject3D } from '../three/disposeObject';
import { isWebGLAvailable, prefersReducedMotion } from '../three/webglSupport';

export type StageFocus = 'overview' | 'vision' | 'agentic' | 'systems';

interface HeroCanvas3DProps {
  theme: 'dark' | 'light';
  stageFocus: StageFocus;
  wireframeMode: boolean;
}

const CAMERA_PRESETS: Record<StageFocus, { pos: [number, number, number]; look: [number, number, number] }> = {
  overview: { pos: [0, 1.15, 10.6], look: [0, 0.25, 0] },
  vision: { pos: [-4.4, 1.35, 6.2], look: [-4.85, 0.75, -0.8] },
  agentic: { pos: [4.4, 1.35, 6.2], look: [4.85, 0.8, -0.7] },
  systems: { pos: [0, 2.75, 8.8], look: [0, 0.3, -0.5] },
};

/**
 * Generates a subtle spatial+spectral texture for the left hero HSI monolith.
 */
function createSpectralSideTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bands = ['#1d4ed8', '#0284c7', '#0d9488', '#65a30d', '#ca8a04', '#db2777', '#7c3aed', '#4c1d95'];
    const bandH = canvas.height / bands.length;
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(0, i * bandH, canvas.width, bandH - 2);
      // Subtle sensor scan striations
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let x = 0; x < canvas.width; x += 16) {
        ctx.fillRect(x, i * bandH, 6, bandH - 2);
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const HeroCanvas3D: React.FC<HeroCanvas3DProps> = ({ theme, stageFocus, wireframeMode }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const focusRef = useRef<StageFocus>(stageFocus);
  const wireframeRef = useRef<boolean>(wireframeMode);
  const themeRef = useRef<'dark' | 'light'>(theme);

  useEffect(() => {
    focusRef.current = stageFocus;
  }, [stageFocus]);

  useEffect(() => {
    wireframeRef.current = wireframeMode;
  }, [wireframeMode]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setWebglReady(false);
      return;
    }

    const reducedMotion = prefersReducedMotion();

    const scene = new THREE.Scene();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 740;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS[focusRef.current].pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // Gallery Studio Lighting — Marigold & Ice Silver spotlights on outer pedestals
    const ambientLight = new THREE.AmbientLight(0xdde3e8, 0.5);
    scene.add(ambientLight);

    const leftSpot = new THREE.SpotLight(0xeaaa00, 36, 24, Math.PI / 5, 0.7, 1.4);
    leftSpot.position.set(-5.2, 6.5, 4.0);
    scene.add(leftSpot);

    const rightSpot = new THREE.SpotLight(0xdde3e8, 34, 24, Math.PI / 5, 0.7, 1.4);
    rightSpot.position.set(5.2, 6.5, 4.0);
    scene.add(rightSpot);

    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x260922,
      roughness: 0.74,
      metalness: 0.22,
    });

    const accentMarigoldMat = new THREE.MeshStandardMaterial({
      color: 0xeaaa00,
      emissive: 0x784f00,
      emissiveIntensity: 0.2,
      roughness: 0.26,
      metalness: 0.85,
    });

    const accentAubergineMat = new THREE.MeshStandardMaterial({
      color: 0x5c1953,
      emissive: 0x3a0f34,
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.6,
    });

    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    // LEFT OUTER MONOLITH PLINTH (x = -5.15 — Deep Aubergine monolith with Marigold edge rim)
    const leftPedestal = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.8, 2.2), plinthMat);
    leftPedestal.position.set(-5.15, -1.9, -0.9);
    leftPedestal.rotation.y = 0.28;
    sculptureGroup.add(leftPedestal);

    const leftRim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.21, 3.81, 2.21)),
      new THREE.LineBasicMaterial({ color: 0xeaaa00, transparent: true, opacity: 0.25 })
    );
    leftRim.position.copy(leftPedestal.position);
    leftRim.rotation.copy(leftPedestal.rotation);
    sculptureGroup.add(leftRim);

    // Hyperspectral Data Monolith resting calmly above Left Plinth
    const spectralTex = createSpectralSideTexture();
    const hsiCubeMat = new THREE.MeshPhysicalMaterial({
      map: spectralTex,
      roughness: 0.22,
      metalness: 0.15,
      transparent: true,
      opacity: 0.92,
    });
    const hsiGroup = new THREE.Group();
    hsiGroup.position.set(-5.15, 0.95, -0.85);
    sculptureGroup.add(hsiGroup);

    const hsiCube = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.42, 1.42), hsiCubeMat);
    hsiGroup.add(hsiCube);

    const hsiCage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.58, 1.58, 1.58)),
      new THREE.LineBasicMaterial({ color: 0xdde3e8, transparent: true, opacity: 0.48 })
    );
    hsiGroup.add(hsiCage);

    // RIGHT OUTER CYLINDRICAL PEDESTAL (x = +5.15 — Deep Aubergine cylinder with Marigold collar)
    const rightPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.32, 3.4, 48), plinthMat);
    rightPedestal.position.set(5.15, -2.05, -0.75);
    sculptureGroup.add(rightPedestal);

    const rightCapRing = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.018, 16, 64), accentMarigoldMat);
    rightCapRing.rotation.x = Math.PI / 2;
    rightCapRing.position.set(5.15, -0.35, -0.75);
    sculptureGroup.add(rightCapRing);

    // Precision Multi-Agent Core sculpture above Right Pedestal
    const agentGroup = new THREE.Group();
    agentGroup.position.set(5.15, 0.95, -0.75);
    sculptureGroup.add(agentGroup);

    const agentCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 1), accentAubergineMat);
    agentGroup.add(agentCore);

    const agentLattice = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.84, 1)),
      new THREE.LineBasicMaterial({ color: 0xdde3e8, transparent: true, opacity: 0.45 })
    );
    agentGroup.add(agentLattice);

    const gimbalRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.016, 16, 72), accentMarigoldMat);
    gimbalRing.rotation.set(Math.PI / 3, 0.45, 0);
    agentGroup.add(gimbalRing);

    const agentNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        i % 2 === 0 ? accentMarigoldMat : accentAubergineMat
      );
      agentNodes.push(node);
      agentGroup.add(node);
    }

    // Subtle deep architectural horizon grid line (keeps center clear)
    const horizonGrid = new THREE.GridHelper(28, 28, 0x4e1646, 0x260922);
    horizonGrid.position.set(0, -3.7, -2.5);
    (horizonGrid.material as THREE.Material).transparent = true;
    (horizonGrid.material as THREE.Material).opacity = 0.34;
    sculptureGroup.add(horizonGrid);

    // Sparse ambient depth motes (Marigold & Ice Silver gallery atmosphere)
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = -2 - Math.random() * 8;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xeaaa00,
      size: 0.036,
      transparent: true,
      opacity: 0.4,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, rotY: 0, rotX: 0, targetRotY: 0, targetRotX: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointer.targetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointer.targetY = THREE.MathUtils.clamp(ny, -1, 1);

      if (drag.active) {
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        drag.targetRotY = THREE.MathUtils.clamp(drag.targetRotY + dx * 0.004, -0.5, 0.5);
        drag.targetRotX = THREE.MathUtils.clamp(drag.targetRotX + dy * 0.0025, -0.2, 0.2);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      drag.active = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    };

    const handlePointerUp = () => {
      drag.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 740;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const visObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    visObserver.observe(container);

    const lookAtVec = new THREE.Vector3(...CAMERA_PRESETS[focusRef.current].look);
    const desiredCamPos = new THREE.Vector3();
    const desiredLookVec = new THREE.Vector3();

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = reducedMotion ? 0 : clock.getElapsedTime();

      const isDark = themeRef.current === 'dark';
      plinthMat.color.setHex(isDark ? 0x260922 : 0xdde3e8);
      ambientLight.intensity = isDark ? 0.5 : 0.92;
      particleMat.color.setHex(isDark ? 0xeaaa00 : 0x3a0f34);

      const wf = wireframeRef.current;
      plinthMat.wireframe = wf;
      accentMarigoldMat.wireframe = wf;
      accentAubergineMat.wireframe = wf;
      hsiCubeMat.wireframe = wf;

      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;
      drag.rotY += (drag.targetRotY - drag.rotY) * 0.07;
      drag.rotX += (drag.targetRotX - drag.rotX) * 0.07;
      if (!drag.active) {
        drag.targetRotY *= 0.985;
        drag.targetRotX *= 0.985;
      }

      sculptureGroup.rotation.y = drag.rotY + pointer.x * 0.045;
      sculptureGroup.rotation.x = drag.rotX - pointer.y * 0.02;

      // Calm museum motion on outer left/right sculptures
      hsiGroup.rotation.y = t * 0.18 + 0.35;
      hsiGroup.position.y = 0.95 + Math.sin(t * 0.75) * 0.06;

      agentGroup.position.y = 0.95 + Math.cos(t * 0.75) * 0.06;
      agentCore.rotation.y = -t * 0.24;
      agentLattice.rotation.y = t * 0.15;
      gimbalRing.rotation.z = t * 0.22;

      agentNodes.forEach((sat, idx) => {
        const angle = t * 0.55 + (idx * Math.PI) / 2;
        sat.position.set(
          Math.cos(angle) * 1.18,
          Math.sin(angle * 1.3) * 0.32,
          Math.sin(angle) * 1.18
        );
      });

      particles.rotation.y = t * 0.015;

      const preset = CAMERA_PRESETS[focusRef.current];
      desiredCamPos.set(
        preset.pos[0] + pointer.x * 0.32,
        preset.pos[1] - pointer.y * 0.2,
        preset.pos[2]
      );
      desiredLookVec.set(...preset.look);

      camera.position.lerp(desiredCamPos, 0.05);
      lookAtVec.lerp(desiredLookVec, 0.055);
      camera.lookAt(lookAtVec);

      leftSpot.intensity = focusRef.current === 'vision' ? 48 : 32;
      rightSpot.intensity = focusRef.current === 'agentic' ? 48 : 30;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      visObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglReady) {
    return <div className="hero-webgl-fallback" aria-hidden="true" />;
  }

  return (
    <div
      ref={mountRef}
      className="hero-webgl-stage"
      aria-label="Interactive 3D AI Systems Gallery Stage"
    />
  );
};
