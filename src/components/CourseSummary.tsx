import React from 'react';
import { BookOpen, CheckCircle, AlertTriangle, Lightbulb, Compass } from 'lucide-react';
import { COURSE_MEMO } from '../constants/reactionsData';

export const CourseSummary: React.FC = () => {
  return (
    <div className="w-full h-full p-4 sm:p-6 bg-slate-950 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>Programme Officiel Ministère de l'Éducation Nationale (Maroc)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {COURSE_MEMO.title}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            Filières : Sciences Physiques (SP) · Sciences de la Vie et de la Terre (SVT) · Sciences Mathématiques (SM)
          </p>
        </div>

        {/* Core sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Définitions */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>1. Transformations Lentes vs Rapides</span>
            </h3>
            <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <p>
                <strong className="text-white">Transformation rapide :</strong> Son évolution s'effectue en une durée trop courte pour qu'on puisse la suivre à l'œil nu ou avec les instruments de mesure usuels (&Delta;t &lt; 0,1 s).
              </p>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400">
                <em>Exemples réels :</em> Précipitation de AgCl(s) ou PbI₂(s), réactions acido-basiques (virage d'indicateur), combustions vives (magnésium).
              </div>
              <p>
                <strong className="text-white">Transformation lente :</strong> Son évolution dure de quelques secondes à plusieurs minutes, heures ou jours, permettant un suivi temporel cinétique.
              </p>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400">
                <em>Exemples réels :</em> H₂O₂ + 2I⁻, dismutation de S₂O₃²⁻, estérification, corrosion du fer (rouille).
              </div>
            </div>
          </div>

          {/* Card 2: Facteurs Cinétiques */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-cyan-400" />
              <span>2. Les Facteurs Cinétiques Majeurs</span>
            </h3>
            <ul className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong>La Température :</strong> Plus T est élevée, plus l'agitation thermique et la fréquence des chocs efficaces sont grandes. <em>Trempe thermique :</em> Refroidissement brutal à 0°C pour figer la réaction.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong>La Concentration :</strong> Plus les réactifs sont concentrés, plus la probabilité de rencontre entre molécules par unité de volume est grande.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Le Catalyseur :</strong> Accélère la réaction en abaissant l'énergie d'activation sans modifier l'état d'équilibre ni xf.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong>L'État de Division :</strong> Pour les solides (ex: CaCO₃ + HCl), la poudre offre une surface de contact bien supérieure au bloc.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Formulas & Graph Exploitation Table */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
            <span>3. Grandeurs Fondamentales & Formules d'Examen</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
              <div className="font-bold text-slate-200">Vitesse Volumique de Réaction :</div>
              <div className="font-mono text-cyan-300 bg-slate-900 p-2 rounded border border-slate-800 text-center font-bold">
                v(t) = (1 / V) · (dx / dt)
              </div>
              <p className="text-[11px] text-slate-400">
                Où <strong>V</strong> est le volume total de la solution en litres (L), et <strong>dx/dt</strong> est la dérivée de l'avancement par rapport au temps (pente de la tangente à l'instant t).
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
              <div className="font-bold text-slate-200">Temps de Demi-Réaction (t₁/₂) :</div>
              <div className="font-mono text-amber-300 bg-slate-900 p-2 rounded border border-slate-800 text-center font-bold">
                x(t₁/₂) = xf / 2 = xmax / 2 (si réaction totale)
              </div>
              <p className="text-[11px] text-slate-400">
                Durée au bout de laquelle l'avancement atteint la moitié de sa valeur finale. Permet de comparer la rapidité de deux réactions.
              </p>
            </div>
          </div>
        </div>

        {/* Warning: Common Pitfalls in National Exam */}
        <div className="bg-rose-950/20 border border-rose-800/40 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Pièges et Confusions Fréquentes au Bac National</span>
          </h3>

          <div className="space-y-2 text-xs text-rose-200/90 leading-relaxed">
            <p>
              ❌ <strong>Erreur :</strong> Croire que t₁/₂ est égal à la moitié de la durée totale de la réaction.
              <br />
              ✅ <strong>Vrai :</strong> Non ! La réaction ralentit continuellement car les réactifs s'épuisent. t₁/₂ correspond uniquement à <code className="bg-slate-950 px-1 py-0.5 rounded text-amber-300">x = xf / 2</code>.
            </p>
            <p>
              ❌ <strong>Erreur :</strong> Penser qu'augmenter la température ou ajouter un catalyseur augmente l'avancement final xf.
              <br />
              ✅ <strong>Vrai :</strong> Les facteurs cinétiques modifient uniquement la <em>vitesse d'évolution</em> (la rapidité pour atteindre l'état final), JAMAIS l'avancement maximal xmax ou l'état d'équilibre.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
