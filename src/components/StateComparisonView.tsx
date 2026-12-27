import React, { useState } from 'react';
import {
  LineChart,
  Layers,
  Thermometer,
  Droplets,
  AlertCircle,
  TrendingUp,
  Table,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface ExperimentCase {
  id: number;
  label: string;
  name: string;
  concI: number; // [I-]0 mol/L
  concH2O2: number; // [H2O2]0 mol/L
  temp: number; // °C
  color: string;
  observation: string;
  dashed?: boolean;
}

export const StateComparisonView: React.FC = () => {
  // Volume total V = 100 mL = 0.1 L (mix of V1 = 50mL and V2 = 50mL)
  const V_total = 0.1; // Liters

  // The 3 exact experiments from the user's exercise / exam document
  const baseExperiments: ExperimentCase[] = [
    {
      id: 1,
      label: 'Expérience 1 (Référence)',
      name: 'Exp. 1 (T = 20°C, [I⁻]₀ = 0,10 M, [H₂O₂]₀ = 0,10 M)',
      concI: 0.10,
      concH2O2: 0.10,
      temp: 20,
      color: '#38bdf8', // Sky Blue
      observation: 'La coloration brune apparaît lentement (référence de base).'
    },
    {
      id: 2,
      label: 'Expérience 2 (Concentration accrue)',
      name: 'Exp. 2 (T = 20°C, [I⁻]₀ = 0,20 M, [H₂O₂]₀ = 0,10 M)',
      concI: 0.20,
      concH2O2: 0.10,
      temp: 20,
      color: '#a855f7', // Purple
      observation: 'La coloration brune apparaît plus rapidement ET atteint un état final xf plus élevé !'
    },
    {
      id: 3,
      label: 'Expérience 3 (Température accrue)',
      name: 'Exp. 3 (T = 40°C, [I⁻]₀ = 0,10 M, [H₂O₂]₀ = 0,10 M)',
      concI: 0.10,
      concH2O2: 0.10,
      temp: 40,
      color: '#f97316', // Orange
      observation: 'La coloration brune apparaît plus rapidement, MAIS l\'état final xf reste STRICTEMENT IDENTIQUE à l\'Exp. 1 !'
    }
  ];

  // Custom experiment 4 for student self-testing / sandbox
  const [customTemp, setCustomTemp] = useState<number>(30);
  const [customConcI, setCustomConcI] = useState<number>(0.15);
  const [customConcH2O2, setCustomConcH2O2] = useState<number>(0.10);
  const [showCustom, setShowCustom] = useState<boolean>(true);

  // Time scrubber to inspect and compare at instant t
  const [scrubberTime, setScrubberTime] = useState<number>(40);

  // Helper: compute x_max and rate constant k for H2O2 + 2I- + 2H+ -> I2 + 2H2O
  // Equation bilan: H2O2 + 2 I- + 2 H+ -> I2 + 2 H2O
  // n0(H2O2) = [H2O2]0 * V/2 = [H2O2]0 * 0.05 mol
  // n0(I-) = [I-]0 * V/2 = [I-]0 * 0.05 mol
  // x_max_H2O2 = n0(H2O2) / 1
  // x_max_I = n0(I-) / 2
  // x_max = min(x_max_H2O2, x_max_I) in mmol
  const computeExpMetrics = (concI: number, concH2O2: number, temp: number) => {
    const n_H2O2_mmol = (concH2O2 * 0.05) * 1000; // in mmol
    const n_I_mmol = (concI * 0.05) * 1000; // in mmol

    // For H2O2 + 2 I- -> I2
    const x_max_from_H2O2 = n_H2O2_mmol / 1.0;
    const x_max_from_I = n_I_mmol / 2.0;

    const xf = Math.min(x_max_from_H2O2, x_max_from_I);
    const limitant = x_max_from_I < x_max_from_H2O2 ? 'I⁻ (ions iodure)' : 'H₂O₂ (eau oxygénée)';

    // Rate constant k depends strongly on T (Arrhenius activation) and concentration factor
    const baseK = 0.022; // s^-1 at 20°C
    const tempFactor = Math.exp((temp - 20) / 15);
    // Kinetic order 1 w.r.t H2O2 and 1 w.r.t I-
    const concFactor = Math.sqrt((concI / 0.10) * (concH2O2 / 0.10));
    const k = baseK * tempFactor * concFactor;

    const t_half = Math.log(2) / k;

    return { xf, limitant, k, t_half, n_H2O2_mmol, n_I_mmol };
  };

  const exp1Metrics = computeExpMetrics(0.10, 0.10, 20);
  const exp2Metrics = computeExpMetrics(0.20, 0.10, 20);
  const exp3Metrics = computeExpMetrics(0.10, 0.10, 40);
  const customMetrics = computeExpMetrics(customConcI, customConcH2O2, customTemp);

  // SVG Chart Setup
  const svgWidth = 720;
  const svgHeight = 360;
  const padLeft = 70;
  const padRight = 35;
  const padTop = 35;
  const padBottom = 50;

  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const maxTime = 160; // seconds
  const maxY = 6.0; // mmol

  const mapX = (t: number) => padLeft + (t / maxTime) * chartW;
  const mapY = (x: number) => padTop + chartH - (x / maxY) * chartH;

  // Generate path points for an experiment
  const generatePath = (xf: number, k: number) => {
    const steps = 70;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxTime;
      const x = xf * (1 - Math.exp(-k * t));
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapX(t).toFixed(1)} ${mapY(x).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const pathExp1 = generatePath(exp1Metrics.xf, exp1Metrics.k);
  const pathExp2 = generatePath(exp2Metrics.xf, exp2Metrics.k);
  const pathExp3 = generatePath(exp3Metrics.xf, exp3Metrics.k);
  const pathCustom = generatePath(customMetrics.xf, customMetrics.k);

  // Values at scrubber time
  const xAtScrubber = (xf: number, k: number) => xf * (1 - Math.exp(-k * scrubberTime));
  const vAtScrubber = (xf: number, k: number) => (k * xf * Math.exp(-k * scrubberTime)) / V_total;

  return (
    <div className="w-full space-y-6">
      {/* Title & Core pedagogical takeaway banner */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Règle d'Or 2ème BAC BIOF · Comparaison État Final vs Vitesse
            </span>
          </div>
          <div className="text-xs font-mono text-cyan-300 bg-cyan-950/60 px-3 py-1 rounded-full border border-cyan-800/60">
            H₂O₂(aq) + 2I⁻(aq) + 2H⁺(aq) ⟶ I₂(aq) + 2H₂O(l)
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white leading-tight">
          Différence Fondamentale : Effet de la Température (T) vs Effet de la Concentration ([X]₀)
        </h3>

        {/* 2 Comparative Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="bg-orange-950/30 border border-orange-700/50 rounded-xl p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-orange-400">
              <Thermometer className="w-4 h-4 shrink-0" />
              <span>1. Effet de la Température (T)</span>
            </div>
            <p className="text-xs text-orange-200 leading-relaxed">
              La température est un <strong>facteur cinétique pur</strong>.
              <br />
              &bull; Augmenter T <strong>accélère la réaction</strong> (la pente est plus raide, <code className="text-white font-mono">t₁/₂</code> diminue).
              <br />
              &bull; Mais l'état final <strong>xf (plateau) reste STRICTEMENT INCHANGÉ</strong> (car les quantités de réactifs introduites n'ont pas changé) !
            </p>
          </div>

          <div className="bg-purple-950/30 border border-purple-700/50 rounded-xl p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
              <Droplets className="w-4 h-4 shrink-0" />
              <span>2. Effet de la Concentration Initiale ([X]₀)</span>
            </div>
            <p className="text-xs text-purple-200 leading-relaxed">
              La concentration initiale joue un <strong>double rôle</strong> :
              <br />
              &bull; Elle <strong>accélère la vitesse</strong> initiale (plus de molécules par volume = plus de chocs).
              <br />
              &bull; Si le réactif augmenté était le <strong>réactif limitant</strong>, elle <strong>AUGMENTE L'AVANCEMENT FINAL xf</strong> (le plateau s'élève) !
            </p>
          </div>
        </div>
      </div>

      {/* Official Exercise Table matching User Image */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <Table className="w-4 h-4 text-cyan-400" />
            <span>Tableau Officiel des 3 Expériences Réalisées</span>
          </h4>
          <span className="text-[11px] text-slate-400">Source : Sujet National Type Bac</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700 text-slate-300 bg-slate-950/80">
                <th className="py-2.5 px-3 font-semibold">Expérience</th>
                <th className="py-2.5 px-3 font-semibold">[I⁻]₀ (mol·L⁻¹)</th>
                <th className="py-2.5 px-3 font-semibold">[H₂O₂]₀ (mol·L⁻¹)</th>
                <th className="py-2.5 px-3 font-semibold">T (°C)</th>
                <th className="py-2.5 px-3 font-semibold">Réactif Limitant</th>
                <th className="py-2.5 px-3 font-semibold">Avancement Final xf</th>
                <th className="py-2.5 px-3 font-semibold">Demi-vie t₁/₂</th>
                <th className="py-2.5 px-3 font-semibold">Observation & Interprétation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
              {/* Exp 1 */}
              <tr className="hover:bg-slate-800/40 text-slate-300">
                <td className="py-2.5 px-3 font-bold text-sky-400">Exp. 1</td>
                <td className="py-2.5 px-3">0,10</td>
                <td className="py-2.5 px-3">0,10</td>
                <td className="py-2.5 px-3">20</td>
                <td className="py-2.5 px-3 text-amber-300">I⁻ (0,005 mol)</td>
                <td className="py-2.5 px-3 text-cyan-300 font-bold">{exp1Metrics.xf.toFixed(2)} mmol</td>
                <td className="py-2.5 px-3">{exp1Metrics.t_half.toFixed(1)} s</td>
                <td className="py-2.5 px-3 font-sans text-slate-300">
                  Coloration brune lente (courbe de référence).
                </td>
              </tr>
              {/* Exp 2 */}
              <tr className="hover:bg-slate-800/40 text-slate-300 bg-purple-950/20">
                <td className="py-2.5 px-3 font-bold text-purple-400">Exp. 2</td>
                <td className="py-2.5 px-3 text-purple-300 font-bold">0,20 (&times;2)</td>
                <td className="py-2.5 px-3">0,10</td>
                <td className="py-2.5 px-3">20</td>
                <td className="py-2.5 px-3 text-emerald-300">Mélange stœchiométrique</td>
                <td className="py-2.5 px-3 text-purple-300 font-bold">
                  {exp2Metrics.xf.toFixed(2)} mmol <span className="text-[10px] text-emerald-400 font-bold">(Double !)</span>
                </td>
                <td className="py-2.5 px-3 text-purple-300">{exp2Metrics.t_half.toFixed(1)} s</td>
                <td className="py-2.5 px-3 font-sans text-purple-200">
                  Brune plus rapide <strong>ET</strong> plateau final 2 fois plus haut (<code className="text-amber-300">xf₂ &gt; xf₁</code>).
                </td>
              </tr>
              {/* Exp 3 */}
              <tr className="hover:bg-slate-800/40 text-slate-300 bg-orange-950/20">
                <td className="py-2.5 px-3 font-bold text-orange-400">Exp. 3</td>
                <td className="py-2.5 px-3">0,10</td>
                <td className="py-2.5 px-3">0,10</td>
                <td className="py-2.5 px-3 text-orange-300 font-bold">40 (+20°C)</td>
                <td className="py-2.5 px-3 text-amber-300">I⁻ (identique à Exp 1)</td>
                <td className="py-2.5 px-3 text-orange-300 font-bold">
                  {exp3Metrics.xf.toFixed(2)} mmol <span className="text-[10px] text-amber-400 font-semibold">(Même xf que 1 !)</span>
                </td>
                <td className="py-2.5 px-3 text-orange-300 font-bold">{exp3Metrics.t_half.toFixed(1)} s (Plus court)</td>
                <td className="py-2.5 px-3 font-sans text-orange-200">
                  Brune plus rapide, <strong>MÊME plateau final</strong> que Exp 1 (<code className="text-amber-300">xf₃ = xf₁</code>) !
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Multi-Curve Comparison Graph: x = f(t) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <LineChart className="w-5 h-5 text-emerald-400" />
            <div>
              <h4 className="text-sm font-bold text-white">
                Superposition Graphique des Courbes d'Avancement <code className="text-cyan-300 font-mono">x(t)</code>
              </h4>
              <p className="text-xs text-slate-400">
                Visualisez immédiatement le niveau du plateau final (xf) et la vitesse initiale (pente à t=0).
              </p>
            </div>
          </div>

          {/* Toggle Custom Sandbox Curve */}
          <button
            onClick={() => setShowCustom(!showCustom)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              showCustom
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showCustom ? 'Masquer Expérience 4 (Test Libre)' : 'Ajouter Expérience 4 (Test Libre)'}</span>
          </button>
        </div>

        {/* SVG Interactive Chart Canvas */}
        <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-2 flex justify-center items-center overflow-x-auto shadow-inner">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full max-w-[760px] h-auto">
            {/* Horizontal Grid lines */}
            {[0, 1.25, 2.5, 3.75, 5.0].map((val) => {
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

            {/* Vertical Grid lines */}
            {[0, 20, 40, 60, 80, 100, 120, 140, 160].map((t) => {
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

            {/* Axes */}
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

            {/* Axis labels */}
            <text
              x={svgWidth - padRight}
              y={svgHeight - padBottom + 32}
              textAnchor="end"
              className="text-[11px] fill-slate-300 font-semibold"
            >
              Temps t (s) ⟶
            </text>
            <text
              x={padLeft - 12}
              y={padTop - 12}
              textAnchor="start"
              className="text-[11px] fill-cyan-400 font-bold"
            >
              Avancement x (mmol) ↑
            </text>

            {/* Plateau Horizontal Lines (State Finals) */}
            {/* Plateau 1 & 3: xf = 2.5 mmol */}
            <line
              x1={padLeft}
              y1={mapY(2.5)}
              x2={svgWidth - padRight}
              y2={mapY(2.5)}
              stroke="#38bdf8"
              strokeDasharray="5 5"
              strokeWidth="1.3"
            />
            <text
              x={svgWidth - padRight - 5}
              y={mapY(2.5) - 6}
              textAnchor="end"
              className="text-[10px] fill-sky-300 font-mono font-bold"
            >
              Plateau Exp. 1 & Exp. 3 : xf = 2,50 mmol (MÊME ÉTAT FINAL)
            </text>

            {/* Plateau 2: xf = 5.0 mmol */}
            <line
              x1={padLeft}
              y1={mapY(5.0)}
              x2={svgWidth - padRight}
              y2={mapY(5.0)}
              stroke="#a855f7"
              strokeDasharray="5 5"
              strokeWidth="1.3"
            />
            <text
              x={svgWidth - padRight - 5}
              y={mapY(5.0) - 6}
              textAnchor="end"
              className="text-[10px] fill-purple-300 font-mono font-bold"
            >
              Plateau Exp. 2 : xf = 5,00 mmol (ÉTAT FINAL PLUS ÉLEVÉ !)
            </text>

            {/* Curves */}
            {/* Exp 1 Curve: Reference (Blue) */}
            <path d={pathExp1} fill="none" stroke="#38bdf8" strokeWidth="2.8" />

            {/* Exp 3 Curve: Higher Temp (Orange) - Faster, but same plateau as 1! */}
            <path d={pathExp3} fill="none" stroke="#f97316" strokeWidth="2.8" />

            {/* Exp 2 Curve: Higher Concentration of Limiting Reactant (Purple) - Faster AND higher plateau! */}
            <path d={pathExp2} fill="none" stroke="#a855f7" strokeWidth="3" />

            {/* Custom Exp 4 if enabled */}
            {showCustom && (
              <path
                d={pathCustom}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeDasharray="6 3"
              />
            )}

            {/* Scrubber vertical line */}
            <line
              x1={mapX(scrubberTime)}
              y1={padTop}
              x2={mapX(scrubberTime)}
              y2={svgHeight - padBottom}
              stroke="#cbd5e1"
              strokeDasharray="2 3"
              strokeWidth="1.5"
            />
            {/* Scrubber points on each curve */}
            <circle cx={mapX(scrubberTime)} cy={mapY(xAtScrubber(exp1Metrics.xf, exp1Metrics.k))} r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx={mapX(scrubberTime)} cy={mapY(xAtScrubber(exp2Metrics.xf, exp2Metrics.k))} r="4.5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx={mapX(scrubberTime)} cy={mapY(xAtScrubber(exp3Metrics.xf, exp3Metrics.k))} r="4.5" fill="#f97316" stroke="#ffffff" strokeWidth="1.5" />
            {showCustom && (
              <circle cx={mapX(scrubberTime)} cy={mapY(xAtScrubber(customMetrics.xf, customMetrics.k))} r="4.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
            )}
          </svg>
        </div>

        {/* Legend pills under chart */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-950/80 p-3 rounded-xl border border-slate-800">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1.5 rounded-full bg-sky-400" />
              <span className="text-sky-300 font-semibold">Exp. 1 : Référence (20°C, 0,10 M)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1.5 rounded-full bg-purple-500" />
              <span className="text-purple-300 font-semibold">Exp. 2 : [I⁻] accrue (20°C, 0,20 M) ⟶ xf doublé !</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1.5 rounded-full bg-orange-500" />
              <span className="text-orange-300 font-semibold">Exp. 3 : T accrue (40°C, 0,10 M) ⟶ même xf !</span>
            </div>
            {showCustom && (
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-emerald-300 font-semibold">Exp. 4 : Votre Test</span>
              </div>
            )}
          </div>
        </div>

        {/* Scrubber slider & live comparison box */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-bold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Comparer les 3 Expériences à l'instant t :</span>
            </span>
            <span className="font-mono font-bold text-cyan-300 text-sm">
              t = {scrubberTime} s
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="160"
            step="1"
            value={scrubberTime}
            onChange={(e) => setScrubberTime(Number(e.target.value))}
            className="w-full"
          />

          {/* Comparative metrics at instant t */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-xs tabular-nums">
            {/* Exp 1 */}
            <div className="bg-slate-900 border border-sky-500/40 p-3 rounded-xl space-y-1">
              <div className="text-sky-300 font-bold flex justify-between">
                <span>Expérience 1</span>
                <span>(20°C)</span>
              </div>
              <div className="text-slate-400 text-[11px]">
                x(t) = <strong className="text-white">{xAtScrubber(exp1Metrics.xf, exp1Metrics.k).toFixed(2)} mmol</strong>
              </div>
              <div className="text-slate-400 text-[11px]">
                v(t) = <strong className="text-sky-300">{vAtScrubber(exp1Metrics.xf, exp1Metrics.k).toFixed(3)} mmol/(L·s)</strong>
              </div>
              <div className="text-[10px] text-slate-500 pt-0.5 border-t border-slate-800">
                État final : xf = 2,50 mmol
              </div>
            </div>

            {/* Exp 2 */}
            <div className="bg-slate-900 border border-purple-500/40 p-3 rounded-xl space-y-1">
              <div className="text-purple-300 font-bold flex justify-between">
                <span>Expérience 2</span>
                <span>([I⁻] = 0,20 M)</span>
              </div>
              <div className="text-slate-400 text-[11px]">
                x(t) = <strong className="text-white">{xAtScrubber(exp2Metrics.xf, exp2Metrics.k).toFixed(2)} mmol</strong>
              </div>
              <div className="text-slate-400 text-[11px]">
                v(t) = <strong className="text-purple-300">{vAtScrubber(exp2Metrics.xf, exp2Metrics.k).toFixed(3)} mmol/(L·s)</strong>
              </div>
              <div className="text-[10px] text-purple-400 font-semibold pt-0.5 border-t border-slate-800">
                État final : xf = 5,00 mmol (Plus haut !)
              </div>
            </div>

            {/* Exp 3 */}
            <div className="bg-slate-900 border border-orange-500/40 p-3 rounded-xl space-y-1">
              <div className="text-orange-300 font-bold flex justify-between">
                <span>Expérience 3</span>
                <span>(40°C)</span>
              </div>
              <div className="text-slate-400 text-[11px]">
                x(t) = <strong className="text-white">{xAtScrubber(exp3Metrics.xf, exp3Metrics.k).toFixed(2)} mmol</strong>
              </div>
              <div className="text-slate-400 text-[11px]">
                v(t) = <strong className="text-orange-300">{vAtScrubber(exp3Metrics.xf, exp3Metrics.k).toFixed(3)} mmol/(L·s)</strong>
              </div>
              <div className="text-[10px] text-amber-400 font-semibold pt-0.5 border-t border-slate-800">
                État final : xf = 2,50 mmol (Identique à 1 !)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sandbox Expérience 4 (Custom controls if enabled) */}
      {showCustom && (
        <div className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Bac Sandbox : Créez l'Expérience 4 et observez l'impact sur le Plateau</span>
            </h4>
            <span className="font-mono text-xs text-emerald-400">
              xf = {customMetrics.xf.toFixed(2)} mmol · t₁/₂ = {customMetrics.t_half.toFixed(1)} s
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Température T (°C)</span>
                <span className="font-mono text-orange-400 font-bold">{customTemp}°C</span>
              </div>
              <input
                type="range"
                min="10"
                max="60"
                step="1"
                value={customTemp}
                onChange={(e) => setCustomTemp(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>[I⁻]₀ (mol/L)</span>
                <span className="font-mono text-purple-400 font-bold">{customConcI.toFixed(2)} M</span>
              </div>
              <input
                type="range"
                min="0.04"
                max="0.30"
                step="0.01"
                value={customConcI}
                onChange={(e) => setCustomConcI(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>[H₂O₂]₀ (mol/L)</span>
                <span className="font-mono text-cyan-400 font-bold">{customConcH2O2.toFixed(2)} M</span>
              </div>
              <input
                type="range"
                min="0.04"
                max="0.25"
                step="0.01"
                value={customConcH2O2}
                onChange={(e) => setCustomConcH2O2(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Synthesis Checklist for the National Exam */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-amber-400" />
          <span>Fiche Réflexe pour l'Examen National (2ème BAC BIOF)</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300 leading-relaxed">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="font-bold text-sky-300 block">Comment justifier l'effet de T ?</span>
            <p className="text-[11px] text-slate-400">
              « Dans l'Expérience 3, la température est plus élevée (40°C &gt; 20°C). L'agitation thermique augmente le nombre de chocs efficaces par seconde : la vitesse initiale est donc plus grande (<code className="text-amber-300">t₁/₂ est plus petit</code>). Cependant, la quantité de matière du réactif limitant est inchangée, donc l'avancement final reste identique : <code className="text-cyan-300">xf₃ = xf₁</code>. »
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="font-bold text-purple-300 block">Comment justifier l'effet de [I⁻]₀ ?</span>
            <p className="text-[11px] text-slate-400">
              « Dans l'Expérience 2, la concentration initiale en ion iodure est doublée (0,20 &gt; 0,10 mol/L). La fréquence des chocs augmente, ce qui accélère la réaction. De plus, I⁻ étant le réactif limitant de l'expérience 1, l'augmentation de sa quantité de matière initiale augmente l'avancement maximal : <code className="text-purple-300">xf₂ = 2 &times; xf₁ = 5,0 mmol</code>. »
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
