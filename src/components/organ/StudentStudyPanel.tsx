"use client";

import React, { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Stethoscope,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ClinicalVignette,
  QuizQuestion,
} from '../../data/kidneyStudentQuiz';
import type { LabSimulatorState, ModuleId, ProcedureId } from '../kidney/types';
import type { OrganScale } from '../../types/organExplorer';

type StudentQuizModule = typeof import('../../data/kidneyStudentQuiz');

export interface StudentStudyPanelProps {
  quizMode: boolean;
  onToggleQuizMode: (next: boolean) => void;
  clickedMeshId: string | null;
  clickedMeshSeq: number;
  onClearClickedMesh: () => void;
  onApplyVignetteState: (cfg: {
    scale: OrganScale;
    disease: ModuleId;
    procedure: ProcedureId | null;
    labs: Partial<LabSimulatorState>;
  }) => void;
}

/**
 * Lazy-loaded medical & dental study mode overlay.
 * Dynamically imports `src/data/kidneyStudentQuiz.ts` ONLY when `mode === 'student'`,
 * keeping `listing`, `emr`, and `patient` bundles lean.
 */
export const StudentStudyPanel: React.FC<StudentStudyPanelProps> = ({
  quizMode,
  onToggleQuizMode,
  clickedMeshId,
  clickedMeshSeq,
  onClearClickedMesh,
  onApplyVignetteState,
}) => {
  const [quizMod, setQuizMod] = useState<StudentQuizModule | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<QuizQuestion | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [activeVignette, setActiveVignette] = useState<ClinicalVignette | null>(null);
  const [vignetteMeshMatched, setVignetteMeshMatched] = useState(false);
  const [vignetteChoice, setVignetteChoice] = useState<string | null>(null);
  const [vignetteFeedback, setVignetteFeedback] = useState<string | null>(null);

  // Dynamically import quiz/vignette data ONLY on mount inside student mode
  useEffect(() => {
    let active = true;
    import('../../data/kidneyStudentQuiz').then((mod) => {
      if (active) setQuizMod(mod);
    });
    return () => {
      active = false;
    };
  }, []);

  // React to any clicked 3D mesh (gross, macro, or micro)
  useEffect(() => {
    if (!quizMod || !clickedMeshId || clickedMeshSeq === 0) return;

    if (activeVignette && !vignetteMeshMatched) {
      const normalized = clickedMeshId.toLowerCase();
      const matched = activeVignette.targetMeshIds.some(
        (id) => id.toLowerCase() === normalized || normalized.includes(id.toLowerCase()),
      );
      if (matched) {
        setVignetteMeshMatched(true);
        setVignetteFeedback(`Correct site identified: ${clickedMeshId.replace(/_/g, ' ')}.`);
      } else {
        setVignetteFeedback(
          `You clicked "${clickedMeshId.replace(/_/g, ' ')}". Hint: ${activeVignette.targetHint}`,
        );
      }
      return;
    }

    if (quizMode) {
      const q = quizMod.buildQuizQuestionForMesh(clickedMeshId);
      if (q) {
        setActiveQuestion(q);
        setSelectedOptionId(null);
      }
    }
  }, [quizMod, clickedMeshId, clickedMeshSeq, quizMode, activeVignette, vignetteMeshMatched]);

  const handleSelectQuizAnswer = (optionMeshId: string) => {
    if (!activeQuestion || selectedOptionId) return;
    setSelectedOptionId(optionMeshId);
    const isCorrect = optionMeshId === activeQuestion.correctMeshId;
    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleStartVignette = (v: ClinicalVignette) => {
    setActiveQuestion(null);
    setSelectedOptionId(null);
    setActiveVignette(v);
    setVignetteMeshMatched(false);
    setVignetteChoice(null);
    setVignetteFeedback(null);
    onClearClickedMesh();
    onApplyVignetteState({
      scale: v.initialScale,
      disease: v.initialDisease,
      procedure: v.initialProcedure,
      labs: v.initialLabs,
    });
  };

  const handleCloseVignette = () => {
    setActiveVignette(null);
    setVignetteMeshMatched(false);
    setVignetteChoice(null);
    setVignetteFeedback(null);
  };

  const isQuizCorrect =
    activeQuestion !== null && selectedOptionId === activeQuestion.correctMeshId;

  return (
    <section
      aria-label="Medical and dental student study panel"
      data-testid="student-study-panel"
      className="mx-auto mt-3 max-w-7xl px-3 pb-8 sm:px-6 lg:px-8"
    >
      {/* Top Study Control Strip */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#4f46e5]/25 bg-white/95 p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4f46e5] text-white">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#0f2138] sm:text-sm">
              Medical &amp; Dental Study Mode
            </p>
            <p className="text-[11px] text-[#475b75]">
              Powered by the 90-node ontology registry across Gross, Macro, and Micro scales.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {score.total > 0 && (
            <span
              data-testid="student-quiz-score"
              className="rounded-md bg-[#eef2ff] px-2.5 py-1 font-mono text-xs font-semibold text-[#4338ca]"
            >
              Score: {score.correct}/{score.total}
            </span>
          )}

          <button
            type="button"
            data-testid="student-quiz-toggle"
            aria-pressed={quizMode}
            onClick={() => {
              const next = !quizMode;
              onToggleQuizMode(next);
              if (!next) {
                setActiveQuestion(null);
                setSelectedOptionId(null);
              }
            }}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              quizMode
                ? 'border-[#4f46e5] bg-[#4f46e5] text-white shadow-xs'
                : 'border-[#0f2138]/16 bg-[#f8fafc] text-[#0f2138] hover:border-[#4f46e5]/60 hover:bg-[#eef2ff]'
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quiz Mode (Hide Labels)</span>
          </button>
        </div>
      </div>

      {/* Active Multiple-Choice Anatomy Identification Quiz Card */}
      {quizMode && (
        <div
          data-testid="student-quiz-card"
          className="mt-3 rounded-xl border border-[#4f46e5]/30 bg-white/98 p-4 shadow-sm"
        >
          {!activeQuestion ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#4f46e5]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#0f2138] sm:text-sm">
                    Quiz Mode Active — Labels Hidden
                  </p>
                  <p className="mt-0.5 text-xs text-[#475b75]">
                    Click any 3D mesh on the kidney, macro vessels/nerves, or nephron to test
                    yourself with 4 multiple-choice options.
                  </p>
                </div>
              </div>
              {quizMod && (
                <button
                  type="button"
                  data-testid="student-sample-question-btn"
                  onClick={() => {
                    const q = quizMod.buildQuizQuestionForMesh('pelvis');
                    if (q) {
                      setActiveQuestion(q);
                      setSelectedOptionId(null);
                    }
                  }}
                  className="shrink-0 rounded-lg border border-[#4f46e5]/35 bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-[#4338ca] transition-colors hover:bg-[#e0e7ff]"
                >
                  Quick Practice
                </button>
              )}
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4f46e5]">
                    Identify This {activeQuestion.targetNode.scale.toUpperCase()} Structure
                  </p>
                  <p className="mt-0.5 text-xs text-[#475b75]">
                    Select the matching anatomical name from the 4 choices below:
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close quiz question"
                  onClick={() => {
                    setActiveQuestion(null);
                    setSelectedOptionId(null);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#475b75] hover:bg-[#f1f5f9] hover:text-[#0f2138]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeQuestion.options.map((opt) => {
                  const isChosen = selectedOptionId === opt.meshId;
                  const isRight = opt.meshId === activeQuestion.correctMeshId;
                  const reveal = selectedOptionId !== null;
                  return (
                    <button
                      key={opt.meshId}
                      type="button"
                      data-quiz-option={opt.meshId}
                      disabled={reveal}
                      onClick={() => handleSelectQuizAnswer(opt.meshId)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                        reveal
                          ? isRight
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                            : isChosen
                              ? 'border-rose-400 bg-rose-50 text-rose-900'
                              : 'border-[#0f2138]/10 bg-[#f8fafc] text-[#64748b]'
                          : 'border-[#0f2138]/14 bg-white text-[#0f2138] hover:border-[#4f46e5]/60 hover:bg-[#eef2ff]/60'
                      }`}
                    >
                      <span>{opt.displayName}</span>
                      {reveal && isRight && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {reveal && isChosen && !isRight && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOptionId && (
                <div
                  data-testid="student-quiz-explanation"
                  className={`mt-3 rounded-lg border p-3.5 text-xs ${
                    isQuizCorrect
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-amber-200 bg-amber-50/70'
                  }`}
                >
                  <p className="font-semibold text-[#0f2138]">
                    {isQuizCorrect ? 'Correct! ' : 'Not quite — '}
                    Answer: {activeQuestion.targetNode.displayName}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#243952]">
                    <strong className="font-semibold">Function:</strong>{' '}
                    {activeQuestion.targetNode.plainLanguageSummary}
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <p className="text-[#334862]">
                      <strong className="font-semibold text-[#0f2138]">Blood Supply:</strong>{' '}
                      {activeQuestion.bloodSupply}
                    </p>
                    <p className="text-[#334862]">
                      <strong className="font-semibold text-[#0f2138]">Nerve Supply:</strong>{' '}
                      {activeQuestion.nerveSupply}
                    </p>
                  </div>
                  <p className="mt-2 text-[#334862]">
                    <strong className="font-semibold text-[#0f2138]">High-Yield Pearl:</strong>{' '}
                    {activeQuestion.highYieldPearl}
                  </p>
                  <p className="mt-2 text-[11px] text-[#475b75]">
                    <strong>Diseases:</strong>{' '}
                    {activeQuestion.targetNode.relatedDiseases.join(', ') || '—'} ·{' '}
                    <strong>Labs:</strong>{' '}
                    {activeQuestion.targetNode.relatedLabs.join(', ') || '—'} ·{' '}
                    <strong>Procedures:</strong>{' '}
                    {activeQuestion.targetNode.relatedProcedures.join(', ') || '—'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3 Built-In Mini Clinical Vignettes */}
      <div className="mt-4">
        <div className="mb-2 flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-[#4f46e5]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#0f2138]">
            Clinical Vignettes (3 Interactive Cases)
          </h2>
        </div>

        {!quizMod ? (
          <p className="text-xs text-[#475b75]">Loading study cases…</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {quizMod.CLINICAL_VIGNETTES.map((v) => {
              const selected = activeVignette?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  data-vignette-card={v.id}
                  onClick={() => handleStartVignette(v)}
                  className={`flex flex-col rounded-xl border p-3.5 text-left transition-colors ${
                    selected
                      ? 'border-[#4f46e5] bg-[#eef2ff]/80 shadow-xs'
                      : 'border-[#0f2138]/12 bg-white/95 hover:border-[#4f46e5]/50 hover:bg-white'
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[#4f46e5]">
                    {v.subtitle}
                  </span>
                  <span className="mt-1 text-xs font-semibold text-[#0f2138] sm:text-sm">
                    {v.title}
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#475b75]">
                    {v.caseText}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Expanded Active Vignette Workspace */}
        {activeVignette && (
          <div
            data-testid="active-vignette-workspace"
            className="mt-3 rounded-xl border border-[#4f46e5]/30 bg-white/98 p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4f46e5]">
                  {activeVignette.subtitle}
                </p>
                <h3 className="text-base font-semibold text-[#0f2138]">{activeVignette.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Close clinical vignette"
                onClick={handleCloseVignette}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#475b75] hover:bg-[#f1f5f9] hover:text-[#0f2138]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#243952] sm:text-sm">
              {activeVignette.caseText}
            </p>

            {/* Step 1: Click Affected 3D Mesh */}
            <div className="mt-3 rounded-lg border border-[#0f2138]/10 bg-[#f8fafc] p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#0f2138]">
                  Step 1 — Locate on 3D Model
                </span>
                {vignetteMeshMatched && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Site Verified
                  </span>
                )}
              </div>
              <p className="mt-1 text-[#475b75]">
                {vignetteFeedback ?? activeVignette.targetHint}
              </p>
            </div>

            {/* Step 2: Multiple-Choice KDIGO Stage or Likely Procedure */}
            <div className="mt-3">
              <p className="text-xs font-semibold text-[#0f2138]">
                Step 2 — {activeVignette.questionPrompt}
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeVignette.options.map((opt) => {
                  const chosen = vignetteChoice === opt.id;
                  const right = opt.id === activeVignette.correctOptionId;
                  const answered = vignetteChoice !== null;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-vignette-option={opt.id}
                      disabled={answered}
                      onClick={() => setVignetteChoice(opt.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        answered
                          ? right
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                            : chosen
                              ? 'border-rose-400 bg-rose-50 text-rose-900'
                              : 'border-[#0f2138]/10 bg-[#f8fafc] text-[#64748b]'
                          : 'border-[#0f2138]/14 bg-white text-[#0f2138] hover:border-[#4f46e5]/60 hover:bg-[#eef2ff]/60'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {answered && right && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {answered && chosen && !right && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {vignetteChoice && (
              <div
                data-testid="vignette-explanation"
                className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs"
              >
                <div className="flex items-center gap-1.5 font-semibold text-[#0f2138]">
                  <BookOpenCheck className="h-4 w-4 text-emerald-600" />
                  <span>
                    {vignetteChoice === activeVignette.correctOptionId
                      ? 'Correct Clinical Reasoning'
                      : 'Review Explanation'}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed text-[#243952]">{activeVignette.explanation}</p>
                <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[11px] text-[#334862]">
                  {activeVignette.takeawayPearls.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default StudentStudyPanel;
