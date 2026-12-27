import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Timer,
  Play,
  RotateCcw,
  Trophy,
  Flame,
  Droplets,
  Zap,
  Target,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface ChallengePreset {
  id: string;
  title: string;
  badge: string;
  temperature: number; // °C
  concA: number; // [H2O2] mol/L
  concB: number; // [I-] mol/L
  catalyst: 'none' | 'fe3';
  description: string;
}

const PRESETS: ChallengePreset[] = [
  {
    id: 'ambient_standard',
    title: 'Condition Standard de Laboratoire',
    badge: 'Niveau 1',
    temperature: 25,
    concA: 0.10,
    concB: 0.20,
    catalyst: 'none',
    description: 'Température ambiante de 25°C sans catalyseur, concentrations moyennes de TP.'
  },
  {
    id: 'cold_slow',
    title: 'Milieu Froid (Ralentissement)',
    badge: 'Niveau 2',
    temperature: 10,
    concA: 0.08,
    concB: 0.15,
    catalyst: 'none',
    description: 'Faible température : les chocs efficaces se raréfient. Prédire le temps allongé !'
  },
  {
    id: 'hot_boosted',
    title: 'Chauffage au Bain-Marie (50°C)',
    badge: 'Niveau 3',
    temperature: 50,
    concA: 0.15,
    concB: 0.30,
    catalyst: 'none',
    description: 'Agitation thermique vigoureuse : l\'avancement s\'accélère considérablement.'
  },
  {
    id: 'catalyzed_rush',
    title: 'Catalyse Homogène par Fe³⁺',
    badge: 'Niveau Expert',
    temperature: 25,
    concA: 0.10,
    concB: 0.20,
    catalyst: 'fe3',
    description: 'Ajout de quelques gouttes de chlorure de fer (III) : énergie d\'activation drastiquement réduite.'
  }
];

