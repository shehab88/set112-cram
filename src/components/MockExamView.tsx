import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Award,
} from 'lucide-react';
import { MOCK_EXAMS } from '../data/mockExams';
import { TRACE_PROBLEMS } from '../data/traces';
import { DRILL_QUESTIONS } from '../data/drills';
import { CODE_BLUEPRINTS } from '../data/blueprints';
import { MasteryStatus, MockExam, NavTab, ProgressState } from '../types';
import { CppCode } from './CppCode';

interface MockExamViewProps {
  progress: ProgressState;
  onCompleteExam: (
    examId: string,
    score: number,
    total: number,
    traceUpdates: Record<string, MasteryStatus>,
    drillUpdates: Record<string, MasteryStatus>,
    bpUpdates: Record<string, MasteryStatus>
  ) => void;
  onJumpToWeak: (tab: NavTab) => void;
}

function norm(s: string) {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

function normCode(s: string) {
  return s.replace(/\s+/g, '').toLowerCase();
}

export const MockExamView: React.FC<MockExamViewProps> = ({
  progress,
  onCompleteExam,
  onJumpToWeak,
}) => {
  const [activeExam, setActiveExam] = useState<MockExam | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [submitted, setSubmitted] = useState(false);

  const [traceAns, setTraceAns] = useState<Record<string, string>>({});
  const [drillAns, setDrillAns] = useState<Record<string, number>>({});
  const [bpAns, setBpAns] = useState<Record<string, Record<string, string>>>({});
  const [result, setResult] = useState<{
    score: number;
    total: number;
    q1Score: number;
    q2Score: number;
    q3Score: number;
    missedCount: number;
  } | null>(null);

  useEffect(() => {
    if (!activeExam || submitted) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [activeExam, submitted]);

  const startExam = (exam: MockExam) => {
    setActiveExam(exam);
    setSecondsLeft(exam.durationMinutes * 60);
    setSubmitted(false);
    setTraceAns({});
    setDrillAns({});
    setBpAns({});
    setResult(null);
  };

  const gradeExam = () => {
    if (!activeExam) return;
    let q1Score = 0;
    let q2Score = 0;
    let q3Score = 0;
    let missedCount = 0;

    const traceUpdates: Record<string, MasteryStatus> = {};
    const drillUpdates: Record<string, MasteryStatus> = {};
    const bpUpdates: Record<string, MasteryStatus> = {};

    const sec1 = activeExam.sections[0];
    (sec1.traceIds || []).forEach((tid) => {
      const p = TRACE_PROBLEMS.find((t) => t.id === tid);
      if (!p) return;
      const guess = traceAns[tid] || '';
      const accepted = p.acceptedOutputs ?? [p.expectedOutput];
      const ok = accepted.some((a) => norm(a) === norm(guess));
      if (ok) {
        q1Score += 2;
        traceUpdates[tid] = 'mastered';
      } else {
        missedCount++;
        traceUpdates[tid] = 'weak';
      }
    });

    const sec2 = activeExam.sections[1];
    (sec2.drillIds || []).forEach((did) => {
      const q = DRILL_QUESTIONS.find((d) => d.id === did);
      if (!q) return;
      const ok = drillAns[did] === q.correctIndex;
      if (ok) {
        q2Score += 1.5;
        drillUpdates[did] = 'mastered';
      } else {
        missedCount++;
        drillUpdates[did] = 'weak';
      }
    });

    const sec3 = activeExam.sections[2];
    (sec3.blueprintIds || []).forEach((bid) => {
      const bp = CODE_BLUEPRINTS.find((b) => b.id === bid);
      if (!bp) return;
      const userMap = bpAns[bid] || {};
      let correctBlanks = 0;
      bp.blanks.forEach((blank) => {
        const val = normCode(userMap[blank.id] || '');
        const accepted = (blank.accepted ?? [blank.answer]).map(normCode);
        if (accepted.includes(val)) correctBlanks++;
      });
      const ratio = correctBlanks / Math.max(1, bp.blanks.length);
      q3Score += Math.round(ratio * 8 * 2) / 2;
      if (ratio >= 0.99) {
        bpUpdates[bid] = 'mastered';
      } else {
        missedCount++;
        bpUpdates[bid] = 'weak';
      }
    });

    const totalScore = Math.round((q1Score + q2Score + q3Score) * 10) / 10;
    setResult({
      score: totalScore,
      total: activeExam.totalMarks,
      q1Score,
      q2Score,
      q3Score,
      missedCount,
    });
    setSubmitted(true);
    onCompleteExam(activeExam.id, totalScore, activeExam.totalMarks, traceUpdates, drillUpdates, bpUpdates);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fmtTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!activeExam) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span className="badge badge-critical">40 Marks · 60 Minutes</span>
            <span className="badge badge-indigo">ECU SET 112 Official Weighting</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Timed Mock Final Exam Simulator</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
            Simulate tomorrow’s exact exam pressure. Submitting grades all 3 sections instantly and automatically adds every missed question to your <strong>Weak Queue</strong> for immediate re-drilling.
          </p>
        </div>

        <div className="grid-2">
          {MOCK_EXAMS.map((exam) => {
            const past = progress.examScores.filter((s) => s.examId === exam.id);
            const best = past.length > 0 ? Math.max(...past.map((p) => p.score)) : null;
            return (
              <div key={exam.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-indigo">{exam.totalMarks} Marks · {exam.durationMinutes} min</span>
                  {best !== null && <span className="badge badge-mastered">Best: {best} / {exam.totalMarks}</span>}
                </div>
                <h2 style={{ fontSize: 17, fontWeight: 800 }}>{exam.title}</h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{exam.subtitle}</p>
                <ul style={{ paddingLeft: 18, fontSize: 12.5, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {exam.sections.map((s, idx) => (
                    <li key={idx}>
                      <strong style={{ color: 'var(--text)' }}>{s.title}</strong> ({s.marks} marks)
                    </li>
                  ))}
                </ul>
                <button className="btn btn-primary" style={{ marginTop: 'auto' }} onClick={() => startExam(exam)}>
                  <Play size={15} /> Start {exam.title.split('—')[0].trim()}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const pct = result ? Math.round((result.score / result.total) * 100) : 0;
  const letterGrade = pct >= 90 ? 'A' : pct >= 80 ? 'B' : pct >= 70 ? 'C' : pct >= 60 ? 'D' : 'F';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        className="card card-sm"
        style={{
          position: 'sticky',
          top: 56,
          zIndex: 15,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          borderColor: 'rgba(56,189,248,0.4)',
        }}
      >
        <div>
          <strong style={{ fontSize: 14 }}>{activeExam.title}</strong>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total: {activeExam.totalMarks} Marks</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'var(--font-mono)',
              fontSize: 17,
              fontWeight: 800,
              color: secondsLeft < 300 ? 'var(--rose)' : 'var(--primary)',
            }}
          >
            <Clock size={16} /> {fmtTime(secondsLeft)}
          </div>
          {!submitted ? (
            <button className="btn btn-primary" onClick={gradeExam}>
              <ClipboardCheck size={15} /> Submit &amp; Grade Exam
            </button>
          ) : (
            <button className="btn" onClick={() => setActiveExam(null)}>
              <RotateCcw size={14} /> Exit Exam
            </button>
          )}
        </div>
      </div>

      {submitted && result && (
        <div
          className="card"
          style={{
            borderColor: pct >= 80 ? 'var(--emerald)' : pct >= 60 ? 'var(--amber)' : 'var(--rose)',
            background: pct >= 80 ? 'var(--emerald-bg)' : pct >= 60 ? 'var(--amber-bg)' : 'var(--rose-bg)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Award size={20} />
                <strong style={{ fontSize: 19 }}>
                  Final Score: {result.score} / {result.total} ({pct}% — Grade {letterGrade})
                </strong>
              </div>
              <div style={{ fontSize: 13 }}>
                Q1 Tracing: <strong>{result.q1Score}/12</strong> · Q2 Rapid Audit: <strong>{result.q2Score}/12</strong> · Q3 Coding: <strong>{result.q3Score}/16</strong>
              </div>
              {result.missedCount > 0 && (
                <div style={{ fontSize: 12.5, marginTop: 6 }}>
                  <AlertTriangle size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  All {result.missedCount} missed item(s) have been automatically flagged in your <strong>Weak Queue</strong>!
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => onJumpToWeak('tracer')}>Fix Missed Traces</button>
              <button className="btn" onClick={() => onJumpToWeak('drills')}>Fix Missed Drills</button>
              <button className="btn" onClick={() => startExam(activeExam)}><RotateCcw size={14} /> Retake</button>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
          <h2 style={{ fontSize: 16.5, fontWeight: 800 }}>
            {activeExam.sections[0].title} <span className="badge badge-indigo">{activeExam.sections[0].marks} Marks</span>
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>{activeExam.sections[0].instructions}</p>
        </div>

        <div className="grid-2">
          {(activeExam.sections[0].traceIds || []).map((tid, idx) => {
            const p = TRACE_PROBLEMS.find((t) => t.id === tid)!;
            const userVal = traceAns[tid] || '';
            const accepted = p.acceptedOutputs ?? [p.expectedOutput];
            const ok = accepted.some((a) => norm(a) === norm(userVal));
            return (
              <div
                key={tid}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: 'var(--bg-elevated)',
                  border: `1px solid ${submitted ? (ok ? 'var(--emerald)' : 'var(--rose)') : 'var(--border)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 13.5 }}>1.{idx + 1} — {p.title}</strong>
                  <span className="badge badge-muted">2 marks</span>
                </div>
                <CppCode code={p.code} showLineNumbers={false} />
                <input
                  className="text-input"
                  placeholder="Write exact console output..."
                  value={userVal}
                  disabled={submitted}
                  onChange={(e) => setTraceAns((prev) => ({ ...prev, [tid]: e.target.value }))}
                />
                {submitted && (
                  <div style={{ fontSize: 12.5, color: ok ? 'var(--emerald)' : 'var(--rose)' }}>
                    {ok ? (
                      <span><CheckCircle2 size={13} style={{ verticalAlign: '-2px' }} /> Correct! ({p.expectedOutput})</span>
                    ) : (
                      <div>
                        <XCircle size={13} style={{ verticalAlign: '-2px' }} /> Expected: <strong>{p.expectedOutput}</strong>
                        <div style={{ color: 'var(--text-muted)', marginTop: 3 }}>{p.explanation}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
          <h2 style={{ fontSize: 16.5, fontWeight: 800 }}>
            {activeExam.sections[1].title} <span className="badge badge-indigo">{activeExam.sections[1].marks} Marks</span>
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>{activeExam.sections[1].instructions}</p>
        </div>

        {(activeExam.sections[1].drillIds || []).map((did, idx) => {
          const q = DRILL_QUESTIONS.find((d) => d.id === did)!;
          const picked = drillAns[did];
          const pairs = q.options.map((text, origIdx) => ({ text, origIdx }));
          const seed = q.id.split('').reduce((a, c) => a + c.charCodeAt(0) * 11, 0);
          for (let i = pairs.length - 1; i > 0; i--) {
            const j = (seed + i * 3) % (i + 1);
            [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
          }
          return (
            <div
              key={did}
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <strong style={{ fontSize: 14 }}>2.{idx + 1} — {q.prompt}</strong>
              {q.code && <CppCode code={q.code} showLineNumbers={false} />}
              <div className="grid-2" style={{ gap: 8 }}>
                {pairs.map((opt, di) => {
                  let cls = 'option-btn';
                  if (!submitted && picked === opt.origIdx) cls += ' selected';
                  if (submitted) {
                    if (opt.origIdx === q.correctIndex) cls += ' correct';
                    else if (picked === opt.origIdx) cls += ' wrong';
                  }
                  return (
                    <button
                      key={opt.origIdx}
                      className={cls}
                      disabled={submitted}
                      onClick={() => setDrillAns((prev) => ({ ...prev, [did]: opt.origIdx }))}
                    >
                      <span className="option-key">{String.fromCharCode(65 + di)}</span>
                      <span style={{ fontSize: 12.5 }}>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  <strong>Rule ({q.ruleBadge}):</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
          <h2 style={{ fontSize: 16.5, fontWeight: 800 }}>
            {activeExam.sections[2].title} <span className="badge badge-indigo">{activeExam.sections[2].marks} Marks</span>
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>{activeExam.sections[2].instructions}</p>
        </div>

        {(activeExam.sections[2].blueprintIds || []).map((bid, idx) => {
          const bp = CODE_BLUEPRINTS.find((b) => b.id === bid)!;
          const userMap = bpAns[bid] || {};
          return (
            <div
              key={bid}
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <strong style={{ fontSize: 15 }}>3.{idx + 1} — {bp.title} (8 Marks)</strong>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{bp.problemStatement}</p>

              <div className="code-block">
                {bp.templateCode.split('\n').map((line, lIdx) => (
                  <div key={lIdx} className="code-line">
                    <span className="line-num">{lIdx + 1}</span>
                    <span className="code-text">
                      {line.split(/(\{\{b\d+\}\})/g).map((part, pIdx) => {
                        const m = part.match(/^\{\{(b\d+)\}\}$/);
                        if (!m) return <span key={pIdx}>{part}</span>;
                        const blankId = m[1];
                        const blank = bp.blanks.find((b) => b.id === blankId)!;
                        const val = userMap[blankId] || '';
                        const ok = (blank.accepted ?? [blank.answer])
                          .map(normCode)
                          .includes(normCode(val));
                        return (
                          <input
                            key={pIdx}
                            className={`blank-input${submitted ? (ok ? ' ok' : ' bad') : ''}`}
                            style={{ width: Math.max(100, blank.answer.length * 10 + 18) }}
                            placeholder={blank.hint}
                            disabled={submitted}
                            value={val}
                            onChange={(e) =>
                              setBpAns((prev) => ({
                                ...prev,
                                [bid]: { ...(prev[bid] || {}), [blankId]: e.target.value },
                              }))
                            }
                          />
                        );
                      })}
                    </span>
                  </div>
                ))}
              </div>

              {submitted && (
                <div className="callout callout-emerald">
                  <strong>Expected Blanks:</strong>{' '}
                  <code style={{ fontFamily: 'var(--font-mono)' }}>
                    {bp.blanks.map((b) => `${b.id}=${b.answer}`).join('  |  ')}
                  </code>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" style={{ padding: '12px 24px', fontSize: 14.5 }} onClick={gradeExam}>
            <ClipboardCheck size={17} /> Submit &amp; Grade Mock Final Exam
          </button>
        </div>
      )}
    </div>
  );
};
