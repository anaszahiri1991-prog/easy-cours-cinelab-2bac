import React, { useState, useEffect, useRef } from 'react';
import {
  Atom,
  Flame,
  Droplets,
  Zap,
  CheckCircle2,
  XCircle,
  Play,
  Pause,
  Sparkles,
  Activity
} from 'lucide-react';

interface Particle {
  id: number;
  type: 'I_minus' | 'H2O2' | 'I2';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface CollisionSpark {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  isEffective: boolean;
  alpha: number;
}

export const MolecularMechanismView: React.FC = () => {
  // Facteurs Cinétiques
  const [tempMode, setTempMode] = useState<'low' | 'high'>('high'); // 20°C vs 40°C
  const [concMode, setConcMode] = useState<'normal' | 'double'>('double'); // 0.10M vs 0.20M
  const [isSimRunning, setIsSimRunning] = useState<boolean>(true);

  // Démonstration du choc au ralenti (Zoom)
  const [zoomCollisionType, setZoomCollisionType] = useState<'effective' | 'ineffective'>('effective');
  const [collisionStep, setCollisionStep] = useState<number>(1); // 1: Approche, 2: Impact, 3: Réaction/Rebond, 4: Produits
  const [isAutoPlayingZoom, setIsAutoPlayingZoom] = useState<boolean>(false);

  // Statistiques en direct des chocs
  const [collisionStats, setCollisionStats] = useState({
    total: 0,
    effective: 0,
    ratePerSec: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const sparksRef = useRef<CollisionSpark[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const collisionCountRef = useRef<number>(0);
  const effectiveCountRef = useRef<number>(0);
  const lastSecondRef = useRef<number>(performance.now());
  const collisionsThisSecondRef = useRef<number>(0);

  // Défilement automatique du ralenti
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAutoPlayingZoom) {
      timer = setInterval(() => {
        setCollisionStep((prev) => (prev >= 4 ? 1 : prev + 1));
      }, 1600);
    }
    return () => clearInterval(timer);
  }, [isAutoPlayingZoom]);

  // Initialisation des particules
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;

    const iMinusCount = concMode === 'double' ? 16 : 8;
    const h2o2Count = 10;

    const particles: Particle[] = [];
    let id = 1;

    // Vitesse selon la température (modèle Maxwell-Boltzmann)
    const speedMult = tempMode === 'high' ? 2.6 : 1.2;

    const isOverlapping = (x: number, y: number, r: number) => {
      for (const p of particles) {
        const dx = p.x - x;
        const dy = p.y - y;
        if (Math.sqrt(dx * dx + dy * dy) < p.radius + r + 5) return true;
      }
      return false;
    };

    // Ions I-
    for (let i = 0; i < iMinusCount; i++) {
      let x = 0, y = 0, attempts = 0;
      const r = 11;
      do {
        x = r + 15 + Math.random() * (width - 2 * r - 30);
        y = r + 15 + Math.random() * (height - 2 * r - 30);
        attempts++;
      } while (isOverlapping(x, y, r) && attempts < 80);

      const angle = Math.random() * Math.PI * 2;
      const speed = (1.0 + Math.random() * 0.7) * speedMult;
      particles.push({
        id: id++,
        type: 'I_minus',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: r,
      });
    }

    // Molécules H2O2
    for (let i = 0; i < h2o2Count; i++) {
      let x = 0, y = 0, attempts = 0;
      const r = 13;
      do {
        x = r + 15 + Math.random() * (width - 2 * r - 30);
        y = r + 15 + Math.random() * (height - 2 * r - 30);
        attempts++;
      } while (isOverlapping(x, y, r) && attempts < 80);

      const angle = Math.random() * Math.PI * 2;
      const speed = (0.9 + Math.random() * 0.6) * speedMult;
      particles.push({
        id: id++,
        type: 'H2O2',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: r,
      });
    }

    particlesRef.current = particles;
    sparksRef.current = [];
    collisionCountRef.current = 0;
    effectiveCountRef.current = 0;
  }, [tempMode, concMode]);

  // Boucle de rendu physique et détection des collisions
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (now: number) => {
      if (now - lastSecondRef.current >= 1000) {
        setCollisionStats({
          total: collisionCountRef.current,
          effective: effectiveCountRef.current,
          ratePerSec: collisionsThisSecondRef.current,
        });
        collisionsThisSecondRef.current = 0;
        lastSecondRef.current = now;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Grille de fond subtile
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 35) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 35) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      const particles = particlesRef.current;
      const count = particles.length;

      if (isSimRunning) {
        // Déplacement
        for (let i = 0; i < count; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x - p.radius < 0) {
            p.x = p.radius;
            p.vx *= -1;
          } else if (p.x + p.radius > canvas.width) {
            p.x = canvas.width - p.radius;
            p.vx *= -1;
          }

          if (p.y - p.radius < 0) {
            p.y = p.radius;
            p.vy *= -1;
          } else if (p.y + p.radius > canvas.height) {
            p.y = canvas.height - p.radius;
            p.vy *= -1;
          }
        }

        // Détection physique des chocs élastiques particule-particule
        for (let i = 0; i < count; i++) {
          for (let j = i + 1; j < count; j++) {
            const p1 = particles[i];
            const p2 = particles[j];

            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const minDist = p1.radius + p2.radius;

            if (dist < minDist && dist > 0.001) {
              collisionCountRef.current++;
              collisionsThisSecondRef.current++;

              const nx = dx / dist;
              const ny = dy / dist;
              const tx = -ny;
              const ty = nx;

              const dpTan1 = p1.vx * tx + p1.vy * ty;
              const dpTan2 = p2.vx * tx + p2.vy * ty;
              const dpNorm1 = p1.vx * nx + p1.vy * ny;
              const dpNorm2 = p2.vx * nx + p2.vy * ny;

              p1.vx = tx * dpTan1 + nx * dpNorm2;
              p1.vy = ty * dpTan1 + ny * dpNorm2;
              p2.vx = tx * dpTan2 + nx * dpNorm1;
              p2.vy = ty * dpTan2 + ny * dpNorm1;

              const overlap = (minDist - dist) / 2;
              p1.x -= nx * overlap;
              p1.y -= ny * overlap;
              p2.x += nx * overlap;
              p2.y += ny * overlap;

              const isReactivePair =
                (p1.type === 'I_minus' && p2.type === 'H2O2') ||
                (p1.type === 'H2O2' && p2.type === 'I_minus');

              const isEffective =
                isReactivePair &&
                (tempMode === 'high' ? Math.random() < 0.65 : Math.random() < 0.15);

              if (isEffective) {
                effectiveCountRef.current++;
              }

              const midX = (p1.x + p2.x) / 2;
              const midY = (p1.y + p2.y) / 2;

              sparksRef.current.push({
                x: midX,
                y: midY,
                radius: 4,
                maxRadius: isEffective ? 22 : 12,
                color: isEffective ? '#f59e0b' : '#38bdf8',
                isEffective,
                alpha: 1.0,
              });
            }
          }
        }
      }

      // Ondes de choc et étincelles
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.radius += s.isEffective ? 1.4 : 1.0;
        s.alpha -= s.isEffective ? 0.05 : 0.08;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.isEffective ? 2.5 : 1.5;
        ctx.stroke();

        if (s.isEffective) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = '#fef08a';
          ctx.fill();
        }

        ctx.restore();
      }

      // Dessin des particules
      for (let i = 0; i < count; i++) {
        const p = particles[i];

        if (p.type === 'I_minus') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#6366f1';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#c7d2fe';
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('I⁻', p.x, p.y);
        } else if (p.type === 'H2O2') {
          ctx.save();
          ctx.translate(p.x, p.y);

          ctx.beginPath();
          ctx.arc(-5.5, 0, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ef4444';
          ctx.fill();
          ctx.strokeStyle = '#fecaca';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(5.5, 0, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ef4444';
          ctx.fill();
          ctx.strokeStyle = '#fecaca';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(-9.5, -4, 3, 0, Math.PI * 2);
          ctx.arc(9.5, 4, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();

          ctx.restore();
        }
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isSimRunning, tempMode]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {/* En-tête du composant */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Atom className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              Visualisation des Collisions Moléculaires (Chocs Efficaces vs Inefficaces)
            </h3>
            <p className="text-xs text-slate-400">
              Observez les collisions en temps réel et comprenez l'impact de la température et de la concentration.
            </p>
          </div>
        </div>

        {/* Compteur de chocs en direct */}
        <div className="flex items-center gap-3 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-slate-400">Fréquence des chocs :</span>
            <strong className="text-cyan-300 font-bold text-sm">
              {collisionStats.ratePerSec} chocs/s
            </strong>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-slate-400">Chocs efficaces 💥 :</span>
            <strong className="text-amber-400 font-bold">{collisionStats.effective}</strong>
          </div>
        </div>
      </div>

      {/* 1. Arène physique de collision + Réglage des facteurs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Canvas de simulation 2D (7 cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-3">
          <div className="relative w-full h-[290px] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner flex justify-center items-center">
            <canvas
              ref={canvasRef}
              width={540}
              height={290}
              className="w-full h-full block"
            />

            {/* Badges superposés */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none text-[11px] font-mono">
              <span className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 text-slate-300">
                {tempMode === 'high' ? (
                  <span className="text-orange-400 font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    T = 40°C : Chocs très énergétiques 💥
                  </span>
                ) : (
                  <span className="text-sky-300 flex items-center gap-1">
                    T = 20°C : Chocs modérés
                  </span>
                )}
              </span>

              <span className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 text-slate-300">
                {concMode === 'double' ? (
                  <span className="text-purple-300 font-bold flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5" />
                    Concentration double : Fréquence ×2
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Concentration normale (0,10 M)
                  </span>
                )}
              </span>
            </div>

            {/* Légende du canvas */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none text-[10px] bg-slate-950/85 backdrop-blur-sm px-2.5 py-1 rounded border border-slate-800">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-indigo-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> I⁻ (Iodure)
                </span>
                <span className="flex items-center gap-1 text-red-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> H₂O₂ (Eau oxygénée)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sky-400">◯ Rebond élastique (choc inefficace)</span>
                <span className="text-amber-400 font-bold">⚡ Éclair doré (choc efficace)</span>
              </div>
            </div>
          </div>

          {/* Boutons de réglage des facteurs cinétiques */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px] font-semibold">
                Facteurs cinétiques :
              </span>

              {/* Température */}
              <button
                onClick={() => setTempMode(tempMode === 'low' ? 'high' : 'low')}
                className={`px-3 py-1 rounded-lg border font-semibold text-[11px] transition-all flex items-center gap-1.5 shadow ${
                  tempMode === 'high'
                    ? 'bg-orange-500/20 text-orange-300 border-orange-500/50'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>{tempMode === 'high' ? '40°C (Chocs très énergétiques)' : '20°C (Température ambiante)'}</span>
              </button>

              {/* Concentration */}
              <button
                onClick={() => setConcMode(concMode === 'normal' ? 'double' : 'normal')}
                className={`px-3 py-1 rounded-lg border font-semibold text-[11px] transition-all flex items-center gap-1.5 shadow ${
                  concMode === 'double'
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/50'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                <Droplets className="w-3.5 h-3.5 text-purple-400" />
                <span>{concMode === 'double' ? '0,20 M (Densité double ⟶ plus de chocs)' : '0,10 M (Normal)'}</span>
              </button>
            </div>

            <button
              onClick={() => setIsSimRunning(!isSimRunning)}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium"
            >
              {isSimRunning ? 'Pause' : 'Reprendre'}
            </button>
          </div>
        </div>

        {/* 2. Zoom et mécanisme pas-à-pas de la collision (5 cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-3">
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
            {/* Bascule Choc Efficace / Choc Inefficace */}
            <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2.5">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Zoom sur le Choc Moléculaire</span>
              </span>

              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => {
                    setZoomCollisionType('effective');
                    setCollisionStep(1);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                    zoomCollisionType === 'effective'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Choc efficace
                </button>
                <button
                  onClick={() => {
                    setZoomCollisionType('ineffective');
                    setCollisionStep(1);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                    zoomCollisionType === 'ineffective'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Choc inefficace
                </button>
              </div>
            </div>

            {/* Arène visuelle des 4 étapes */}
            <div className="relative bg-slate-900/90 rounded-xl p-4 border border-slate-800 flex flex-col items-center justify-center min-h-[160px] text-center space-y-3">
              {/* Étape 1 : Approche */}
              {collisionStep === 1 && (
                <div className="flex items-center justify-around w-full px-4 animate-fadeIn">
                  <div className="flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 border-2 border-indigo-300 flex items-center justify-center font-bold text-xs text-white shadow-lg">
                      I⁻
                    </div>
                    <span className="text-[10px] text-indigo-300 font-mono mt-1">⟶ Approche</span>
                  </div>

                  <div className="text-slate-600 font-mono text-xs">... Vitesse v ...</div>

                  <div className="flex flex-col items-center">
                    <div className="flex items-center -space-x-1">
                      <div className="w-7 h-7 rounded-full bg-red-600 border border-red-300 flex items-center justify-center text-[10px] font-bold text-white">O</div>
                      <div className="w-7 h-7 rounded-full bg-red-600 border border-red-300 flex items-center justify-center text-[10px] font-bold text-white">O</div>
                    </div>
                    <span className="text-[10px] text-red-300 font-mono mt-1">H₂O₂</span>
                  </div>

                  <div className="text-slate-600 font-mono text-xs">... Vitesse v ...</div>

                  <div className="flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 border-2 border-indigo-300 flex items-center justify-center font-bold text-xs text-white shadow-lg">
                      I⁻
                    </div>
                    <span className="text-[10px] text-indigo-300 font-mono mt-1">⟵ Approche</span>
                  </div>
                </div>
              )}

              {/* Étape 2 : Impact */}
              {collisionStep === 2 && (
                <div className="flex flex-col items-center justify-center animate-pulse">
                  <div className="relative p-3 rounded-full bg-amber-500/20 border-2 border-dashed border-amber-400 flex items-center gap-1 shadow-lg shadow-amber-500/20">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 border border-indigo-300 flex items-center justify-center font-bold text-xs text-white">
                      I⁻
                    </div>
                    <div className="w-8 h-8 rounded-full bg-red-600 border border-red-300 flex items-center justify-center font-bold text-xs text-white">
                      O—O
                    </div>
                    <div className="w-8 h-8 rounded-full bg-indigo-600 border border-indigo-300 flex items-center justify-center font-bold text-xs text-white">
                      I⁻
                    </div>
                  </div>
                  <div className="text-amber-300 font-bold text-xs mt-2 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {zoomCollisionType === 'effective'
                        ? "💥 Énergie cinétique suffisante (E_choc ≥ E_a)"
                        : "⚠️ Énergie cinétique trop faible (E_choc < E_a)"}
                    </span>
                  </div>
                </div>
              )}

              {/* Étape 3 : Réaction ou Rebond */}
              {collisionStep === 3 && (
                <div className="flex flex-col items-center justify-center">
                  {zoomCollisionType === 'effective' ? (
                    <div className="space-y-1.5 text-center">
                      <div className="text-emerald-400 font-bold text-xs">
                        ⚡ Rupture de la liaison O-O et formation de la liaison covalente I-I !
                      </div>
                      <div className="flex items-center justify-center gap-4 text-xs font-mono">
                        <span className="bg-amber-950/80 text-amber-300 px-3 py-1.5 rounded-lg border border-amber-500 font-bold">
                          Molécule I₂ (Diiode)
                        </span>
                        <span className="text-slate-500">+</span>
                        <span className="bg-sky-950/80 text-sky-300 px-3 py-1.5 rounded-lg border border-sky-600">
                          2 H₂O (Eau)
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-center">
                      <div className="text-rose-400 font-bold text-xs">
                        ↩️ Rebondissement élastique sans aucune rupture de liaison !
                      </div>
                      <div className="text-slate-400 text-[11px] font-mono">
                        Les réactifs restent intacts : I⁻ + H₂O₂ + I⁻
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Étape 4 : Produits finaux */}
              {collisionStep === 4 && (
                <div className="flex items-center justify-around w-full px-4">
                  {zoomCollisionType === 'effective' ? (
                    <>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-amber-400 font-mono">⟵ Éloignement</span>
                        <div className="px-2.5 py-1 rounded bg-amber-900/80 border border-amber-500 text-amber-200 font-bold text-xs">
                          Molécule I₂
                        </div>
                      </div>
                      <span className="text-emerald-400 font-bold text-sm">✓ Transformation réussie</span>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-sky-400 font-mono">Éloignement ⟶</span>
                        <div className="px-2.5 py-1 rounded bg-sky-900/80 border border-sky-500 text-sky-200 font-bold text-xs">
                          2 H₂O
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-slate-400 text-xs text-center">
                      <span>Les molécules s'éloignent sans modification chimique.</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Boutons des étapes (1, 2, 3, 4) */}
            <div className="flex items-center justify-between gap-1 pt-1">
              <div className="flex items-center gap-1">
                {[
                  { step: 1, label: '1. Approche' },
                  { step: 2, label: '2. Choc' },
                  { step: 3, label: '3. Réaction' },
                  { step: 4, label: '4. Produits' },
                ].map((s) => (
                  <button
                    key={s.step}
                    onClick={() => {
                      setCollisionStep(s.step);
                      setIsAutoPlayingZoom(false);
                    }}
                    className={`px-2.5 py-1 rounded text-[10px] font-semibold transition-all ${
                      collisionStep === s.step
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setIsAutoPlayingZoom(!isAutoPlayingZoom)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-semibold flex items-center gap-1"
              >
                {isAutoPlayingZoom ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>Ralenti</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
