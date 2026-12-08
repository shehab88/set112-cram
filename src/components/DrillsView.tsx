import React, { useState, useEffect, useMemo } from 'react';
import { Zap, CheckCircle2, XCircle, ArrowRight, RotateCcw, Filter } from 'lucide-react';
import { DRILL_QUESTIONS } from '../data/drills';
import { MODULES } from '../data/modules';
import { DrillCategory, MasteryStatus, ModuleId, ProgressState } from '../types';
import { CppCode } from './CppCode';

interface DrillsViewProps {
  initialModuleFilter: ModuleId | 'all';
  initialWeakOnly?: boolean;
  progress: ProgressState;
  onRecordDrill: (id: string, status: MasteryStatus, isCorrect: boolean) => void;
}

const CAT_LABELS: Record<DrillCategory | 'all', string> = {
  all: 'All Types',
  validity: 'Valid / Illegal',
  expression: 'Expressions',
  rewrite: 'Rewrites',
  debug: 'Spot the Bug',
  concept: 'Core Rules',
};

export const DrillsView: React.FC<DrillsViewProps> = ({
  initialModuleFilter,
  initialWeakOnly = false,
  progress,
  onRecordDrill,
}) => {
  const [modFilter, setModFilter] = useState<ModuleId | 'all'>(initialModuleFilter);
  const [catFilter, setCatFilter] = useState<DrillCategory | 'all'>('all');
  const [weakOnly, setWeakOnly] = useState<boolean>(initialWeakOnly);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOrigIdx, setPickedOrigIdx] = useState<number | null>(null);
  const [sessionRight, setSessionRight] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);

  useEffect(() => {
    setModFilter(initialModuleFilter);
    setQIdx(0);
    setPickedOrigIdx(null);
  }, [initialModuleFilter]);

  useEffect(() => {
    setWeakOnly(initialWeakOnly);
    setQIdx(0);
    setPickedOrigIdx(null);
  }, [initialWeakOnly]);

  const queue = useMemo(() => {
    return DRILL_QUESTIONS.filter((q) => {
      if (modFilter !== 'all' && q.moduleId !== modFilter) return false;
      if (catFilter !== 'all' && q.category !== catFilter) return false;
      if (weakOnly && progress.drills[q.id] === 'mastered') return false;
      return true;
    });
  }, [modFilter, catFilter, weakOnly, progress.drills]);

  const safeIdx = Math.min(qIdx, Math.max(0, queue.length - 1));
  const current = queue[safeIdx];

  const shuffledOptions = useMemo(() => {
    if (!current) return [];
    const pairs = current.options.map((text, origIdx) => ({ text, origIdx }));
    const seed = current.id.split('').reduce((acc, c) => acc + c.charCodeAt(0) * 13, 0);
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = (seed + i * 5) % (i + 1);
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    return pairs;
  }, [current?.id]);

  const handleAnswer = (origIdx: number) => {
    if (!current || pickedOrigIdx !== null) return;
    const ok = origIdx === current.correctIndex;
    setPickedOrigIdx(origIdx);
    setSessionTotal((t) => t + 1);
    if (ok) setSessionRight((r) => r + 1);
    onRecordDrill(current.id, ok ? 'mastered' : 'weak', ok);
  };

  const handleNext = () => {
    setPickedOrigIdx(null);
    if (weakOnly) {
      setQIdx((i) => (i >= queue.length - 1 ? 0 : i));
    } else {
      setQIdx((i) => (i + 1) % Math.max(1, queue.length));
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (!current) return;
      if (pickedOrigIdx === null) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= shuffledOptions.length) {
          e.preventDefault();
          handleAnswer(shuffledOptions[num - 1].origIdx);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, pickedOrigIdx, shuffledOptions, queue.length, weakOnly]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card card-sm" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="chip-row">
          <Filter size={14} color="var(--text-muted)" />
          <button className={`chip${modFilter === 'all' ? ' active' : ''}`} onClick={() => { setModFilter('all'); setQIdx(0); setPickedOrigIdx(null); }}>
            All Modules
          </button>
          {MODULES.map((m) => (
            <button key={m.id} className={`chip${modFilter === m.id ? ' active' : ''}`} onClick={() => { setModFilter(m.id); setQIdx(0); setPickedOrigIdx(null); }}>
              M{m.number} {m.shortTitle}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div className="chip-row">
            {(Object.keys(CAT_LABELS) as (DrillCategory | 'all')[]).map((c) => (
              <button key={c} className={`chip${catFilter === c ? ' active' : ''}`} onClick={() => { setCatFilter(c); setQIdx(0); setPickedOrigIdx(null); }}>
                {CAT_LABELS[c]}
              </button>
            ))}
          </div>

          <button className={`chip${weakOnly ? ' active' : ''}`} onClick={() => { setWeakOnly((w) => !w); setQIdx(0); setPickedOrigIdx(null); }}>
            🎯 Unmastered / Weak Only
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
        <span style={{ color: 'var(--text-muted)' }}>
          Showing <strong style={{ color: 'var(--text)' }}>{queue.length}</strong> drill questions
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--emerald)' }}>
          Session: {sessionRight}/{sessionTotal}
        </span>
      </div>

      {!current ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <CheckCircle2 size={38} color="var(--emerald)" style={{ marginBottom: 10 }} />
          <h2 style={{ fontSize: 19, marginBottom: 6 }}>Zero unmastered drills left in this filter!</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginBottom: 16 }}>
            You’ve cleared every question here. Turn off “Unmastered Only” to do a rapid victory lap or jump into Mock Final Exam.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => {
              setWeakOnly(false);
              setCatFilter('all');
              setModFilter('all');
              setQIdx(0);
            }}
          >
            <RotateCcw size={14} /> Reset Filters ({DRILL_QUESTIONS.length} Drills)
          </button>
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-indigo"><Zap size={11} /> Drill {safeIdx + 1} / {queue.length}</span>
              <span className="badge badge-muted">{current.ruleBadge}</span>
              <span className="badge badge-muted">{current.source}</span>
              {current.highPriority && <span className="badge badge-critical">High Yield</span>}
            </div>
            {progress.drills[current.id] === 'mastered' && <span className="badge badge-mastered">Mastered ✓</span>}
            {progress.drills[current.id] === 'weak' && <span className="badge badge-critical">Previously Missed</span>}
          </div>

          <h2 style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45 }}>{current.prompt}</h2>
          {current.code && <CppCode code={current.code} showLineNumbers={false} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {shuffledOptions.map((opt, displayIdx) => {
              const isCorrectOpt = opt.origIdx === current.correctIndex;
              const isPicked = pickedOrigIdx === opt.origIdx;
              let cls = 'option-btn';
              if (pickedOrigIdx !== null) {
                if (isCorrectOpt) cls += ' correct';
                else if (isPicked) cls += ' wrong';
              }
              return (
                <button key={opt.origIdx} className={cls} disabled={pickedOrigIdx !== null} onClick={() => handleAnswer(opt.origIdx)}>
                  <span className="option-key">{displayIdx + 1}</span>
                  <span style={{ fontFamily: /;|{|}|\[|\]|\(|\)/.test(opt.text) && opt.text.length < 95 ? 'var(--font-mono)' : 'inherit', fontSize: 13.5 }}>
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>

          {pickedOrigIdx !== null && (
            <div className={`callout ${pickedOrigIdx === current.correctIndex ? 'callout-emerald' : 'callout-rose'}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                {pickedOrigIdx === current.correctIndex ? <CheckCircle2 size={16} color="var(--emerald)" /> : <XCircle size={16} color="var(--rose)" />}
                <strong>
                  {pickedOrigIdx === current.correctIndex
                    ? 'Correct! Locked into mastery.'
                    : 'Missed — added to your Weak Queue for re-drilling.'}
                </strong>
              </div>
              <p style={{ fontSize: 13.5 }}>{current.explanation}</p>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" onClick={handleNext}>
                  Next Question <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
