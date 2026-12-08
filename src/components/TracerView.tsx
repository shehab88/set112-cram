import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  SkipBack,
  SkipForward,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Zap,
  Terminal,
} from 'lucide-react';
import { TRACE_PROBLEMS } from '../data/traces';
import { MODULES } from '../data/modules';
import { MasteryStatus, ModuleId, ProgressState } from '../types';
import { CppCode } from './CppCode';

interface TracerViewProps {
  initialModuleFilter: ModuleId | 'all';
  initialWeakOnly?: boolean;
  progress: ProgressState;
  onRecordTrace: (id: string, status: MasteryStatus, isCorrect?: boolean) => void;
}

function normalizeOut(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

export const TracerView: React.FC<TracerViewProps> = ({
  initialModuleFilter,
  initialWeakOnly = false,
  progress,
  onRecordTrace,
}) => {
  const [modFilter, setModFilter] = useState<ModuleId | 'all'>(initialModuleFilter);
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'weak'>(
    initialWeakOnly ? 'weak' : 'all'
  );
  const [answerMode, setAnswerMode] = useState<'choice' | 'type'>('choice');
  const [index, setIndex] = useState(0);
  const [typedInput, setTypedInput] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [stepIdx, setStepIdx] = useState<number>(-1);
  const [autoPlaying, setAutoPlaying] = useState(false);

  useEffect(() => {
    setModFilter(initialModuleFilter);
    setIndex(0);
  }, [initialModuleFilter]);

  useEffect(() => {
    if (initialWeakOnly) {
      setPriorityFilter('weak');
      setIndex(0);
    }
  }, [initialWeakOnly]);

  const filtered = useMemo(() => {
    return TRACE_PROBLEMS.filter((t) => {
      if (modFilter !== 'all' && t.moduleId !== modFilter) return false;
      if (priorityFilter === 'high' && !t.highPriority) return false;
      if (priorityFilter === 'weak') {
        const st = progress.traces[t.id];
        if (st === 'mastered') return false;
      }
      return true;
    });
  }, [modFilter, priorityFilter, progress.traces]);

  const safeIdx = Math.min(index, Math.max(0, filtered.length - 1));
  const problem = filtered[safeIdx];

  useEffect(() => {
    setTypedInput('');
    setSelectedChoice(null);
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
    setStepIdx(-1);
    setAutoPlaying(false);
  }, [problem?.id]);

  useEffect(() => {
    if (!autoPlaying || !problem) return;
    if (stepIdx >= problem.steps.length - 1) {
      setAutoPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((s) => Math.min(problem.steps.length - 1, s + 1));
    }, 1150);
    return () => clearTimeout(timer);
  }, [autoPlaying, stepIdx, problem]);

  const checkAnswer = (guess: string) => {
    if (!problem || submitted) return;
    const accepted = problem.acceptedOutputs ?? [problem.expectedOutput];
    const ok = accepted.some((a) => normalizeOut(a) === normalizeOut(guess));
    setIsCorrect(ok);
    setSubmitted(true);
    setStepIdx(0);
    onRecordTrace(problem.id, ok ? 'mastered' : 'weak', ok);
  };

  if (!problem) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 40 }}>
        <CheckCircle2 size={36} color="var(--emerald)" style={{ marginBottom: 10 }} />
        <h2 style={{ fontSize: 18, marginBottom: 6 }}>All filtered Output Trace problems mastered!</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginBottom: 16 }}>
          Switch filters back to All Problems to review or test yourself in Type-Answer mode.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => {
            setModFilter('all');
            setPriorityFilter('all');
            setIndex(0);
          }}
        >
          Show All {TRACE_PROBLEMS.length} Trace Problems
        </button>
      </div>
    );
  }

  const currentStep = stepIdx >= 0 ? problem.steps[stepIdx] : null;
  const status = progress.traces[problem.id] ?? 'unseen';

  const orderedChoices = useMemo(() => {
    const arr = [...problem.choices];
    const seed = problem.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (seed + i * 7) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [problem.id, problem.choices]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card card-sm" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="chip-row">
          <button className={`chip${modFilter === 'all' ? ' active' : ''}`} onClick={() => { setModFilter('all'); setIndex(0); }}>
            All Modules
          </button>
          {MODULES.filter((m) => TRACE_PROBLEMS.some((t) => t.moduleId === m.id)).map((m) => (
            <button key={m.id} className={`chip${modFilter === m.id ? ' active' : ''}`} onClick={() => { setModFilter(m.id); setIndex(0); }}>
              M{m.number} {m.shortTitle}
            </button>
          ))}
        </div>

        <div className="chip-row">
          <button className={`chip${priorityFilter === 'all' ? ' active' : ''}`} onClick={() => { setPriorityFilter('all'); setIndex(0); }}>
            All ({TRACE_PROBLEMS.filter((t) => modFilter === 'all' || t.moduleId === modFilter).length})
          </button>
          <button className={`chip${priorityFilter === 'high' ? ' active' : ''}`} onClick={() => { setPriorityFilter('high'); setIndex(0); }}>
            🔥 High-Priority
          </button>
          <button className={`chip${priorityFilter === 'weak' ? ' active' : ''}`} onClick={() => { setPriorityFilter('weak'); setIndex(0); }}>
            Unmastered Only
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-indigo">Trace {safeIdx + 1} / {filtered.length}</span>
          <span className={`badge ${problem.difficulty === 'Killer Trap' ? 'badge-critical' : 'badge-high'}`}>{problem.difficulty}</span>
          <span className="badge badge-muted">{problem.source}</span>
          {status === 'mastered' && <span className="badge badge-mastered">Mastered ✓</span>}
          {status === 'weak' && <span className="badge badge-critical">Needs Review</span>}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="chip-row">
            <button className={`chip${answerMode === 'choice' ? ' active' : ''}`} onClick={() => setAnswerMode('choice')}>Quick Choices</button>
            <button className={`chip${answerMode === 'type' ? ' active' : ''}`} onClick={() => setAnswerMode('type')}>Type Exact Output</button>
          </div>
          <button className="btn btn-sm" disabled={safeIdx === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
            <ChevronLeft size={15} /> Prev
          </button>
          <button className="btn btn-sm btn-primary" disabled={safeIdx >= filtered.length - 1} onClick={() => setIndex((i) => Math.min(filtered.length - 1, i + 1))}>
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>{problem.title}</h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              What is the exact output printed to the console?
            </p>
          </div>

          <CppCode code={problem.code} activeLine={currentStep?.line} />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 8,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
              {stepIdx < 0
                ? 'Submit answer (or click Step) to trace line-by-line'
                : `Execution Step ${stepIdx + 1} / ${problem.steps.length}`}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-sm" onClick={() => { setAutoPlaying(false); setStepIdx(0); }} title="Reset trace">
                <RotateCcw size={13} />
              </button>
              <button className="btn btn-sm" disabled={stepIdx <= 0} onClick={() => { setAutoPlaying(false); setStepIdx((s) => Math.max(0, s - 1)); }}>
                <SkipBack size={13} />
              </button>
              <button
                className="btn btn-sm btn-primary"
                onClick={() => {
                  if (stepIdx < 0) setStepIdx(0);
                  else if (stepIdx >= problem.steps.length - 1) {
                    setStepIdx(0);
                    setAutoPlaying(true);
                  } else {
                    setAutoPlaying((a) => !a);
                  }
                }}
              >
                <Play size={13} /> {autoPlaying ? 'Pause' : 'Play Trace'}
              </button>
              <button className="btn btn-sm" disabled={stepIdx >= problem.steps.length - 1} onClick={() => { setAutoPlaying(false); setStepIdx((s) => Math.min(problem.steps.length - 1, s + 1)); }}>
                <SkipForward size={13} />
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Terminal size={15} color="var(--primary)" /> Predict the Output
              </strong>
              <button className="btn btn-sm" onClick={() => setShowHint((h) => !h)}>
                <Lightbulb size={13} color="var(--amber)" /> {showHint ? 'Hide Hint' : 'Hint'}
              </button>
            </div>

            {showHint && (
              <div className="callout callout-amber">
                <strong>Hint ({problem.trapTag}):</strong> {problem.hint}
              </div>
            )}

            {answerMode === 'choice' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {orderedChoices.map((ch, idx) => {
                  const isExpected = normalizeOut(ch) === normalizeOut(problem.expectedOutput);
                  const isPicked = selectedChoice === ch;
                  let cls = 'option-btn';
                  if (submitted) {
                    if (isExpected) cls += ' correct';
                    else if (isPicked) cls += ' wrong';
                  }
                  return (
                    <button
                      key={ch}
                      className={cls}
                      disabled={submitted}
                      onClick={() => {
                        setSelectedChoice(ch);
                        checkAnswer(ch);
                      }}
                    >
                      <span className="option-key">{idx + 1}</span>
                      <code style={{ fontFamily: 'var(--font-mono)', fontSize: 13.5 }}>{ch}</code>
                    </button>
                  );
                })}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (typedInput.trim()) checkAnswer(typedInput);
                }}
                style={{ display: 'flex', gap: 8 }}
              >
                <input
                  className="text-input"
                  placeholder="Type exact output (e.g. 17 26)..."
                  value={typedInput}
                  disabled={submitted}
                  onChange={(e) => setTypedInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={submitted || !typedInput.trim()}>
                  Check
                </button>
              </form>
            )}

            {submitted && (
              <div className={`callout ${isCorrect ? 'callout-emerald' : 'callout-rose'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  {isCorrect ? <CheckCircle2 size={16} color="var(--emerald)" /> : <XCircle size={16} color="var(--rose)" />}
                  <strong>
                    {isCorrect ? 'Spot on!' : `Not quite — exact output is: ${problem.expectedOutput}`}
                  </strong>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text)' }}>{problem.explanation}</p>
                {problem.professorNote && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: '7px 10px',
                      borderRadius: 6,
                      background: 'rgba(245, 158, 11, 0.16)',
                      border: '1px solid rgba(245, 158, 11, 0.35)',
                      fontSize: 12,
                    }}
                  >
                    <AlertTriangle size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} color="var(--amber)" />
                    {problem.professorNote}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-sm btn-emerald"
                    onClick={() => {
                      onRecordTrace(problem.id, 'mastered');
                      if (safeIdx < filtered.length - 1) setIndex((i) => i + 1);
                    }}
                  >
                    Got It Cold → Next
                  </button>
                  <button
                    className="btn btn-sm btn-amber"
                    onClick={() => {
                      onRecordTrace(problem.id, 'weak');
                      if (safeIdx < filtered.length - 1) setIndex((i) => i + 1);
                    }}
                  >
                    Tricky — Keep in Weak Queue
                  </button>
                </div>
              </div>
            )}
          </div>

          {currentStep && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, borderColor: 'rgba(56,189,248,0.35)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <strong style={{ fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Zap size={14} color="var(--amber)" /> Live Execution Inspector (Line {currentStep.line})
                </strong>
                <span className="badge badge-indigo">Step {stepIdx + 1} / {problem.steps.length}</span>
              </div>

              {currentStep.condition && (
                <div
                  className={`callout ${
                    currentStep.condition.result === 'short-circuit'
                      ? 'callout-rose'
                      : currentStep.condition.result === 'true'
                      ? 'callout-emerald'
                      : currentStep.condition.result === 'false'
                      ? 'callout-amber'
                      : ''
                  }`}
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}
                >
                  {currentStep.condition.result === 'short-circuit' && '⚡ SHORT-CIRCUIT: '}
                  {currentStep.condition.expr}
                </div>
              )}

              {Object.keys(currentStep.vars).length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
                    Memory / Variables
                  </div>
                  <div className="var-grid">
                    {Object.entries(currentStep.vars).map(([k, v]) => (
                      <div key={k} className={`var-box${currentStep.changed?.includes(k) ? ' changed' : ''}`}>
                        <div className="var-name">{k}</div>
                        <div className="var-val">{String(v)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep.arrayState && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
                    Array {currentStep.arrayState.name}[ ]
                  </div>
                  <div className="array-strip">
                    {currentStep.arrayState.values.map((val, idx) => (
                      <div
                        key={idx}
                        className={`array-cell${
                          currentStep.arrayState?.highlightIdx === idx
                            ? ' highlight'
                            : currentStep.arrayState?.readIdx === idx
                            ? ' read-hl'
                            : ''
                        }`}
                      >
                        <div className="array-idx">[{idx}]</div>
                        <div className="array-val">{val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>
                  Console Output Buffer
                </div>
                <div className="console-box">
                  {currentStep.output ? currentStep.output : '(nothing printed yet)'}
                </div>
              </div>

              <div style={{ fontSize: 13, color: 'var(--text)' }}>
                <strong>Trace Note:</strong> {currentStep.note}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
