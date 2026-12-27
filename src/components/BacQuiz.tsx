import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { BAC_QUIZ_QUESTIONS } from '../constants/reactionsData';
import { ReactionChronoChallenge } from './ReactionChronoChallenge';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Award, BookOpen, Timer, HelpCircle } from 'lucide-react';

export const BacQuiz: React.FC = () => {
  // Sub-tabs in Quiz section: QCM Annales vs Chrono Challenge
  const [subTab, setSubTab] = useState<'chrono_challenge' | 'qcm_questions'>('chrono_challenge');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const question = BAC_QUIZ_QUESTIONS[currentIdx];

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === question.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < BAC_QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
      if (score + (selectedOption === question.correctIndex ? 0 : 0) >= 5) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowResults(false);
  };

  return (
    <div className="w-full h-full p-4 sm:p-6 bg-slate-950 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Navigation Switch between Chrono Challenge & Classic QCM */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setSubTab('chrono_challenge')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subTab === 'chrono_challenge'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Timer className="w-3.5 h-3.5 text-amber-300" />
              <span>Défi Chrono (Prédire 90%)</span>
            </button>

            <button
              onClick={() => setSubTab('qcm_questions')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subTab === 'qcm_questions'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-purple-300" />
              <span>Questions QCM Type Bac ({BAC_QUIZ_QUESTIONS.length})</span>
            </button>
          </div>

          <div className="text-xs text-slate-400 hidden sm:block">
            {subTab === 'chrono_challenge' ? (
              <span className="text-amber-300 font-medium">🎯 Estimez la durée d'avancement selon les paramètres</span>
            ) : (
              <span className="text-slate-400">Évaluation officielle de cinétique chimique</span>
            )}
          </div>
        </div>

        {/* View 1: Reaction Chrono Challenge */}
        {subTab === 'chrono_challenge' && <ReactionChronoChallenge />}

        {/* View 2: QCM Annales Questions */}
        {subTab === 'qcm_questions' && (
          <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
            {!showResults ? (
              <>
                {/* Header with question counter and category */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Entraînement Examen National · 2ème BAC BIOF
                    </span>
                  </div>
                  <div className="text-xs font-mono text-amber-400 font-bold bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    Question {currentIdx + 1} / {BAC_QUIZ_QUESTIONS.length}
                  </div>
                </div>

                {/* Context / Bac Reference */}
                <div className="text-xs text-slate-400 font-medium">
                  Source : <span className="text-slate-300 font-semibold">{question.bacYearReference}</span>
                </div>

                {/* Question Text */}
                <div className="space-y-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-snug">
                    {question.question}
                  </h3>
                  {question.equation && (
                    <div className="font-mono text-xs sm:text-sm text-cyan-300 bg-slate-950/80 p-2 rounded-lg border border-slate-800">
                      {question.equation}
                    </div>
                  )}
                </div>

                {/* Options List */}
                <div className="space-y-3 pt-2">
                  {question.options.map((option, idx) => {
                    const isCorrect = idx === question.correctIndex;
                    const isSelected = idx === selectedOption;

                    let btnStyle = 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700';

                    if (isAnswered) {
                      if (isCorrect) {
                        btnStyle = 'bg-emerald-950/50 border-emerald-500 text-emerald-200 font-semibold';
                      } else if (isSelected) {
                        btnStyle = 'bg-rose-950/50 border-rose-500 text-rose-200';
                      } else {
                        btnStyle = 'bg-slate-950/30 border-slate-800/60 text-slate-500 opacity-60';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        disabled={isAnswered}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-3 ${btnStyle}`}
                      >
                        <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="flex-1 leading-relaxed">{option}</span>
                        {isAnswered && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        {isAnswered && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation card after answer */}
                {isAnswered && (
                  <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2 animate-fade-in">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                      <BookOpen className="w-4 h-4" />
                      <span>Justification & Rappel du Cours BIOF</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {question.explanation}
                    </p>
                  </div>
                )}

                {/* Action Bar */}
                <div className="flex justify-end pt-2">
                  {isAnswered && (
                    <button
                      onClick={handleNext}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 hover:from-amber-400 hover:to-cyan-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/10 transition-all"
                    >
                      <span>
                        {currentIdx < BAC_QUIZ_QUESTIONS.length - 1 ? 'Question Suivante' : 'Voir les Résultats'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              /* Final Results View */
              <div className="text-center py-6 space-y-6">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    Bilan de l'Évaluation 2ème BAC
                  </h3>
                  <p className="text-slate-400 text-sm">
                    Vous avez obtenu{' '}
                    <strong className="text-amber-400 font-mono text-lg font-bold">
                      {score} / {BAC_QUIZ_QUESTIONS.length}
                    </strong>{' '}
                    bonnes réponses.
                  </p>
                </div>

                <div className="max-w-md mx-auto p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {score >= 7 ? (
                    <p className="text-emerald-400 font-semibold">
                      Excellent ! Vous maîtrisez parfaitement les concepts de cinétique chimique, les définitions officielles et l'exploitation des courbes pour l'examen national.
                    </p>
                  ) : score >= 5 ? (
                    <p className="text-amber-300">
                      Bon niveau ! Revoyez bien la définition rigoureuse de t₁/₂ et l'interprétation microscopique des chocs efficaces pour maximiser votre note au Bac.
                    </p>
                  ) : (
                    <p className="text-rose-300">
                      Entraînement recommandé : consultez la fiche de cours et observez attentivement les animations 3D du laboratoire avant de retenter le test.
                    </p>
                  )}
                </div>

                <button
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm transition-all border border-slate-700"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Recommencer le QCM</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
