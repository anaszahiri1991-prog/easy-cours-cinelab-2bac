import React from 'react';
import { MainComparisonStudio } from './components/MainComparisonStudio';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-amber-500/30 selection:text-amber-200">
      {/* En-tête épuré 100% en Français (BIOF) */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-cyan-500 flex items-center justify-center text-slate-950 font-bold text-base shadow-sm shadow-amber-500/20">
            ⚛
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-white">
                CinéLab
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                2ème BAC BIOF
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Facteurs Cinétiques · Température & Concentration · Collisions Moléculaires & État Final (xf)
            </p>
          </div>
        </div>

        {/* Équation bilan officielle */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900/80 px-3.5 py-1.5 rounded-xl border border-slate-800 shadow-sm">
            <span className="text-amber-400 font-bold">H₂O₂(aq) + 2I⁻(aq) + 2H⁺(aq) ⟶ I₂(aq) + 2H₂O(l)</span>
          </div>
        </div>
      </header>

      {/* Vue principale de l'expérience */}
      <main className="flex-1 flex flex-col min-h-0">
        <MainComparisonStudio />
      </main>
    </div>
  );
}