export const ReactionChronoChallenge: React.FC = () => {
  // Preset or custom
  const [selectedPresetId, setSelectedPresetId] = useState<string>('ambient_standard');
  const [temperature, setTemperature] = useState<number>(25);
  const [concA, setConcA] = useState<number>(0.10);
  const [concB, setConcB] = useState<number>(0.20);
  const [catalyst, setCatalyst] = useState<'none' | 'fe3'>('none');

  // Prediction input
  const [predictedSeconds, setPredictedSeconds] = useState<string>('45');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simTime, setSimTime] = useState<number>(0);
  const [currentProgress, setCurrentProgress] = useState<number>(0); // 0 to 1
  const [hasFinished, setHasFinished] = useState<boolean>(false);
  const [userScore, setUserScore] = useState<{
    errorPct: number;
    points: number;
    verdict: string;
    actualTime: number;
  } | null>(null);

  // High score tracking
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('cinelab_chrono_highscore');
    return saved ? Number(saved) : 0;
  });

  // Calculate actual theoretical time to 90% (x = 0.90 * x_max)
  // Law: dx/dt = k * (x_max - x) => x(t) = x_max * (1 - exp(-k*t))
  // At 90%: 1 - exp(-k*t_90) = 0.90 => exp(-k*t_90) = 0.10 => t_90 = -ln(0.10) / k = 2.3026 / k
  // where k depends on T (Arrhenius), concentrations, and catalyst
  const computeK = (temp: number, cA: number, cB: number, cat: 'none' | 'fe3') => {
    const baseK = 0.032;
    const tempFactor = Math.exp((temp - 25) / 16);
    const concFactor = Math.sqrt((cA / 0.10) * (cB / 0.20));
    const catFactor = cat === 'fe3' ? 3.2 : 1.0;
    return baseK * tempFactor * concFactor * catFactor;
  };

  const theoreticalK = computeK(temperature, concA, concB, catalyst);
  const actualT90 = 2.302585 / theoreticalK; // Time in seconds for 90%
  const tHalf = Math.log(2) / theoreticalK; // t1/2

  // Select Preset handler
  const handleSelectPreset = (preset: ChallengePreset) => {
    setSelectedPresetId(preset.id);
    setTemperature(preset.temperature);
    setConcA(preset.concA);
    setConcB(preset.concB);
    setCatalyst(preset.catalyst);
    resetSimulation();
  };

  const resetSimulation = () => {
    setIsSimulating(false);
    setSimTime(0);
    setCurrentProgress(0);
    setHasFinished(false);
    setUserScore(null);
  };

  // Start Chrono Challenge
  const handleStartChallenge = () => {
    const pred = parseFloat(predictedSeconds);
    if (isNaN(pred) || pred <= 0) return;

    resetSimulation();
    setIsSimulating(true);
  };

  // Simulation loop (accelerated virtual time for snappy responsive feel: 1s real = 8s sim)
  useEffect(() => {
    let animId: number;
    let lastStamp = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const dt = (now - lastStamp) / 1000;
      lastStamp = now;

      if (isSimulating && !hasFinished) {
        // Fast-forward factor so students don't wait 100s in real life
        // ~6-8x speedup allows ~5 to 15 seconds real stopwatch
        const speedMultiplier = 6.0;
        setSimTime((prevTime) => {
          const nextTime = prevTime + dt * speedMultiplier;
          // Calculate current progress: x/xmax = 1 - exp(-k * nextTime)
          const prog = 1 - Math.exp(-theoreticalK * nextTime);
          setCurrentProgress(prog);

          if (prog >= 0.90) {
            // Reached 90%!
            setIsSimulating(false);
            setHasFinished(true);

            // Compute score
            const userPred = parseFloat(predictedSeconds) || 0;
            const absDiff = Math.abs(userPred - actualT90);
            const errorPercent = (absDiff / actualT90) * 100;

            let pts = 0;
            let verdict = '';

            if (errorPercent <= 5) {
              pts = 100;
              verdict = 'Précision d\'élite ! (Erreur < 5%) - Félicitations futur bachelier !';
              confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
            } else if (errorPercent <= 15) {
              pts = 85;
              verdict = 'Très bonne prédiction ! (Erreur < 15%) - Maîtrise solide de la cinétique.';
              confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
            } else if (errorPercent <= 30) {
              pts = 60;
              verdict = 'Bonne estimation (Erreur < 30%) - Ajustez le facteur température.';
            } else {
              pts = Math.max(10, Math.round(100 - errorPercent));
              verdict = 'Écart notable - Pensez à utiliser la relation entre t₁/₂ et t(90%).';
            }

            setUserScore({
              errorPct: Math.round(errorPercent),
              points: pts,
              verdict,
              actualTime: Number(actualT90.toFixed(1)),
            });

            if (pts > highScore) {
              setHighScore(pts);
              localStorage.setItem('cinelab_chrono_highscore', String(pts));
            }

            return actualT90;
          }

          return nextTime;
        });
      }
    };

    if (isSimulating) {
      animId = requestAnimationFrame(loop);
    }

    return () => cancelAnimationFrame(animId);
  }, [isSimulating, hasFinished, theoreticalK, actualT90, predictedSeconds, highScore]);

  // Visual color for beaker solution
  const getSolutionColor = () => {
    // Transparent to deep brown
    const p = Math.min(1, currentProgress / 0.90);
    // rgba from clear to dark iodine
    const r = Math.round(248 - p * (248 - 69));
    const g = Math.round(250 - p * (250 - 26));
    const b = Math.round(252 - p * (252 - 3));
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <div className="w-full space-y-6">
      {/* Intro Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-purple-950/50 via-slate-900 to-amber-950/40 p-4 rounded-2xl border border-purple-800/40 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <Timer className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>Défi de Chronométrage Cinétique · 2ème BAC BIOF</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white">
            Prédire le Temps pour Atteindre 90% de la Réaction : <code className="text-cyan-300 font-mono text-xs sm:text-sm">x = 0,90 · x_max</code>
          </h3>
          <p className="text-xs text-slate-300">
            Ajustez les facteurs cinétiques ou choisissez un scénario d'épreuve, évaluez l'impact sur la vitesse et estimez le temps exact avant de lancer la réaction !
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-2 rounded-xl border border-purple-700/50 font-mono">
          <Trophy className="w-5 h-5 text-amber-400" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Meilleur Score</div>
            <div className="text-base font-bold text-amber-300">{highScore} pts</div>
          </div>
        </div>
      </div>

      {/* Preset Scenarios */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
          <span>Scénarios Types d'Examen National</span>
          <span className="text-[11px] text-slate-500">Cliquez pour charger une configuration</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {PRESETS.map((p) => {
            const isSelected = selectedPresetId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPreset(p)}
                disabled={isSimulating}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-purple-950/60 border-purple-500 shadow-md shadow-purple-500/10'
                    : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {p.badge}
                  </span>
                  <span className="text-[11px] text-amber-400 font-mono font-semibold">
                    {p.temperature}°C
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-100">{p.title}</div>
                <div className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {p.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Sandbox Grid: Parameters & Prediction / Live Chrono */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Parameter Tuning Deck (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Paramètres Expérimentaux Choisis
            </h4>
            <span className="text-[11px] font-mono text-cyan-400">
              k &approx; {(theoreticalK * 1000).toFixed(1)} &times; 10⁻³ s⁻¹
            </span>
          </div>

          {/* Temperature Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>Température (T)</span>
              </span>
              <span className="font-mono font-bold text-orange-400 tabular-nums">
                {temperature}°C
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="70"
              step="1"
              value={temperature}
              disabled={isSimulating}
              onChange={(e) => {
                setSelectedPresetId('custom');
                setTemperature(Number(e.target.value));
                resetSimulation();
              }}
              className="w-full"
            />
          </div>

          {/* Concentrations */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                <span>Concentration [H₂O₂]₀</span>
              </span>
              <span className="font-mono font-bold text-cyan-400 tabular-nums">
                {concA.toFixed(2)} mol/L
              </span>
            </div>
            <input
              type="range"
              min="0.04"
              max="0.25"
              step="0.01"
              value={concA}
              disabled={isSimulating}
              onChange={(e) => {
                setSelectedPresetId('custom');
                setConcA(Number(e.target.value));
                resetSimulation();
              }}
              className="w-full"
            />

            <div className="flex justify-between text-xs pt-1">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Droplets className="w-3.5 h-3.5 text-purple-400" />
                <span>Concentration [I⁻]₀</span>
              </span>
              <span className="font-mono font-bold text-purple-400 tabular-nums">
                {concB.toFixed(2)} mol/L
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.45"
              step="0.02"
              value={concB}
              disabled={isSimulating}
              onChange={(e) => {
                setSelectedPresetId('custom');
                setConcB(Number(e.target.value));
                resetSimulation();
              }}
              className="w-full"
            />
          </div>

          {/* Catalyst Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Catalyseur</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                disabled={isSimulating}
                onClick={() => {
                  setSelectedPresetId('custom');
                  setCatalyst('none');
                  resetSimulation();
                }}
                className={`py-1.5 px-3 rounded-lg border text-left transition-all ${
                  catalyst === 'none'
                    ? 'bg-slate-800 border-amber-500/70 text-amber-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                Sans catalyseur
              </button>
              <button
                type="button"
                disabled={isSimulating}
                onClick={() => {
                  setSelectedPresetId('custom');
                  setCatalyst('fe3');
                  resetSimulation();
                }}
                className={`py-1.5 px-3 rounded-lg border text-left transition-all ${
                  catalyst === 'fe3'
                    ? 'bg-amber-950/60 border-amber-500 text-amber-200 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                + Ions Fe³⁺ (3,2&times;)
              </button>
            </div>
          </div>

          {/* Helpful Hint on t1/2 -> t(90%) */}
          <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-800/40 text-[11px] text-purple-200 space-y-1">
            <div className="flex items-center gap-1 text-purple-300 font-semibold">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Astuce de calcul BIOF :</span>
            </div>
            <p className="leading-relaxed">
              Pour une cinétique d'ordre 1 : <code className="text-amber-300 font-mono">t(90%) &approx; 3,32 &times; t₁/₂</code>.
              Si vous connaissez la demi-vie, multipliez-la environ par 3,3 pour atteindre 90% d'avancement !
            </p>
          </div>
        </div>

        {/* Right: Chrono & Prediction Cockpit (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-5">
          {/* Prediction input section */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="pred-time" className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-emerald-400" />
                <span>Votre Prédiction pour atteindre 90% :</span>
              </label>
              <span className="text-[11px] text-slate-400">Unité : Secondes</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <input
                  id="pred-time"
                  type="number"
                  step="0.5"
                  min="1"
                  max="500"
                  value={predictedSeconds}
                  disabled={isSimulating}
                  onChange={(e) => setPredictedSeconds(e.target.value)}
                  placeholder="Ex: 42"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-base sm:text-lg font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400 transition-colors"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500">
                  secondes
                </span>
              </div>

              <button
                onClick={handleStartChallenge}
                disabled={isSimulating}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 hover:from-amber-400 hover:to-cyan-400 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{isSimulating ? 'Chrono en cours...' : 'Lancer le Défi'}</span>
              </button>

              <button
                onClick={resetSimulation}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Réinitialiser le chrono"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live Chrono & Beaker Visualizer */}
          <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Timer className="w-4 h-4 text-cyan-400" />
                <span>Chronomètre de Réaction :</span>
              </span>
              <div className="font-mono text-xl sm:text-2xl font-bold text-cyan-300 tabular-nums">
                {simTime.toFixed(1)} <span className="text-xs text-slate-500">s</span>
              </div>
            </div>

            {/* Gauge of Avancement: 0% to 100% */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Avancement atteint : <strong className="text-white font-mono">{Math.round(currentProgress * 100)}%</strong>
                </span>
                <span className="text-amber-400 font-mono font-bold text-xs">
                  Cible : 90% (x = 0,90 x_max)
                </span>
              </div>

              <div className="relative w-full bg-slate-800 rounded-full h-4 overflow-hidden border border-slate-700">
                {/* 90% target marker tick */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10"
                  style={{ left: '90%' }}
                  title="Cible 90%"
                />
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-amber-500 to-rose-500 transition-all duration-75"
                  style={{ width: `${Math.min(100, (currentProgress / 0.90) * 90)}%` }}
                />
              </div>
            </div>

            {/* Mini Visual Colorimetric Tube */}
            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div
                className="w-10 h-10 rounded-lg border border-slate-600 shadow-inner transition-colors duration-150 shrink-0"
                style={{ backgroundColor: getSolutionColor() }}
              />
              <div className="text-[11px] text-slate-300 leading-snug">
                <span className="font-semibold text-white block">Virage colorimétrique en direct :</span>
                {currentProgress < 0.2
                  ? 'Solution limpide incolore (début de formation de I₂).'
                  : currentProgress < 0.6
                  ? 'Coloration jaune ambrée caractéristique du diiode dissous.'
                  : 'Forte opalescence brun foncé : 90% de la transformation est atteinte !'}
              </div>
            </div>
          </div>

          {/* Results Verdict Banner */}
          {hasFinished && userScore && (
            <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/50 space-y-3 animate-fade-in shadow-xl shadow-amber-500/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold text-white">Résultat du Chronométrage</span>
                </div>
                <div className="text-base font-bold font-mono text-amber-300 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30">
                  +{userScore.points} Points
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Votre Prédiction</span>
                  <span className="text-cyan-300 font-bold">{predictedSeconds} s</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Temps Réel Mesuré</span>
                  <span className="text-emerald-300 font-bold">{userScore.actualTime} s</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-400 block">Écart Relatif</span>
                  <span className={`font-bold ${userScore.errorPct <= 10 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {userScore.errorPct}%
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 italic border-t border-slate-800/80 pt-2">
                &ldquo;{userScore.verdict}&rdquo;
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
