import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, TrendingUp, Award } from 'lucide-react';

/**
 * Lightweight, optimized Three.js 3D hero scene symbolizing women's entrepreneurship:
 * rising golden-emerald growth pillars, orbiting business cards, delicate brass rings,
 * and floating organic particles with pointer parallax and WebGL fallback.
 */
export function HeroScene3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0.4, 1.15, 7.2);

    // Lighting
    scene.add(new THREE.AmbientLight(0xfff9ef, 1.35));
    const keyLight = new THREE.DirectionalLight(0xffefc8, 1.5);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x7fb591, 1.1);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    // Pedestal disc
    const baseGeo = new THREE.CylinderGeometry(2.35, 2.55, 0.18, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0d3528,
      roughness: 0.42,
      metalness: 0.25,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -1.35;
    root.add(base);

    // Subtle brass halo ring on base
    const ringGeo = new THREE.TorusGeometry(2.1, 0.032, 16, 80);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd6ad60,
      roughness: 0.28,
      metalness: 0.72,
    });
    const baseRing = new THREE.Mesh(ringGeo, goldMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -1.24;
    root.add(baseRing);

    // Stylized rising growth pillars
    const pillarSpecs = [
      { x: -1.15, h: 1.0, color: 0x8ab797, z: 0.1 },
      { x: -0.45, h: 1.55, color: 0x2e6e4c, z: -0.15 },
      { x: 0.25, h: 2.15, color: 0x164b35, z: 0.08 },
      { x: 0.98, h: 2.75, color: 0xd6ad60, z: -0.1 },
    ];
    const pillars: THREE.Mesh[] = [];
    pillarSpecs.forEach((p, idx) => {
      const geo = new THREE.BoxGeometry(0.48, p.h, 0.48);
      const mat = new THREE.MeshStandardMaterial({
        color: p.color,
        roughness: idx === 3 ? 0.25 : 0.38,
        metalness: idx === 3 ? 0.65 : 0.15,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(p.x, -1.25 + p.h / 2, p.z);
      root.add(mesh);
      pillars.push(mesh);
    });

    // Floating rotating diamond / emblem at top representing upward growth
    const gemGeo = new THREE.OctahedronGeometry(0.42, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0xc77b58,
      roughness: 0.25,
      metalness: 0.4,
    });
    const gem = new THREE.Mesh(gemGeo, gemMat);
    gem.position.set(0.98, 2.05, -0.1);
    root.add(gem);

    // Orbiting tilted brass ring
    const orbitGeo = new THREE.TorusGeometry(2.55, 0.024, 14, 96);
    const orbit = new THREE.Mesh(orbitGeo, goldMat);
    orbit.rotation.x = Math.PI / 2.6;
    orbit.rotation.y = 0.28;
    orbit.position.y = 0.3;
    root.add(orbit);

    // Floating business cards (sleek thin rounded slabs)
    const cardSpecs = [
      { pos: [-1.85, 0.85, 0.95], rot: [0.15, 0.45, -0.1], color: 0xfff9ef },
      { pos: [1.85, 0.25, 0.8], rot: [-0.1, -0.4, 0.08], color: 0xdce9dc },
      { pos: [-0.3, 1.85, -1.05], rot: [0.22, 0.15, 0.06], color: 0xf1dfb6 },
    ];
    const cards: THREE.Mesh[] = [];
    cardSpecs.forEach((c) => {
      const cardGeo = new THREE.BoxGeometry(1.12, 0.68, 0.055);
      const cardMat = new THREE.MeshStandardMaterial({
        color: c.color,
        roughness: 0.45,
        metalness: 0.08,
      });
      const card = new THREE.Mesh(cardGeo, cardMat);
      card.position.set(c.pos[0], c.pos[1], c.pos[2]);
      card.rotation.set(c.rot[0], c.rot[1], c.rot[2]);
      root.add(card);
      cards.push(card);
    });

    // Subtle floating seed spheres
    const dotGeo = new THREE.SphereGeometry(0.065, 12, 12);
    const dotColors = [0xd6ad60, 0xc77b58, 0x164b35, 0x8ab797];
    const dots: { mesh: THREE.Mesh; baseY: number; offset: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const radius = 2.1 + (i % 3) * 0.45;
      const mat = new THREE.MeshStandardMaterial({
        color: dotColors[i % dotColors.length],
        roughness: 0.35,
        metalness: 0.25,
      });
      const mesh = new THREE.Mesh(dotGeo, mat);
      const baseY = -0.6 + (i % 5) * 0.55;
      mesh.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius * 0.7);
      root.add(mesh);
      dots.push({ mesh, baseY, offset: i * 0.7 });
    }

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.3;
    };
    container.addEventListener('pointermove', handlePointerMove);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, entry.contentRect.width);
        const h = Math.max(260, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const clock = new THREE.Clock();
    let frameId = 0;
    const animate = () => {
      if (prefersReducedMotion) {
        root.rotation.y = 0.45;
        renderer.render(scene, camera);
        return;
      }
      const t = clock.getElapsedTime();
      root.rotation.y += (t * 0.22 + pointerX - root.rotation.y) * 0.05;
      root.rotation.x += (pointerY * 0.35 - root.rotation.x) * 0.05;

      gem.rotation.y = t * 1.1;
      gem.rotation.x = Math.sin(t * 0.8) * 0.25;
      gem.position.y = 2.02 + Math.sin(t * 1.6) * 0.14;

      orbit.rotation.z = t * 0.18;

      cards.forEach((card, i) => {
        card.position.y += Math.sin(t * 1.2 + i * 1.7) * 0.0022;
      });

      dots.forEach((d) => {
        d.mesh.position.y = d.baseY + Math.sin(t * 1.4 + d.offset) * 0.18;
      });

      pillars.forEach((pillar, i) => {
        const scale = 1 + Math.sin(t * 1.1 + i * 0.9) * 0.025;
        pillar.scale.y = scale;
      });

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-[340px] sm:h-[420px] lg:h-[470px] w-full flex items-center justify-center">
      {/* Decorative soft glow behind 3D canvas */}
      <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-sage/80 via-gold-light/40 to-terracotta-light/30 blur-3xl pointer-events-none" />

      {!webglFailed ? (
        <div
          ref={containerRef}
          aria-label="Interactive 3D illustration representing women entrepreneurship and business growth"
          className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center rounded-3xl bg-forest-gradient p-10 text-ivory shadow-elevated">
          <TrendingUp className="h-16 w-16 text-gold mb-4" />
          <p className="font-editorial text-2xl font-semibold">Ideas → Profitable Ventures</p>
        </div>
      )}

      {/* Floating glass telemetry chips */}
      <div className="hidden sm:flex items-center gap-2.5 glass-panel rounded-2xl px-3.5 py-2.5 absolute top-8 left-0 lg:-left-2 z-20 animate-bounce [animation-duration:5s]">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-forest-600 text-gold">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal/55">AI Match</p>
          <p className="text-sm font-bold text-forest-800">96% Skill Fit</p>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-2.5 glass-panel rounded-2xl px-3.5 py-2.5 absolute bottom-10 right-0 lg:-right-2 z-20 animate-bounce [animation-duration:6s]">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-terracotta text-white">
          <Award className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal/55">Projected Margin</p>
          <p className="text-sm font-bold text-forest-800">₹31,400 / month</p>
        </div>
      </div>
    </div>
  );
}
