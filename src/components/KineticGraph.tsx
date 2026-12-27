import React, { useState } from 'react';
import { KineticParameters } from '../types/chemistry';
import { StateComparisonView } from './StateComparisonView';
import {
  LineChart,
  Clock,
  TrendingUp,
  Layers,
  Table,
  HelpCircle
} from 'lucide-react';

interface KineticGraphProps {
  params: KineticParameters;
  elapsedTime: number;
}

export const KineticGraph: React.FC<KineticGraphProps> = ({ params, elapsedTime }) => {
  // Sub-tabs: 'interactive_curve' or 'state_comparison_bac'
  const [activeView, setActiveView] = useState<'state_comparison_bac' | 'interactive_curve'>('state_comparison_bac');
  const [showComparison, setShowComparison] = useState(false);
  const [scrubberTime, setScrubberTime] = useState<number>(30);

  // Reaction parameters for H2O2 + 2I- -> I2 + 4H2O
  // Volume total V = 100 mL = 0.1 L
  const V_total = 0.1; // Liters
  const n_H2O2 = params.concentrationA * 0.05; // mol in 50 mL
  const n_I = (params.concentrationB * 0.05) / 2; // mol equivalent in 50 mL
  const x_max = Math.min(n_H2O2, n_I) * 1000; // in mmol (typically 1 to 5 mmol)

  // Rate constant k depending on temperature and catalyst
  const getRateConstant = (temp: number, cat: boolean) => {
    const k0 = 0.015;
    const Ea = cat ? 25000 : 52000; // J/mol
    const R = 8.314;
    const T_kelvin = temp + 273.15;
    const factor = Math.exp(-Ea / (R * T_kelvin)) / Math.exp(-Ea / (R * 298.15));
    return k0 * factor * (cat ? 3.0 : 1.0);
  };

  const currentK = getRateConstant(params.temperature, params.catalyst !== 'none');
  const t_half = Math.log(2) / currentK;

  // Comparison curves datasets (0 to 180 seconds)
  const maxPlotTime = 180;
  const numPoints = 60;
  const timeStep = maxPlotTime / numPoints;

  // Calculate points for current curve
  const currentPoints: { t: number; x: number }[] = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = i * timeStep;
    const xVal = x_max * (1 - Math.exp(-currentK * t));
    currentPoints.push({ t, x: xVal });
  }

  // Curve 1: Low Temp (15°C)
  const k_low = getRateConstant(15, false);
  const pointsLow = currentPoints.map((pt) => ({
    t: pt.t,
    x: x_max * (1 - Math.exp(-k_low * pt.t)),
  }));

  // Curve 2: High Temp (50°C)
  const k_high = getRateConstant(50, false);
  const pointsHigh = currentPoints.map((pt) => ({
    t: pt.t,
    x: x_max * (1 - Math.exp(-k_high * pt.t)),
  }));

  // Curve 3: With Catalyst (25°C + Fe3+)
  const k_cat = getRateConstant(25, true);
  const pointsCat = currentPoints.map((pt) => ({
    t: pt.t,
    x: x_max * (1 - Math.exp(-k_cat * pt.t)),
  }));

  // Graph dimensions
  const svgWidth = 650;
  const svgHeight = 340;
  const padLeft = 65;
  const padRight = 30;
  const padTop = 30;
  const padBottom = 45;

  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const maxPlotX = x_max * 1.15;

  const mapX = (t: number) => padLeft + (t / maxPlotTime) * chartW;
  const mapY = (x: number) => padTop + chartH - (x / maxPlotX) * chartH;

  // Generate SVG path string
  const makePathD = (pts: { t: number; x: number }[]) => {
    return pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.t).toFixed(1)} ${mapY(p.x).toFixed(1)}`)
      .join(' ');
  };

  // Tangent calculation at scrubber time
  const t_scrub = Math.max(0, Math.min(maxPlotTime, scrubberTime));
  const x_scrub = x_max * (1 - Math.exp(-currentK * t_scrub));
  const slope_dx_dt = currentK * x_max * Math.exp(-currentK * t_scrub); // in mmol/s
  const volumetric_rate = slope_dx_dt / V_total; // mmol/(L·s)

  // Tangent segment: t_scrub - 20s to t_scrub + 20s
  const dt_span = 25;
  const t1 = Math.max(0, t_scrub - dt_span);
  const t2 = Math.min(maxPlotTime, t_scrub + dt_span);
  const x1 = x_scrub + slope_dx_dt * (t1 - t_scrub);
  const x2 = x_scrub + slope_dx_dt * (t2 - t_scrub);

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 overflow-hidden select-none">
      {/* Top View Selector Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex-wrap gap-2 shrink-0">
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveView('state_comparison_bac')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'state_comparison_bac'
                ? 'bg-gradient-to-r from-purple-600 to-amber-600 text-white shadow-md shadow-purple-600/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Table className="w-3.5 h-3.5 text-amber-300" />
            <span>Comparaison État Final : Température vs Concentrations (Sujet BAC)</span>
          </button>

          <button
            onClick={() => setActiveView('interactive_curve')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'interactive_curve'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LineChart className="w-3.5 h-3.5 text-emerald-300" />
            <span>Graphe Simple x(t), Tangente & t₁/₂</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 hidden lg:block">
          {activeView === 'state_comparison_bac' ? (
            <span className="text-amber-300 font-medium">🎯 Clarification : Pourquoi xf change ou reste constant ?</span>
          ) : (
            <span>Exploitation de la tangente et calcul de la vitesse volumique</span>
          )}
        </div>
      </div>

      {/* Main Content Viewport */}
      <div className="flex-1 overflow-y-auto">
        {activeView === 'state_comparison_bac' ? (
          <div className="p-4 sm:p-6 max-w-6xl mx-auto">
            <StateComparisonView />
          </div>
        ) : (
          <div className="flex flex-col xl:flex-row h-full">
            {/* Main Chart Column */}
            <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-3">
              {/* Header toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <LineChart className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-slate-100">
                    Courbe d'Avancement Cinétique : <code className="text-cyan-400 font-mono">x = f(t)</code>
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowComparison(!showComparison)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      showComparison
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{showComparison ? 'Masquer Comparaison' : 'Comparer Multi-Facteurs (BAC)'}</span>
                  </button>
                </div>
              </div>

              {/* SVG Interactive Chart Stage */}
              <div className="relative bg-slate-900/80 border border-slate-800 rounded-xl p-2 flex justify-center items-center overflow-x-auto shadow-inner">
                <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full max-w-[700px] h-auto">
                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1.0].map((frac, i) => {
                    const yVal = frac * maxPlotX;
                    const yPos = mapY(yVal);
                    return (
                      <g key={`ygrid-${i}`}>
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
                          {yVal.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}

                  {[0, 30, 60, 90, 120, 150, 180].map((t) => {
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

                  {/* Axis Labels */}
                  <text
                    x={svgWidth - padRight}
                    y={svgHeight - padBottom + 32}
                    textAnchor="end"
                    className="text-[11px] fill-slate-300 font-semibold"
                  >
                    Temps t (s) ⟶
                  </text>
                  <text
                    x={padLeft - 10}
                    y={padTop - 10}
                    textAnchor="start"
                    className="text-[11px] fill-cyan-400 font-semibold"
                  >
                    Avancement x (mmol) ↑
                  </text>

                  {/* Plateau x_f Line */}
                  <line
                    x1={padLeft}
                    y1={mapY(x_max)}
                    x2={svgWidth - padRight}
                    y2={mapY(x_max)}
                    stroke="#0284c7"
                    strokeDasharray="6 4"
                    strokeWidth="1.2"
                  />
                  <text
                    x={svgWidth - padRight - 5}
                    y={mapY(x_max) - 6}
                    textAnchor="end"
                    className="text-[10px] fill-cyan-400 font-mono font-semibold"
                  >
                    xf = xmax = {x_max.toFixed(2)} mmol
                  </text>

                  {/* Half-Life xf / 2 Line & Projection */}
                  <line
                    x1={padLeft}
                    y1={mapY(x_max / 2)}
                    x2={mapX(t_half)}
                    y2={mapY(x_max / 2)}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={mapX(t_half)}
                    y1={mapY(x_max / 2)}
                    x2={mapX(t_half)}
                    y2={svgHeight - padBottom}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                  />
                  <circle cx={mapX(t_half)} cy={mapY(x_max / 2)} r="4.5" fill="#f59e0b" />
                  <text
                    x={mapX(t_half) + 6}
                    y={mapY(x_max / 2) - 8}
                    className="text-[11px] fill-amber-300 font-bold font-mono"
                  >
                    t₁/₂ = {t_half.toFixed(1)} s
                  </text>
                  <text
                    x={padLeft + 5}
                    y={mapY(x_max / 2) - 5}
                    className="text-[10px] fill-amber-300 font-mono"
                  >
                    xf / 2
                  </text>

                  {/* Comparison Curves if enabled */}
                  {showComparison && (
                    <>
                      {/* Cold 15°C */}
                      <path
                        d={makePathD(pointsLow)}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        strokeOpacity="0.75"
                      />
                      {/* Warm 50°C */}
                      <path
                        d={makePathD(pointsHigh)}
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="2"
                        strokeOpacity="0.8"
                      />
                      {/* Catalyst */}
                      <path
                        d={makePathD(pointsCat)}
                        fill="none"
                        stroke="#a855f7"
                        strokeWidth="2.5"
                        strokeOpacity="0.85"
                      />
                    </>
                  )}

                  {/* Current Active Curve */}
                  <path d={makePathD(currentPoints)} fill="none" stroke="#10b981" strokeWidth="3" />

                  {/* Tangent Line at scrubber point */}
                  <line
                    x1={mapX(t1)}
                    y1={mapY(x1)}
                    x2={mapX(t2)}
                    y2={mapY(x2)}
                    stroke="#f43f5e"
                    strokeWidth="2"
                  />
                  {/* Scrubber point */}
                  <circle
                    cx={mapX(t_scrub)}
                    cy={mapY(x_scrub)}
                    r="5"
                    fill="#f43f5e"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

              {/* Tangent & Time Scrubber Control */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <TrendingUp className="w-4 h-4 text-rose-400" />
                    <span>Explorer la Tangente et Vitesse à l'instant t :</span>
                  </span>
                  <span className="font-mono font-bold text-rose-400 text-sm">
                    t = {t_scrub} s
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="180"
                  step="1"
                  value={scrubberTime}
                  onChange={(e) => setScrubberTime(Number(e.target.value))}
                  className="w-full"
                />

                {/* Real-time derivative calculation card */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-xs tabular-nums">
                  <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400">Avancement atteint x(t)</div>
                    <div className="text-cyan-300 font-bold text-sm">
                      {x_scrub.toFixed(2)} mmol
                    </div>
                  </div>
                  <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400">Pente de la tangente (dx/dt)</div>
                    <div className="text-amber-300 font-bold text-sm">
                      {slope_dx_dt.toFixed(4)} mmol/s
                    </div>
                  </div>
                  <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-400">Vitesse volumique v = (1/V)·dx/dt</div>
                    <div className="text-emerald-300 font-bold text-sm">
                      {volumetric_rate.toFixed(3)} mmol/(L·s)
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: BAC Exploitation Rules & Legend */}
            <div className="w-full xl:w-96 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 p-4 overflow-y-auto space-y-4">
              <h4 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Exploitation Graphique (Baccalauréat)</span>
              </h4>

              {/* Legend */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2 text-xs">
                <div className="font-semibold text-slate-300 text-[11px] uppercase tracking-wider">
                  Légende des Courbes
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1 bg-emerald-500 rounded" />
                    <span className="text-slate-200">Simulation Actuelle (T = {params.temperature}°C)</span>
                  </div>
                  {showComparison && (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-1 bg-sky-400 rounded" />
                        <span className="text-slate-300">Basse Température (15°C, lente)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-1 bg-orange-500 rounded" />
                        <span className="text-slate-300">Haute Température (50°C, rapide)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-1 bg-purple-500 rounded" />
                        <span className="text-slate-300">Avec Catalyseur (Fe³⁺, très rapide)</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-1 bg-rose-500 rounded" />
                    <span className="text-rose-300">Tangente au point t</span>
                  </div>
                </div>
              </div>

              {/* Key BAC Takeaway 1: Evolution of Rate */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1.5">
                <span className="font-bold text-slate-200 block text-xs">
                  1. Pourquoi la vitesse diminue-t-elle ?
                </span>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  La vitesse volumique est proportionnelle à la pente de la tangente. À <code className="text-amber-300">t = 0</code>, les réactifs sont à leur concentration maximale, d'où une pente maximale. Au fur et à mesure de leur consommation, la concentration diminue (facteur cinétique), les chocs efficaces se raréfient, et la tangente devient horizontale (<code className="text-amber-300">v ⟶ 0</code>).
                </p>
              </div>

              {/* Key BAC Takeaway 2: How to find t1/2 */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1.5">
                <span className="font-bold text-slate-200 block text-xs">
                  2. Détermination de t₁/₂ sur le graphe
                </span>
                <ol className="list-decimal list-inside text-slate-400 text-[11px] space-y-1">
                  <li>Repérer la valeur de l'avancement final <strong className="text-cyan-300">xf</strong> sur le plateau horizontal.</li>
                  <li>Calculer l'ordonnée médiane : <strong className="text-amber-300">x(t₁/₂) = xf / 2</strong>.</li>
                  <li>Tracer l'horizontale à cette ordonnée pour couper la courbe.</li>
                  <li>Projeter verticalement sur l'axe des temps pour lire la valeur de <strong className="text-amber-300">t₁/₂</strong>.</li>
                </ol>
              </div>

              {/* Key BAC Takeaway 3: Impact of Catalyst vs Temperature */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1.5">
                <span className="font-bold text-slate-200 block text-xs">
                  3. Piège classique d'examen
                </span>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  L'augmentation de la température ou l'ajout d'un catalyseur fait monter la courbe plus rapidement (<strong className="text-emerald-300">t₁/₂ diminue</strong>), mais <strong>l'avancement final xf ne change JAMAIS</strong> car il ne dépend que de la quantité de matière du réactif limitant !
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
