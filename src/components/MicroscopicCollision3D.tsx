import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Zap, Flame, Droplets, HelpCircle } from 'lucide-react';
import { KineticParameters } from '../types/chemistry';

interface MicroscopicCollision3DProps {
  params: KineticParameters;
  onParamsChange: (newParams: Partial<KineticParameters>) => void;
}

interface ParticleData {
  mesh: THREE.Mesh;
  type: 'A' | 'B' | 'P' | 'CAT';
  vx: number;
  vy: number;
  vz: number;
  radius: number;
}

export const MicroscopicCollision3D: React.FC<MicroscopicCollision3DProps> = ({
  params,
  onParamsChange,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const particlesRef = useRef<ParticleData[]>([]);
  const flashLightsRef = useRef<THREE.PointLight[]>([]);

  // Simulation running state
  const [isPlaying, setIsPlaying] = useState(true);
  const [stats, setStats] = useState({
    totalCollisions: 0,
    effectiveCollisions: 0,
    productsFormed: 0,
    currentEfficiency: 0,
    meanSpeed: 0,
  });

  // Track stats in ref for animation frame loop
  const statsTrackerRef = useRef({
    total: 0,
    effective: 0,
    products: 0,
  });

  const boxSize = 4.0; // half size: -2 to +2

  // Re-spawn particles function
  const initParticles = (scene: THREE.Scene) => {
    // Remove existing
    particlesRef.current.forEach((p) => scene.remove(p.mesh));
    particlesRef.current = [];
    statsTrackerRef.current = { total: 0, effective: 0, products: 0 };
    setStats({
      totalCollisions: 0,
      effectiveCollisions: 0,
      productsFormed: 0,
      currentEfficiency: 0,
      meanSpeed: 0,
    });

    // Particle geometries
    const geoA = new THREE.SphereGeometry(0.12, 16, 16);
    const matA = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, // Cyan for Reactant A (e.g. H2O2)
      roughness: 0.2,
      metalness: 0.3,
      emissive: 0x0284c7,
      emissiveIntensity: 0.3,
    });

    const geoB = new THREE.SphereGeometry(0.12, 16, 16);
    const matB = new THREE.MeshStandardMaterial({
      color: 0xa855f7, // Purple for Reactant B (e.g. I-)
      roughness: 0.2,
      metalness: 0.3,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.3,
    });

    const geoCat = new THREE.SphereGeometry(0.16, 16, 16);
    const matCat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, // Amber for Catalyst (e.g. Fe3+)
      roughness: 0.1,
      metalness: 0.5,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
    });

    // Thermal speed: sqrt(T + 273)
    const baseSpeed = 0.04 * Math.sqrt((params.temperature + 273.15) / 298.15);

    // Number of particles based on concentration
    const countA = Math.round(params.concentrationA * 200); // 10 to 50
    const countB = Math.round(params.concentrationB * 150); // 15 to 75

    const list: ParticleData[] = [];

    // Spawn A
    for (let i = 0; i < countA; i++) {
      const mesh = new THREE.Mesh(geoA, matA);
      mesh.position.set(
        (Math.random() - 0.5) * (boxSize - 0.5),
        (Math.random() - 0.5) * (boxSize - 0.5),
        (Math.random() - 0.5) * (boxSize - 0.5)
      );
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const s = baseSpeed * (0.8 + Math.random() * 0.4);
      list.push({
        mesh,
        type: 'A',
        vx: s * Math.sin(phi) * Math.cos(theta),
        vy: s * Math.sin(phi) * Math.sin(theta),
        vz: s * Math.cos(phi),
        radius: 0.12,
      });
      scene.add(mesh);
    }

    // Spawn B
    for (let i = 0; i < countB; i++) {
      const mesh = new THREE.Mesh(geoB, matB);
      mesh.position.set(
        (Math.random() - 0.5) * (boxSize - 0.5),
        (Math.random() - 0.5) * (boxSize - 0.5),
        (Math.random() - 0.5) * (boxSize - 0.5)
      );
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const s = baseSpeed * (0.8 + Math.random() * 0.4);
      list.push({
        mesh,
        type: 'B',
        vx: s * Math.sin(phi) * Math.cos(theta),
        vy: s * Math.sin(phi) * Math.sin(theta),
        vz: s * Math.cos(phi),
        radius: 0.12,
      });
      scene.add(mesh);
    }

    // Spawn Catalyst if active
    if (params.catalyst !== 'none') {
      const catCount = params.catalyst === 'fe3' ? 8 : 12;
      for (let i = 0; i < catCount; i++) {
        const mesh = new THREE.Mesh(geoCat, matCat);
        mesh.position.set(
          (Math.random() - 0.5) * (boxSize - 0.5),
          (Math.random() - 0.5) * (boxSize - 0.5),
          (Math.random() - 0.5) * (boxSize - 0.5)
        );
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const s = baseSpeed * 0.5; // Heavy catalyst moves slower
        list.push({
          mesh,
          type: 'CAT',
          vx: s * Math.sin(phi) * Math.cos(theta),
          vy: s * Math.sin(phi) * Math.sin(theta),
          vz: s * Math.cos(phi),
          radius: 0.16,
        });
        scene.add(mesh);
      }
    }

    particlesRef.current = list;
  };

  // Three.js Mount & Animation setup
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x060911);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    cameraRef.current = camera;
    camera.position.set(0, 0, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Lights
    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(amb);

    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(5, 5, 5);
    scene.add(dir);

    // Collision Flash light pool
    const flashLights: THREE.PointLight[] = [];
    for (let i = 0; i < 4; i++) {
      const pLight = new THREE.PointLight(0xffedd5, 0, 3);
      scene.add(pLight);
      flashLights.push(pLight);
    }
    flashLightsRef.current = flashLights;

    // Molecular Box Wireframe with glowing edges
    const boxGeo = new THREE.BoxGeometry(boxSize, boxSize, boxSize);
    const boxEdges = new THREE.EdgesGeometry(boxGeo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });
    const wireframe = new THREE.LineSegments(boxEdges, lineMat);
    scene.add(wireframe);

    // Subtle Box translucent faces
    const boxMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide,
    });
    const boxMesh = new THREE.Mesh(boxGeo, boxMat);
    scene.add(boxMesh);

    // Initial population of particles
    initParticles(scene);

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Physics Loop
    let animationFrameId: number;
    let lastStatsUpdateTime = 0;

    const animate = (timestamp: number) => {
      animationFrameId = requestAnimationFrame(animate);

      if (isPlaying) {
        const particles = particlesRef.current;
        const half = boxSize / 2;

        // Current speed scale according to T
        const speedScale = Math.sqrt((params.temperature + 273.15) / 298.15);

        // 1. Move particles & Bounce off walls
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.mesh.position.x += p.vx * speedScale;
          p.mesh.position.y += p.vy * speedScale;
          p.mesh.position.z += p.vz * speedScale;

          // Wall Collisions
          const r = p.radius;
          if (p.mesh.position.x > half - r) {
            p.mesh.position.x = half - r;
            p.vx *= -1;
          } else if (p.mesh.position.x < -half + r) {
            p.mesh.position.x = -half + r;
            p.vx *= -1;
          }

          if (p.mesh.position.y > half - r) {
            p.mesh.position.y = half - r;
            p.vy *= -1;
          } else if (p.mesh.position.y < -half + r) {
            p.mesh.position.y = -half + r;
            p.vy *= -1;
          }

          if (p.mesh.position.z > half - r) {
            p.mesh.position.z = half - r;
            p.vz *= -1;
          } else if (p.mesh.position.z < -half + r) {
            p.mesh.position.z = -half + r;
            p.vz *= -1;
          }
        }

        // 2. Pairwise Collisions
        const len = particles.length;
        // Activation Energy threshold:
        // High temp makes energy higher. Catalyst lowers threshold Ea significantly!
        const baseEaThreshold = 0.0035;
        const effectiveEaThreshold =
          params.catalyst !== 'none' ? baseEaThreshold * 0.35 : baseEaThreshold;

        for (let i = 0; i < len; i++) {
          for (let j = i + 1; j < len; j++) {
            const p1 = particles[i];
            const p2 = particles[j];

            const dx = p2.mesh.position.x - p1.mesh.position.x;
            const dy = p2.mesh.position.y - p1.mesh.position.y;
            const dz = p2.mesh.position.z - p1.mesh.position.z;
            const distSq = dx * dx + dy * dy + dz * dz;
            const minDist = p1.radius + p2.radius;

            if (distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq) || 0.001;
              const nx = dx / dist;
              const ny = dy / dist;
              const nz = dz / dist;

              // Relative velocity
              const dvx = p2.vx - p1.vx;
              const dvy = p2.vy - p1.vy;
              const dvz = p2.vz - p1.vz;
              const relVelNormal = dvx * nx + dvy * ny + dvz * nz;

              // Only if moving towards each other
              if (relVelNormal < 0) {
                statsTrackerRef.current.total += 1;

                // Relative kinetic energy
                const relSpeedSq = (dvx * dvx + dvy * dvy + dvz * dvz) * speedScale * speedScale;

                // Check if reaction occurs: A + B -> Product P
                const canReact =
                  (p1.type === 'A' && p2.type === 'B') ||
                  (p1.type === 'B' && p2.type === 'A') ||
                  (params.catalyst !== 'none' &&
                    (p1.type === 'CAT' || p2.type === 'CAT') &&
                    (p1.type === 'A' || p2.type === 'A' || p1.type === 'B' || p2.type === 'B'));

                const isEffective = canReact && relSpeedSq > effectiveEaThreshold;

                if (isEffective) {
                  statsTrackerRef.current.effective += 1;

                  // Flash effect at collision point
                  const lightIndex = statsTrackerRef.current.effective % flashLights.length;
                  const flash = flashLights[lightIndex];
                  flash.position.set(
                    (p1.mesh.position.x + p2.mesh.position.x) / 2,
                    (p1.mesh.position.y + p2.mesh.position.y) / 2,
                    (p1.mesh.position.z + p2.mesh.position.z) / 2
                  );
                  flash.intensity = 2.5;

                  // Transform into Product P if A and B collided
                  if (
                    (p1.type === 'A' && p2.type === 'B') ||
                    (p1.type === 'B' && p2.type === 'A')
                  ) {
                    p1.type = 'P';
                    (p1.mesh.material as THREE.MeshStandardMaterial).color.setHex(0xeab308); // Gold/Brown for I2
                    (p1.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0xa16207);
                    statsTrackerRef.current.products += 1;
                  }
                }

                // Elastic impulse exchange
                const impulse = relVelNormal;
                p1.vx += impulse * nx;
                p1.vy += impulse * ny;
                p1.vz += impulse * nz;
                p2.vx -= impulse * nx;
                p2.vy -= impulse * ny;
                p2.vz -= impulse * nz;
              }
            }
          }
        }

        // Fade flash lights
        flashLights.forEach((f) => {
          if (f.intensity > 0) f.intensity = Math.max(0, f.intensity - 0.12);
        });

        // Update UI Stats every 150ms
        if (timestamp - lastStatsUpdateTime > 150) {
          lastStatsUpdateTime = timestamp;
          const { total, effective, products } = statsTrackerRef.current;
          const effRatio = total > 0 ? (effective / total) * 100 : 0;
          const meanSpd = (0.04 * speedScale * 100).toFixed(1);

          setStats({
            totalCollisions: total,
            effectiveCollisions: effective,
            productsFormed: products,
            currentEfficiency: Number(effRatio.toFixed(1)),
            meanSpeed: Number(meanSpd),
          });
        }
      }

      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, [isPlaying]);

  // Update on params change
  useEffect(() => {
    if (sceneRef.current) {
      initParticles(sceneRef.current);
    }
  }, [params.temperature, params.concentrationA, params.concentrationB, params.catalyst]);

  return (
    <div className="relative w-full h-full flex flex-col xl:flex-row bg-slate-950 overflow-hidden select-none">
      {/* 3D Molecular Stage */}
      <div ref={mountRef} className="relative flex-1 h-[420px] xl:h-full">
        {/* Floating Top Scientific HUD */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/85 backdrop-blur-md border border-slate-700/60 shadow-lg text-xs">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-semibold text-slate-200">
              Modèle Microscopique : Théorie des Collisions & Énergie d'Activation
            </span>
          </div>

          <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-slate-900/85 backdrop-blur-md border border-slate-700/60 shadow-lg text-xs font-mono tabular-nums">
            <span className="text-slate-400">
              Vitesse thermique :{' '}
              <strong className="text-cyan-300 font-semibold">{stats.meanSpeed} u.a.</strong>
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">
              Chocs efficaces :{' '}
              <strong className="text-amber-300 font-semibold">{stats.effectiveCollisions}</strong>
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">
              Efficacité :{' '}
              <strong
                className={`font-semibold ${
                  stats.currentEfficiency > 20
                    ? 'text-emerald-400'
                    : stats.currentEfficiency > 8
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {stats.currentEfficiency}%
              </strong>
            </span>
          </div>
        </div>

        {/* Legend Overlay at bottom of canvas */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-4 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
              <span className="text-slate-300">Réactif A (H₂O₂)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-purple-500 shadow-sm shadow-purple-500/50" />
              <span className="text-slate-300">Réactif B (I⁻)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
              <span className="text-slate-300">Produit formé (I₂)</span>
            </div>
            {params.catalyst !== 'none' && (
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-600 shadow-sm shadow-amber-600/50 animate-pulse" />
                <span className="text-amber-300 font-semibold">Catalyseur (Fe³⁺)</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Microscopic Control & Concept Deck */}
      <div className="w-full xl:w-96 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 p-4 overflow-y-auto space-y-4">
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-semibold text-xs transition-all shadow-md ${
              isPlaying
                ? 'bg-amber-600 hover:bg-amber-500 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause Particules</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Reprendre Mouvement</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              if (sceneRef.current) initParticles(sceneRef.current);
            }}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Réinitialiser les molécules"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Live Collision Efficiency Gauge */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">Taux de Chocs Efficaces</span>
            <span className="font-mono font-bold text-amber-400 text-sm">
              {stats.currentEfficiency}%
            </span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, stats.currentEfficiency * 2.5)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono tabular-nums">
            <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Chocs Inefficaces (Rebonds)</div>
              <div className="text-rose-300 font-semibold text-sm">
                {stats.totalCollisions - stats.effectiveCollisions}
              </div>
            </div>
            <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
              <div className="text-slate-400 text-[10px]">Chocs Efficaces (Réaction)</div>
              <div className="text-emerald-300 font-semibold text-sm">
                {stats.effectiveCollisions}
              </div>
            </div>
          </div>
        </div>

        {/* Facteur 1: Température microscopique */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>Agitation Thermique (T)</span>
            </span>
            <span className="font-mono font-bold text-orange-400 text-sm tabular-nums">
              {params.temperature}°C
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="80"
            step="2"
            value={params.temperature}
            onChange={(e) => onParamsChange({ temperature: Number(e.target.value) })}
            className="w-full"
          />

          <div className="p-2.5 rounded-lg bg-orange-950/30 border border-orange-800/40 text-[11px] text-orange-200 space-y-1">
            <strong className="block text-orange-300">Interprétation Bac BIOF :</strong>
            <span>
              À basse température (0°C–15°C), les molécules bougent lentement : la plupart des chocs n'ont pas l'énergie minimale requise (énergie d'activation <em>Ea</em>) et rebondissent sans réagir. À haute température (&gt;50°C), les collisions violentes franchissent la barrière d'activation !
            </span>
          </div>
        </div>

        {/* Facteur 2: Concentration microscopique */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span>Densité Moléculaire (Concentrations)</span>
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Molécules A [H₂O₂]</span>
              <span className="font-mono text-cyan-400 font-bold">{params.concentrationA.toFixed(2)} M</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.25"
              step="0.02"
              value={params.concentrationA}
              onChange={(e) => onParamsChange({ concentrationA: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Ions B [I⁻]</span>
              <span className="font-mono text-purple-400 font-bold">{params.concentrationB.toFixed(2)} M</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.50"
              step="0.03"
              value={params.concentrationB}
              onChange={(e) => onParamsChange({ concentrationB: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-[11px] text-cyan-200 space-y-1">
            <strong className="block text-cyan-300">Interprétation Bac BIOF :</strong>
            <span>
              Augmenter les concentrations initiales augmente le nombre d'entités réactives par unité de volume. La fréquence des rencontres (chocs par seconde) croît proportionnellement, accélérant la vitesse initiale <em>v₀</em>.
            </span>
          </div>
        </div>

        {/* Facteur 3: Rôle Microscopique du Catalyseur */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Effet Catalyseur : Abaissement de Ea</span>
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onParamsChange({ catalyst: 'none' })}
              className={`flex-1 py-1.5 px-2 rounded-lg border text-xs font-medium transition-all ${
                params.catalyst === 'none'
                  ? 'bg-slate-800 border-amber-500/60 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              Sans catalyseur (Ea élevée)
            </button>
            <button
              onClick={() => onParamsChange({ catalyst: 'fe3' })}
              className={`flex-1 py-1.5 px-2 rounded-lg border text-xs font-medium transition-all ${
                params.catalyst !== 'none'
                  ? 'bg-amber-600/30 border-amber-400 text-amber-200 font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              Avec Fe³⁺ (Ea abaissée)
            </button>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800/60 pt-1.5">
            <strong>Mécanisme :</strong> Le catalyseur fournit un chemin réactionnel alternatif dont l'énergie d'activation est bien plus faible. Une fraction beaucoup plus grande de molécules a désormais l'énergie requise pour réagir !
          </p>
        </div>
      </div>
    </div>
  );
};
