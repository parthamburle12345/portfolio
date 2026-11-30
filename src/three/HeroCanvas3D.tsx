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
  overview: { pos: [0, 1.35, 9.4], look: [0, 0.35, 0] },
  vision: { pos: [-3.1, 1.45, 5.4], look: [-3.35, 0.75, -0.5] },
  agentic: { pos: [3.1, 1.45, 5.4], look: [3.35, 0.85, -0.4] },
  systems: { pos: [0, 2.6, 7.6], look: [0, 0.5, -0.5] },
};

export const HeroCanvas3D: React.FC<HeroCanvas3DProps> = ({ theme, stageFocus, wireframeMode }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  // Live mutable refs so props update the active animation loop without recreating WebGLRenderer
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
    const height = container.clientHeight || 720;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS[focusRef.current].pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Gallery Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.SpotLight(0xffe8d6, 42, 30, Math.PI / 4, 0.65, 1.4);
    keyLight.position.set(0, 8.5, 6.5);
    scene.add(keyLight);

    const roseRimLight = new THREE.PointLight(0xf472b6, 18, 18, 1.5);
    roseRimLight.position.set(-5.5, 3.2, 2.5);
    scene.add(roseRimLight);

    const goldRimLight = new THREE.PointLight(0xd6b88d, 16, 18, 1.5);
    goldRimLight.position.set(5.5, 3.4, 2.2);
    scene.add(goldRimLight);

    // Sculptural Materials (updated dynamically for theme/wireframe)
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1b1917,
      roughness: 0.72,
      metalness: 0.18,
    });

    const accentGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd6b88d,
      roughness: 0.25,
      metalness: 0.85,
    });

    const accentRoseMat = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0x9d174d,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.65,
    });

    const edgeLineMat = new THREE.LineBasicMaterial({
      color: 0xf9a8d4,
      transparent: true,
      opacity: 0.45,
    });

    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    // LEFT PEDESTAL: Monolithic Slate Plinth + Hyperspectral Spectral Cube (SigLIP-LPFormer)
    const leftPedestal = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.6, 2.15), plinthMat);
    leftPedestal.position.set(-3.7, -1.75, -0.6);
    leftPedestal.rotation.y = 0.22;
    sculptureGroup.add(leftPedestal);

    const leftRim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.16, 3.61, 2.16)),
      new THREE.LineBasicMaterial({ color: 0xd6b88d, transparent: true, opacity: 0.22 })
    );
    leftRim.position.copy(leftPedestal.position);
    leftRim.rotation.copy(leftPedestal.rotation);
    sculptureGroup.add(leftRim);

    const spectralGroup = new THREE.Group();
    spectralGroup.position.set(-3.65, 1.05, -0.5);
    sculptureGroup.add(spectralGroup);

    const sliceColors = [0x38bdf8, 0x818cf8, 0xc084fc, 0xf472b6, 0xfb7185, 0xd6b88d];
    const spectralSlices: THREE.Mesh[] = [];
    const sliceMaterials: THREE.MeshPhysicalMaterial[] = [];

    sliceColors.forEach((hex, idx) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.22,
        roughness: 0.15,
        metalness: 0.25,
        transparent: true,
        opacity: 0.72,
      });
      sliceMaterials.push(mat);

      const slice = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.085, 1.38), mat);
      slice.position.y = (idx - (sliceColors.length - 1) / 2) * 0.22;
      spectralSlices.push(slice);
      spectralGroup.add(slice);
    });

    const spectralCage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.62, 1.62, 1.62)),
      edgeLineMat
    );
    spectralGroup.add(spectralCage);

    // RIGHT PEDESTAL: Cylindrical Studio Pedestal + Multi-Agent Neural Core (CrewAI)
    const rightPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.28, 3.15, 48), plinthMat);
    rightPedestal.position.set(3.7, -1.95, -0.45);
    sculptureGroup.add(rightPedestal);

    const rightCapRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.02, 16, 64), accentGoldMat);
    rightCapRing.rotation.x = Math.PI / 2;
    rightCapRing.position.set(3.7, -0.37, -0.45);
    sculptureGroup.add(rightCapRing);

    const agentGroup = new THREE.Group();
    agentGroup.position.set(3.65, 1.0, -0.4);
    sculptureGroup.add(agentGroup);

    const agentCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), accentRoseMat);
    agentGroup.add(agentCore);

    const agentCoreWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.86, 1)),
      new THREE.LineBasicMaterial({ color: 0xd6b88d, transparent: true, opacity: 0.55 })
    );
    agentGroup.add(agentCoreWire);

    const orbitRingA = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.018, 16, 72), accentGoldMat);
    orbitRingA.rotation.set(Math.PI / 3, 0.4, 0);
    agentGroup.add(orbitRingA);

    const orbitRingB = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.014, 16, 72), accentRoseMat);
    orbitRingB.rotation.set(-Math.PI / 4, -0.5, 0.3);
    agentGroup.add(orbitRingB);

    const satelliteNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 20, 20),
        i % 2 === 0 ? accentGoldMat : accentRoseMat
      );
      satelliteNodes.push(sat);
      agentGroup.add(sat);
    }

    // CENTER DISTANT MONOLITH RING (Architectural Backdrop Anchor)
    const centerRing = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.016, 16, 120), accentGoldMat);
    centerRing.position.set(0, 0.5, -3.5);
    sculptureGroup.add(centerRing);

    // AMBIENT VOLUMETRIC PHOTON FIELD
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf9a8d4,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Interactive Pointer & Drag-Orbit State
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
        drag.targetRotY = THREE.MathUtils.clamp(drag.targetRotY + dx * 0.005, -0.65, 0.65);
        drag.targetRotX = THREE.MathUtils.clamp(drag.targetRotX + dy * 0.003, -0.25, 0.25);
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
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Pause GPU loop when Hero is scrolled out of view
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

      // Sync theme colors cleanly
      const isDark = themeRef.current === 'dark';
      plinthMat.color.setHex(isDark ? 0x1b1917 : 0xe4ddd3);
      ambientLight.intensity = isDark ? 0.55 : 0.95;
      particleMat.color.setHex(isDark ? 0xf9a8d4 : 0xdb2777);
      particleMat.opacity = isDark ? 0.55 : 0.35;

      // Sync wireframe X-ray toggle
      const wf = wireframeRef.current;
      plinthMat.wireframe = wf;
      accentGoldMat.wireframe = wf;
      accentRoseMat.wireframe = wf;
      sliceMaterials.forEach((m) => {
        m.wireframe = wf;
      });

      // Smooth pointer parallax & drag damping
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;
      drag.rotY += (drag.targetRotY - drag.rotY) * 0.08;
      drag.rotX += (drag.targetRotX - drag.rotX) * 0.08;
      if (!drag.active) {
        drag.targetRotY *= 0.985;
        drag.targetRotX *= 0.985;
      }

      sculptureGroup.rotation.y = drag.rotY + pointer.x * 0.06;
      sculptureGroup.rotation.x = drag.rotX - pointer.y * 0.03;

      // Animate Left Hyperspectral Spectral Cube
      spectralGroup.rotation.y = t * 0.32;
      spectralGroup.position.y = 1.05 + Math.sin(t * 1.1) * 0.1;
      spectralSlices.forEach((slice, idx) => {
        slice.rotation.y = Math.sin(t * 0.6 + idx * 0.45) * 0.18;
      });

      // Animate Right Multi-Agent Neural Core
      agentGroup.position.y = 1.0 + Math.cos(t * 1.0) * 0.09;
      agentCore.rotation.y = -t * 0.45;
      agentCore.rotation.x = t * 0.25;
      agentCoreWire.rotation.y = t * 0.3;
      orbitRingA.rotation.z = t * 0.45;
      orbitRingB.rotation.z = -t * 0.38;

      satelliteNodes.forEach((sat, idx) => {
        const angle = t * 0.95 + (idx * Math.PI) / 2;
        const radius = 1.32;
        sat.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle * 1.4) * 0.45,
          Math.sin(angle) * radius
        );
      });

      centerRing.rotation.z = t * 0.06;
      particles.rotation.y = t * 0.025 + pointer.x * 0.04;

      // Smooth Camera Preset Transitions
      const preset = CAMERA_PRESETS[focusRef.current];
      desiredCamPos.set(
        preset.pos[0] + pointer.x * 0.45,
        preset.pos[1] - pointer.y * 0.28,
        preset.pos[2]
      );
      desiredLookVec.set(...preset.look);

      camera.position.lerp(desiredCamPos, 0.055);
      lookAtVec.lerp(desiredLookVec, 0.06);
      camera.lookAt(lookAtVec);

      // Spotlight intensity shifts toward focused pedestal
      roseRimLight.intensity = focusRef.current === 'vision' ? 32 : 18;
      goldRimLight.intensity = focusRef.current === 'agentic' ? 30 : 16;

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
