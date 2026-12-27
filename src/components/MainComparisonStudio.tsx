import React, { useState, useEffect } from 'react';
import { BeakerSimulation } from './BeakerSimulation';
import { MolecularMechanismView } from './MolecularMechanismView';
import {
  Play,
  Pause,
  RotateCcw,
  Thermometer,
  Droplets,
  LineChart,
  Clock,
  CheckCircle2,
  TrendingUp,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Flame,
  Hourglass
} from 'lucide-react';

export const MainComparisonStudio: React.FC = () => {
  // Contrôle de la simulation
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [simTime, setSimTime] = useState<number>(0); // secondes simulées
  const [scrubberTime, setScrubberTime] = useState<number>(28);
  const [showEndTimes, setShowEndTimes] = useState<boolean>(true);

  // Volume total V = 100 mL = 0.10 L
  // Réactif limitant dans les 3 mélanges : H2O2 avec n0(H2O2) = 2,50 mmol
  // Les ions iodure I- sont en large excès dans les 3 mélanges.
  // Par conséquent : L'AVANCEMENT FINAL EST STRICTEMENT LE MÊME : xf = xmax = 2,50 mmol !
  // La couleur finale est donc strictement identique dans les 3 béchers.
  const xf_commun = 2.50; // mmol

  // Constantes de vitesse k et temps de fin de réaction t_fin (atteinte de 98% de xf) :
  // Exp 3 (40°C) : k3 = 0.140 s^-1 => t_fin3 = 28 s
  // Exp 2 (0.20M) : k2 = 0.065 s^-1 => t_fin2 = 60 s
  // Exp 1 (20°C, 0.10M) : k1 = 0.033 s^-1 => t_fin1 = 118 s
  const exp1 = {
    id: 1,
    title: 'Expérience 1 (Référence)',
    subtitle: 'T = 20°C · [I⁻]₀ = 0,10 M · [H₂O₂]₀ = 0,05 M',
    badge: 'Exp. 1',
    badgeColor: 'sky',
    accentColor: '#38bdf8',
    temp: 20,
    concI: 0.10,
    concH2O2: 0.05,
    xf: xf_commun,
    tFin: 118, // secondes
    k: 0.033,
  };

  const exp2 = {
    id: 2,
    title: 'Expérience 2 (Concentration accrue)',
    subtitle: 'T = 20°C · [I⁻]₀ = 0,20 M (×2) · [H₂O₂]₀ = 0,05 M',
    badge: 'Exp. 2',
    badgeColor: 'purple',
    accentColor: '#a855f7',
    temp: 20,
    concI: 0.20,
    concH2O2: 0.05,
    xf: xf_commun,
    tFin: 60, // secondes
    k: 0.065,
  };

  const exp3 = {
    id: 3,
    title: 'Expérience 3 (Température accrue)',
    subtitle: 'T = 40°C (+20°C) · [I⁻]₀ = 0,10 M · [H₂O₂]₀ = 0,05 M',
    badge: 'Exp. 3',
    badgeColor: 'orange',
    accentColor: '#f97316',
    temp: 40,
    concI: 0.10,
    concH2O2: 0.05,
    xf: xf_commun,
    tFin: 28, // secondes
    k: 0.140,
  };

  // Progression à l'instant simTime : x(t) = xf * (1 - exp(-k * t))
  const calcProgress = (k: number, t: number) => {
    return Math.min(1, 1 - Math.exp(-k * t));
  };

  const p1 = calcProgress(exp1.k, simTime);
  const p2 = calcProgress(exp2.k, simTime);
  const p3 = calcProgress(exp3.k, simTime);

  // Boucle d'avancement temporel
  useEffect(() => {
    let animId: number;
    let lastStamp = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = (now - lastStamp) / 1000;
      lastStamp = now;

      if (isRunning) {
        // Facteur virtuel : 1s réelle = 4s simulées
        const virtualFactor = 4.0;
        setSimTime((prev) => {
          const next = prev + dt * virtualFactor;
          if (next >= 140) {
            setIsRunning(false);
            return 140;
          }
          return next;
        });
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isRunning]);

  const handleReset = () => {
    setIsRunning(false);
    setSimTime(0);
  };

  // Configuration du graphe vectoriel SVG
  const svgWidth = 760;
  const svgHeight = 370;
  const padLeft = 70;
  const padRight = 40;
  const padTop = 35;
  const padBottom = 60;

  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const maxTime = 140; // secondes
  const maxY = 3.2; // mmol

  const mapX = (t: number) => padLeft + (t / maxTime) * chartW;
  const mapY = (x: number) => padTop + chartH - (x / maxY) * chartH;

  const generatePath = (xf: number, k: number) => {
    const steps = 80;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxTime;
      const x = xf * (1 - Math.exp(-k * t));
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapX(t).toFixed(1)} ${mapY(x).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const path1 = generatePath(exp1.xf, exp1.k);
  const path2 = generatePath(exp2.xf, exp2.k);
  const path3 = generatePath(exp3.xf, exp3.k);

  // Valeurs instantanées du curseur temporel
  const t_scrub = Math.max(0, Math.min(maxTime, scrubberTime));
  const x1_scrub = exp1.xf * (1 - Math.exp(-exp1.k * t_scrub));
  const x2_scrub = exp2.xf * (1 - Math.exp(-exp2.k * t_scrub));
  const x3_scrub = exp3.xf * (1 - Math.exp(-exp3.k * t_scrub));

  const pct1 = Math.round((x1_scrub / exp1.xf) * 100);
  const pct2 = Math.round((x2_scrub / exp2.xf) * 100);
  const pct3 = Math.round((x3_scrub / exp3.xf) * 100);

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 overflow-y-auto p-4 sm:p-6 space-y-6">
      <div className="max-w-7xl mx-auto w-full space-y-6">
        {/* Carte d'en-tête principale */}
        <div className="bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Règle Fondamentale · 2ème BAC BIOF (Maroc)
              </span>
            </div>
            <div className="font-mono text-xs sm:text-sm text-cyan-300 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
              H₂O₂(aq) + 2I⁻(aq) + 2H⁺(aq) ⟶ I₂(aq) + 2H₂O(l)
            </div>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Influence des Facteurs Cinétiques : Mise en Évidence du Raccourcissement de la Durée (Δt)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-4xl mt-1.5">
              Les facteurs cinétiques (température et concentration) modifient <strong>la vitesse de réaction et réduisent la durée nécessaire pour atteindre l'état final (t_fin)</strong>.
              Comme le réactif limitant (H₂O₂) est identique dans les 3 mélanges, <strong>l'état final (xf = 2,50 mmol) et la teinte finale de diiode (I₂) restent STRICTEMENT IDENTIQUES</strong> !
            </p>
          </div>

          {/* Barre de commande */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-lg ${
                  isRunning
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause Expériences</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{simTime === 0 ? 'Lancer les 3 Expériences en parallèle' : 'Reprendre'}</span>
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs sm:text-sm font-semibold transition-colors"
                title="Remettre les 3 béchers à l'état initial"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Réinitialiser</span>
              </button>
            </div>

            {/* Chronomètre global */}
            <div className="flex items-center gap-3 bg-slate-950/90 px-4 py-2 rounded-xl border border-slate-800 font-mono tabular-nums text-xs sm:text-sm">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-400">Temps écoulé :</span>
              <strong className="text-amber-300 text-base">{simTime.toFixed(1)} s</strong>
            </div>
          </div>
        </div>

        {/* 1. Présentation des 3 Béchers synchronisés avec durée t_fin */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="font-semibold text-slate-300">
              🔬 Les 3 Béchers en Parallèle : Même teinte finale, mais durée de réaction très différente !
            </span>
            <span className="text-slate-400 font-mono text-[11px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              Plateau final commun : xf = 2,50 mmol
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Bécher 1 */}
            <BeakerSimulation
              id={exp1.id}
              title={exp1.title}
              subtitle={exp1.subtitle}
              badge={exp1.badge}
              badgeColor={exp1.badgeColor}
              accentColor={exp1.accentColor}
              temp={exp1.temp}
              concI={exp1.concI}
              concH2O2={exp1.concH2O2}
              xf={exp1.xf}
              progress={p1}
              isRunning={isRunning}
              isCompleted={p1 >= 0.98}
              timeElapsed={simTime}
              tFin={exp1.tFin}
            />

            {/* Bécher 2 */}
            <BeakerSimulation
              id={exp2.id}
              title={exp2.title}
              subtitle={exp2.subtitle}
              badge={exp2.badge}
              badgeColor={exp2.badgeColor}
              accentColor={exp2.accentColor}
              temp={exp2.temp}
              concI={exp2.concI}
              concH2O2={exp2.concH2O2}
              xf={exp2.xf}
              progress={p2}
              isRunning={isRunning}
              isCompleted={p2 >= 0.98}
              timeElapsed={simTime}
              tFin={exp2.tFin}
            />

            {/* Bécher 3 */}
            <BeakerSimulation
              id={exp3.id}
              title={exp3.title}
              subtitle={exp3.subtitle}
              badge={exp3.badge}
              badgeColor={exp3.badgeColor}
              accentColor={exp3.accentColor}
              temp={exp3.temp}
              concI={exp3.concI}
              concH2O2={exp3.concH2O2}
              xf={exp3.xf}
              progress={p3}
              isRunning={isRunning}
              isCompleted={p3 >= 0.98}
              timeElapsed={simTime}
              tFin={exp3.tFin}
            />
          </div>
        </div>

        {/* 2. Visualisation des collisions moléculaires en direct */}
        <MolecularMechanismView />

        {/* 3. Courbes cinétiques avec mise en évidence des durées t_fin */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <LineChart className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Courbes d'Avancement x = f(t) & Temps de Fin de Réaction (t_fin)
                </h3>
                <p className="text-xs text-slate-400">
                  Visualisez les projections sur l'axe des temps : la durée de la réaction diminue fortement sous l'effet des facteurs cinétiques.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Bouton bascule affichage des t_fin */}
              <button
                onClick={() => setShowEndTimes(!showEndTimes)}
                className={`px-3 py-1.5 rounded-lg border font-semibold text-xs transition-colors flex items-center gap-1.5 ${
                  showEndTimes
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Hourglass className="w-3.5 h-3.5 text-amber-400" />
                <span>{showEndTimes ? 'Masquer t_fin' : 'Afficher les durées t_fin'}</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-slate-400">Plateau xf :</span>
                <strong className="text-emerald-400 font-bold">2,50 mmol</strong>
              </div>
            </div>
          </div>

          {/* Toile SVG avec projections verticales de t_fin */}
          <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-2 flex justify-center items-center overflow-x-auto shadow-inner">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full max-w-[780px] h-auto">
              {/* Grille horizontale */}
              {[0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((val) => {
                const yPos = mapY(val);
                return (
                  <g key={`ygrid-${val}`}>
                    <line
                      x1={padLeft}
                      y1={yPos}
                      x2={svgWidth - padRight}
                      y2={yPos}
                      stroke="#1e293b"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padLeft - 8}
                      y={yPos + 4}
                      textAnchor="end"
                      className="text-[10px] fill-slate-400 font-mono"
                    >
                      {val.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {/* Grille verticale */}
              {[0, 20, 40, 60, 80, 100, 120, 140].map((t) => {
                const xPos = mapX(t);
                return (
                  <g key={`xgrid-${t}`}>
                    <line
                      x1={xPos}
                      y1={padTop}
                      x2={xPos}
                      y2={svgHeight - padBottom}
                      stroke="#1e293b"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={xPos}
                      y={svgHeight - padBottom + 16}
                      textAnchor="middle"
                      className="text-[10px] fill-slate-400 font-mono"
                    >
                      {t}s
                    </text>
                  </g>
                );
              })}

              {/* Axes de coordonnées */}
              <line
                x1={padLeft}
                y1={svgHeight - padBottom}
                x2={svgWidth - padRight}
                y2={svgHeight - padBottom}
                stroke="#64748b"
                strokeWidth="1.5"
              />
              <line
                x1={padLeft}
                y1={padTop}
                x2={padLeft}
                y2={svgHeight - padBottom}
                stroke="#64748b"
                strokeWidth="1.5"
              />

              {/* Étiquettes des axes */}
              <text
                x={svgWidth - padRight}
                y={svgHeight - padBottom + 40}
                textAnchor="end"
                className="text-[11px] fill-slate-300 font-semibold"
              >
                Temps t (s) ⟶
              </text>
              <text
                x={padLeft - 10}
                y={padTop - 12}
                textAnchor="start"
                className="text-[11px] fill-cyan-400 font-bold"
              >
                Avancement x (mmol) ↑
              </text>

              {/* Plateau Horizontal Unique xf = 2.50 mmol */}
              <line
                x1={padLeft}
                y1={mapY(xf_commun)}
                x2={svgWidth - padRight}
                y2={mapY(xf_commun)}
                stroke="#10b981"
                strokeDasharray="5 5"
                strokeWidth="1.8"
              />
              <text
                x={svgWidth - padRight - 5}
                y={mapY(xf_commun) - 8}
                textAnchor="end"
                className="text-[11px] fill-emerald-400 font-mono font-bold"
              >
                Plateau commun aux 3 expériences : xf = xmax = 2,50 mmol
              </text>

              {/* Projections verticales des temps de fin de réaction (t_fin) */}
              {showEndTimes && (
                <g id="reaction-end-times">
                  {/* Exp 3: t_fin3 = 28s */}
                  <line
                    x1={mapX(exp3.tFin)}
                    y1={mapY(exp3.xf * 0.98)}
                    x2={mapX(exp3.tFin)}
                    y2={svgHeight - padBottom}
                    stroke="#f97316"
                    strokeDasharray="4 3"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx={mapX(exp3.tFin)}
                    cy={mapY(exp3.xf * 0.98)}
                    r="5"
                    fill="#f97316"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={mapX(exp3.tFin) - 34}
                    y={svgHeight - padBottom + 2}
                    width="68"
                    height="18"
                    rx="4"
                    fill="#431407"
                    stroke="#f97316"
                    strokeWidth="1"
                  />
                  <text
                    x={mapX(exp3.tFin)}
                    y={svgHeight - padBottom + 14}
                    textAnchor="middle"
                    className="text-[9px] fill-orange-300 font-mono font-bold"
                  >
                    t_fin3 ≈ 28 s
                  </text>

                  {/* Exp 2: t_fin2 = 60s */}
                  <line
                    x1={mapX(exp2.tFin)}
                    y1={mapY(exp2.xf * 0.98)}
                    x2={mapX(exp2.tFin)}
                    y2={svgHeight - padBottom}
                    stroke="#a855f7"
                    strokeDasharray="4 3"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx={mapX(exp2.tFin)}
                    cy={mapY(exp2.xf * 0.98)}
                    r="5"
                    fill="#a855f7"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={mapX(exp2.tFin) - 34}
                    y={svgHeight - padBottom + 2}
                    width="68"
                    height="18"
                    rx="4"
                    fill="#3b0764"
                    stroke="#a855f7"
                    strokeWidth="1"
                  />
                  <text
                    x={mapX(exp2.tFin)}
                    y={svgHeight - padBottom + 14}
                    textAnchor="middle"
                    className="text-[9px] fill-purple-300 font-mono font-bold"
                  >
                    t_fin2 ≈ 60 s
                  </text>

                  {/* Exp 1: t_fin1 = 118s */}
                  <line
                    x1={mapX(exp1.tFin)}
                    y1={mapY(exp1.xf * 0.98)}
                    x2={mapX(exp1.tFin)}
                    y2={svgHeight - padBottom}
                    stroke="#38bdf8"
                    strokeDasharray="4 3"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx={mapX(exp1.tFin)}
                    cy={mapY(exp1.xf * 0.98)}
                    r="5"
                    fill="#38bdf8"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={mapX(exp1.tFin) - 36}
                    y={svgHeight - padBottom + 2}
                    width="72"
                    height="18"
                    rx="4"
                    fill="#082f49"
                    stroke="#38bdf8"
                    strokeWidth="1"
                  />
                  <text
                    x={mapX(exp1.tFin)}
                    y={svgHeight - padBottom + 14}
                    textAnchor="middle"
                    className="text-[9px] fill-sky-300 font-mono font-bold"
                  >
                    t_fin1 ≈ 118 s
                  </text>
                </g>
              )}

              {/* Les 3 Courbes (sans croisement) */}
              {/* Exp 1 : Bleu ciel */}
              <path d={path1} fill="none" stroke="#38bdf8" strokeWidth="2.8" />

              {/* Exp 2 : Violet */}
              <path d={path2} fill="none" stroke="#a855f7" strokeWidth="2.8" />

              {/* Exp 3 : Orange */}
              <path d={path3} fill="none" stroke="#f97316" strokeWidth="3.2" />

              {/* Ligne verticale du curseur */}
              <line
                x1={mapX(t_scrub)}
                y1={padTop}
                x2={mapX(t_scrub)}
                y2={svgHeight - padBottom}
                stroke="#cbd5e1"
                strokeDasharray="2 3"
                strokeWidth="1.5"
              />

              {/* Points sur chaque courbe */}
              <circle cx={mapX(t_scrub)} cy={mapY(x1_scrub)} r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx={mapX(t_scrub)} cy={mapY(x2_scrub)} r="4.5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx={mapX(t_scrub)} cy={mapY(x3_scrub)} r="4.5" fill="#f97316" stroke="#ffffff" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Légende ordonnée des courbes avec durées associées */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full bg-orange-500" />
                <span className="text-orange-300 font-semibold">
                  Exp. 3 : T = 40°C ⟶ <strong>t_fin3 = 28 s</strong> (Durée la plus courte !)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full bg-purple-500" />
                <span className="text-purple-300 font-semibold">
                  Exp. 2 : [I⁻] = 0,20 M ⟶ <strong>t_fin2 = 60 s</strong> (Durée réduite de moitié)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full bg-sky-400" />
                <span className="text-sky-300 font-semibold">
                  Exp. 1 : Référence (20°C, 0,10 M) ⟶ <strong>t_fin1 = 118 s</strong> (Durée la plus longue)
                </span>
              </div>
            </div>

            <div className="text-[11px] text-emerald-300 font-mono font-bold">
              ✓ Même asymptote horizontale xf = 2,50 mmol
            </div>
          </div>

          {/* 4. Barre de comparaison visuelle des durées (Δt) pour les élèves */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
              <div className="flex items-center gap-2">
                <Hourglass className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs sm:text-sm font-bold text-white">
                  Comparaison directe des durées de réaction : Mise en évidence de l'inégalité Δt₃ &lt; Δt₂ &lt; Δt₁
                </h4>
              </div>
              <div className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold">
                Δt₃ (28 s) &lt; Δt₂ (60 s) &lt; Δt₁ (118 s)
              </div>
            </div>

            {/* 3 Barres horizontales de durée */}
            <div className="space-y-2.5 pt-1 text-xs font-mono">
              {/* Exp 3 */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-orange-300 font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    Expérience 3 (40°C) : Durée de réaction Δt₃ = 28 s
                  </span>
                  <span className="text-orange-400 font-bold">⚡ Réaction la plus courte (4× plus rapide)</span>
                </div>
                <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-orange-600 to-orange-400 rounded-full w-[24%]" />
                </div>
              </div>

              {/* Exp 2 */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-purple-300 font-bold flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-purple-400" />
                    Expérience 2 (0,20 M) : Durée de réaction Δt₂ = 60 s
                  </span>
                  <span className="text-purple-400 font-bold">⏱ Durée raccourcie de moitié (2× plus rapide)</span>
                </div>
                <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-full w-[51%]" />
                </div>
              </div>

              {/* Exp 1 */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-sky-300 font-bold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
                    Expérience 1 (Référence 20°C, 0,10 M) : Durée de réaction Δt₁ = 118 s
                  </span>
                  <span className="text-slate-400">⏳ Durée de référence (la plus longue)</span>
                </div>
                <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-sky-600 to-sky-400 rounded-full w-[100%]" />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed pt-1 border-t border-slate-800/80">
              💡 <strong>Ce que retient l'élève :</strong> Plus la température ou la concentration initiale est élevée, plus la vitesse de réaction est grande, et donc <strong>plus la durée globale de la réaction (t_fin) se raccourcit</strong>. Cependant, le plateau final xf ne bouge pas car il ne dépend que de la quantité initiale du réactif limitant.
            </p>
          </div>

          {/* Curseur temporel interactif */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-bold flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>
                  Positionnement à l'instant t :
                </span>
              </span>
              <span className="font-mono font-bold text-cyan-300 text-sm">
                t = {t_scrub} s
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="140"
              step="1"
              value={scrubberTime}
              onChange={(e) => setScrubberTime(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />

            {/* 3 Cartes d'avancement comparé */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums pt-1">
              {/* Exp 3 (la plus rapide) */}
              <div className="bg-slate-900 border border-orange-500/40 p-3 rounded-xl space-y-1.5">
                <div className="text-orange-300 font-bold flex justify-between">
                  <span>Expérience 3 (40°C)</span>
                  <span className="text-[10px] text-orange-400 font-semibold">t_fin = 28 s</span>
                </div>
                <div className="text-slate-300 text-[11px] flex justify-between">
                  <span>Avancement x(t) :</span>
                  <strong className="text-white">{x3_scrub.toFixed(2)} mmol</strong>
                </div>
                <div className="text-slate-300 text-[11px] flex justify-between">
                  <span>Progression :</span>
                  <strong className="text-orange-400">{pct3}%</strong>
                </div>
                <div className="text-[10px] text-emerald-400 pt-1 border-t border-slate-800">
                  {t_scrub >= 28 ? '✓ État final atteint (terminé)' : 'En cours d\'évolution...'}
                </div>
              </div>

              {/* Exp 2 (intermédiaire) */}
              <div className="bg-slate-900 border border-purple-500/40 p-3 rounded-xl space-y-1.5">
                <div className="text-purple-300 font-bold flex justify-between">
                  <span>Expérience 2 ([I⁻] ×2)</span>
                  <span className="text-[10px] text-purple-400 font-semibold">t_fin = 60 s</span>
                </div>
                <div className="text-slate-300 text-[11px] flex justify-between">
                  <span>Avancement x(t) :</span>
                  <strong className="text-white">{x2_scrub.toFixed(2)} mmol</strong>
                </div>
                <div className="text-slate-300 text-[11px] flex justify-between">
                  <span>Progression :</span>
                  <strong className="text-purple-400">{pct2}%</strong>
                </div>
                <div className="text-[10px] text-emerald-400 pt-1 border-t border-slate-800">
                  {t_scrub >= 60 ? '✓ État final atteint (terminé)' : 'En cours d\'évolution...'}
                </div>
              </div>

              {/* Exp 1 (la plus lente) */}
              <div className="bg-slate-900 border border-sky-500/40 p-3 rounded-xl space-y-1.5">
                <div className="text-sky-300 font-bold flex justify-between">
                  <span>Expérience 1 (Référence)</span>
                  <span className="text-[10px] text-sky-400 font-semibold">t_fin = 118 s</span>
                </div>
                <div className="text-slate-300 text-[11px] flex justify-between">
                  <span>Avancement x(t) :</span>
                  <strong className="text-white">{x1_scrub.toFixed(2)} mmol</strong>
                </div>
                <div className="text-slate-300 text-[11px] flex justify-between">
                  <span>Progression :</span>
                  <strong className="text-sky-400">{pct1}%</strong>
                </div>
                <div className="text-[10px] text-emerald-400 pt-1 border-t border-slate-800">
                  {t_scrub >= 118 ? '✓ État final atteint (terminé)' : 'En cours d\'évolution...'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Synthèse officielle et point clé du Bac National */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
            <span>
              Synthèse Officielle de l'Impact sur la Durée (2ème BAC BIOF)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 leading-relaxed">
            {/* Boîte 1 : Pourquoi la durée diminue-t-elle ? */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-orange-400 font-bold">
                <Clock className="w-4 h-4" />
                <span>Pourquoi la durée de réaction diminue-t-elle ?</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                1. <strong>La température (T = 40°C)</strong> augmente l'agitation thermique et l'énergie des chocs efficaces. La vitesse de réaction augmente fortement, ce qui <strong>réduit la durée de la réaction de 118 s à 28 s</strong> (réaction environ 4 fois plus rapide).
                <br /><br />
                2. <strong>La concentration initiale ([I⁻] = 0,20 M)</strong> augmente le nombre de réactifs par unité de volume et donc la fréquence des collisions. La vitesse initiale est doublée, ce qui <strong>réduit la durée de 118 s à 60 s</strong>.
              </p>
            </div>

            {/* Boîte 2 : Pourquoi le plateau xf ne change pas ? */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Pourquoi l'avancement maximal xmax reste-t-il le même ?</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Le réactif limitant est l'eau oxygénée H₂O₂ avec la même quantité initiale (<code className="text-white">n₀(H₂O₂) = 2,50 mmol</code>) dans les 3 expériences.
                <br /><br />
                Un facteur cinétique modifie <strong>la vitesse d'évolution (la durée Δt)</strong> mais <strong>ne modifie jamais l'état final xf</strong> si les quantités initiales du réactif limitant sont inchangées.
                <br /><br />
                Par conséquent, les trois courbes convergent vers le même plateau horizontal : <code className="text-emerald-400 font-bold">xf = 2,50 mmol</code> !
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
