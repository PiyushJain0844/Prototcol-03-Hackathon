import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Award, Palette, Sparkles, TrendingUp, Wallet } from 'lucide-react';

function createCardTexture(
  bg: string,
  accent: string,
  title: string,
  subtitle: string,
  bars: number[]
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 160);

    // Top accent strip
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 256, 10);

    // Title & subtitle
    ctx.fillStyle = '#0D3528';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, 20, 44);
    ctx.fillStyle = '#536258';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, 20, 68);

    // Mini bar chart representing planning & growth
    bars.forEach((h, i) => {
      ctx.fillStyle = i === bars.length - 1 ? accent : '#8AB797';
      ctx.fillRect(22 + i * 32, 138 - h, 20, h);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight, lazy-loaded Three.js 3D hero illustration representing:
 * - Business growth (stepped emerald-to-gold pillars)
 * - Handmade craft (sculpted terracotta ceramic knot)
 * - Financial planning (canvas-textured ledger card + gold coin stack)
 * - Digital entrepreneurship (floating opportunity card)
 * - AI assistance (hovering luminous octahedron core)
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
    const height = container.clientHeight || 430;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0.35, 1.25, 7.6);

    // Lighting — soft warm ivory key, soft sage rim, warm gold fill
    scene.add(new THREE.AmbientLight(0xfff9ef, 1.45));
    const keyLight = new THREE.DirectionalLight(0xfff0d0, 1.55);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x9ac6a6, 1.15);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    // Deep emerald pedestal
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.45, 2.68, 0.2, 56),
      new THREE.MeshStandardMaterial({ color: 0x0d3528, roughness: 0.38, metalness: 0.25 })
    );
    base.position.y = -1.42;
    root.add(base);

    // Muted gold inlay ring
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd6ad60, roughness: 0.24, metalness: 0.78 });
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.032, 16, 84), goldMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -1.3;
    root.add(baseRing);

    // 1. Business growth pillars
    const pillarSpecs = [
      { x: -1.15, h: 0.95, color: 0x8ab797, z: 0.12 },
      { x: -0.45, h: 1.52, color: 0x2e6e4c, z: -0.1 },
      { x: 0.25, h: 2.1, color: 0x164b35, z: 0.06 },
      { x: 0.98, h: 2.75, color: 0xd6ad60, z: -0.08 },
    ];
    const pillars: THREE.Mesh[] = [];
    pillarSpecs.forEach((p, idx) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, p.h, 0.48),
        new THREE.MeshStandardMaterial({
          color: p.color,
          roughness: idx === 3 ? 0.24 : 0.36,
          metalness: idx === 3 ? 0.65 : 0.14,
        })
      );
      mesh.position.set(p.x, -1.32 + p.h / 2, p.z);
      root.add(mesh);
      pillars.push(mesh);
    });

    // 2. Handmade craft sculpture (warm terracotta woven artisan knot)
    const craftMesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.32, 0.095, 64, 12, 2, 3),
      new THREE.MeshStandardMaterial({ color: 0xc77b58, roughness: 0.4, metalness: 0.2 })
    );
    craftMesh.position.set(-1.72, -0.58, 0.62);
    root.add(craftMesh);

    // 3. Financial planning coin stack
    const coins: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 28), goldMat);
      coin.position.set(1.62, -1.24 + i * 0.105, 0.65);
      root.add(coin);
      coins.push(coin);
    }

    // 4. AI assistance luminous octahedron core
    const aiCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({
        color: 0xc77b58,
        emissive: 0x6b3a22,
        emissiveIntensity: 0.35,
        roughness: 0.2,
        metalness: 0.55,
      })
    );
    aiCore.position.set(0.98, 2.08, -0.08);
    root.add(aiCore);

    // Tilted brass halo ring
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.024, 14, 96), goldMat);
    orbit.rotation.x = Math.PI / 2.55;
    orbit.rotation.y = 0.26;
    orbit.position.y = 0.28;
    root.add(orbit);

    // 5. Floating textured business cards (digital entrepreneurship + financial planning)
    const textures: THREE.CanvasTexture[] = [];
    const oppTex = createCardTexture('#FFF9EF', '#164B35', 'Skill Match', 'Feasibility Check', [22, 34, 44, 56]);
    const finTex = createCardTexture('#F2F7F1', '#D6AD60', 'Profit Plan', 'Scenario Preview', [18, 30, 46, 54]);
    textures.push(oppTex, finTex);

    const cardSpecs = [
      { pos: [-1.95, 1.05, 0.92], rot: [0.12, 0.42, -0.08], tex: oppTex },
      { pos: [1.95, 0.45, 0.85], rot: [-0.08, -0.42, 0.08], tex: finTex },
    ];
    const cards: THREE.Mesh[] = [];
    cardSpecs.forEach((c) => {
      const faceMat = new THREE.MeshStandardMaterial({ map: c.tex, roughness: 0.42, metalness: 0.06 });
      const edgeMat = new THREE.MeshStandardMaterial({ color: 0xdce9dc, roughness: 0.5 });
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(1.32, 0.82, 0.055),
        [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat]
      );
      card.position.set(c.pos[0], c.pos[1], c.pos[2]);
      card.rotation.set(c.rot[0], c.rot[1], c.rot[2]);
      root.add(card);
      cards.push(card);
    });

    // Subtle floating seed spheres
    const dotGeo = new THREE.SphereGeometry(0.062, 12, 12);
    const dotColors = [0xd6ad60, 0xc77b58, 0x164b35, 0x8ab797];
    const dots: { mesh: THREE.Mesh; baseY: number; offset: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const radius = 2.25 + (i % 3) * 0.42;
      const mesh = new THREE.Mesh(
        dotGeo,
        new THREE.MeshStandardMaterial({ color: dotColors[i % dotColors.length], roughness: 0.35, metalness: 0.25 })
      );
      const baseY = -0.55 + (i % 5) * 0.58;
      mesh.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius * 0.65);
      root.add(mesh);
      dots.push({ mesh, baseY, offset: i * 0.72 });
    }

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.28;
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
        root.rotation.y = 0.28;
        renderer.render(scene, camera);
        return;
      }
      const t = clock.getElapsedTime();
      root.rotation.y += (t * 0.18 + pointerX - root.rotation.y) * 0.05;
      root.rotation.x += (pointerY * 0.3 - root.rotation.x) * 0.05;

      aiCore.rotation.y = t * 1.15;
      aiCore.rotation.x = Math.sin(t * 0.75) * 0.25;
      aiCore.position.y = 2.08 + Math.sin(t * 1.6) * 0.14;

      craftMesh.rotation.y = t * 0.55;
      craftMesh.rotation.x = Math.sin(t * 0.5) * 0.2;

      orbit.rotation.z = t * 0.15;

      cards.forEach((card, i) => {
        card.position.y += Math.sin(t * 1.15 + i * 1.8) * 0.0022;
      });
      dots.forEach((d) => {
        d.mesh.position.y = d.baseY + Math.sin(t * 1.35 + d.offset) * 0.16;
      });
      pillars.forEach((pillar, i) => {
        pillar.scale.y = 1 + Math.sin(t * 1.05 + i * 0.85) * 0.022;
      });

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      textures.forEach((tx) => tx.dispose());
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
    <div className="relative h-[340px] sm:h-[430px] lg:h-[490px] w-full flex items-center justify-center">
      <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-sage/85 via-gold-light/45 to-terracotta-light/35 blur-3xl pointer-events-none" />

      {!webglFailed ? (
        <div
          ref={containerRef}
          role="img"
          aria-label="Interactive 3D illustration representing business growth, handmade products, financial planning, digital entrepreneurship, and AI assistance"
          className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center rounded-3xl bg-forest-gradient p-10 text-ivory shadow-elevated">
          <TrendingUp className="h-16 w-16 text-gold mb-4" />
          <p className="font-editorial text-2xl font-semibold">Ideas → Profitable Ventures</p>
        </div>
      )}

      {/* Subtle Framer Motion floating glass chips */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden sm:flex items-center gap-2.5 glass-panel rounded-2xl px-3.5 py-2.5 absolute top-8 left-0 lg:-left-3 z-20"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-forest-600 text-gold">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-charcoal/55">AI Assistant</p>
          <p className="text-sm font-bold text-forest-800">EN • हिंदी • मराठी</p>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden sm:flex items-center gap-2.5 glass-panel rounded-2xl px-3.5 py-2.5 absolute bottom-10 right-0 lg:-right-2 z-20"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-terracotta text-white">
          <Wallet className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-charcoal/55">Break-Even Clarity</p>
          <p className="text-sm font-bold text-forest-800">Zero Guesswork</p>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:flex items-center gap-2 glass-panel rounded-full px-3 py-1.5 absolute top-16 right-4 z-20"
      >
        <Palette className="h-3.5 w-3.5 text-forest-700" />
        <span className="text-[11px] font-bold text-forest-800">Craft & Digital</span>
      </motion.div>

      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:flex items-center gap-2 glass-panel rounded-full px-3 py-1.5 absolute bottom-20 left-2 z-20"
      >
        <Award className="h-3.5 w-3.5 text-gold-dark" />
        <span className="text-[11px] font-bold text-forest-800">30-Day Launch</span>
      </motion.div>
    </div>
  );
}

export default HeroScene3D;
