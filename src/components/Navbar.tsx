import React from 'react';
import { Beaker, Atom, Sparkles, LineChart, BookOpen, RotateCcw } from 'lucide-react';

interface NavbarProps {
  activeTab: 'macro' | 'micro' | 'real_world' | 'curves' | 'quiz' | 'course';
  setActiveTab: (tab: 'macro' | 'micro' | 'real_world' | 'curves' | 'quiz' | 'course') => void;
  onResetExperiment: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onResetExperiment,
}) => {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-cyan-500 flex items-center justify-center text-slate-950 font-bold text-base shadow-sm shadow-amber-500/20">
          ⚛
        </div>
        <span className="text-base sm:text-lg font-bold tracking-tight text-white">
          CinéLab <span className="text-amber-400 font-semibold text-xs sm:text-sm">2BAC BIOF</span>
        </span>
      </div>

      {/* Zone 2: Clean text navigation links / tabs */}
      <nav className="hidden lg:flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs font-medium">
        <button
          onClick={() => setActiveTab('macro')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'macro'
              ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Beaker className="w-3.5 h-3.5 text-amber-400" />
          <span>Bécher 3D & Facteurs</span>
        </button>

        <button
          onClick={() => setActiveTab('micro')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'micro'
              ? 'bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Atom className="w-3.5 h-3.5 text-cyan-400" />
          <span>Chocs Microscopiques 3D</span>
        </button>

        <button
          onClick={() => setActiveTab('real_world')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'real_world'
              ? 'bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-rose-400" />
          <span>Exemples Réels (Lente / Rapide)</span>
        </button>

        <button
          onClick={() => setActiveTab('curves')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'curves'
              ? 'bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <LineChart className="w-3.5 h-3.5 text-emerald-400" />
          <span>Graphes & État Final (T vs C)</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'quiz'
              ? 'bg-purple-500/20 text-purple-300 font-semibold border border-purple-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <span>QCM Type Bac</span>
        </button>

        <button
          onClick={() => setActiveTab('course')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'course'
              ? 'bg-blue-500/20 text-blue-300 font-semibold border border-blue-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-blue-400" />
          <span>Fiche Cours</span>
        </button>
      </nav>

      {/* Zone 3: Primary action button */}
      <div className="flex items-center gap-2">
        <button
          onClick={onResetExperiment}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 bg-slate-800/90 border border-slate-700 rounded-lg hover:bg-slate-700 hover:text-white transition-all whitespace-nowrap"
          title="Réinitialiser l'expérience en cours"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Réinitialiser</span>
        </button>
      </div>
    </header>
  );
};
