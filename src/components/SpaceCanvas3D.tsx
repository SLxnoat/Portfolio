import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
}

/**
 * Full-viewport Three.js cosmic starfield + orbital wireframe rings with scroll/pointer parallax.
 * Gracefully falls back when WebGL is unavailable and disposes all GPU resources on unmount.
 */
export function SpaceCanvas3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    const isReducedMotion = getPrefersReducedMotion();

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x030014, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 5;

    // 1. Multi-depth Starfield Particle Cloud
    const starCount = 900;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#F4F4F5'),
      new THREE.Color('#00E5FF'),
      new THREE.Color('#7042F8'),
      new THREE.Color('#10B981'),
    ];

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 18;
      positions[i3 + 1] = (Math.random() - 0.5) * 18;
      positions[i3 + 2] = (Math.random() - 0.5) * 14;

      const color = palette[i % palette.length];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starMaterial = new THREE.PointsMaterial({
      size: 0.032,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });

    const starField = new THREE.Points(starGeometry, starMaterial);
    scene.add(starField);

    // 2. Subtle Orbital Wireframe Rings
    const orbitalGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(2.8, 0.012, 12, 96);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI * 0.36;
    outerRing.rotation.y = Math.PI * 0.14;
    orbitalGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.9, 0.01, 10, 72);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0x7042f8,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI * 0.28;
    innerRing.rotation.z = Math.PI * 0.22;
    orbitalGroup.add(innerRing);

    orbitalGroup.position.set(1.3, 0.15, -1.5);
    scene.add(orbitalGroup);

    let targetPointerX = 0;
    let targetPointerY = 0;
    let scrollRatio = 0;
    let rafId: number | null = null;

    const handleResize = () => {
      if (!renderer) return;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetPointerX = (event.clientX / w - 0.5) * 0.4;
      targetPointerY = (event.clientY / h - 0.5) * 0.4;
    };

    const handleScroll = () => {
      scrollRatio = (window.scrollY || 0) * 0.0008;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    if (!isReducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    const renderFrame = () => {
      if (!renderer) return;
      if (!isReducedMotion) {
        starField.rotation.y += 0.00045;
        starField.rotation.x += 0.00018;
        outerRing.rotation.z += 0.0011;
        innerRing.rotation.z -= 0.0014;

        camera.position.x += (targetPointerX - camera.position.x) * 0.04;
        camera.position.y += (-targetPointerY - scrollRatio - camera.position.y) * 0.04;
      }
      renderer.render(scene, camera);

      if (!isReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);

      starGeometry.dispose();
      starMaterial.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      renderer?.dispose();

      if (renderer?.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}
