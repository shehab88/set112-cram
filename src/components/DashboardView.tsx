import React from 'react';
import {
  Flame,
  Zap,
  Target,
  BookOpen,
  Terminal,
  FileCode2,
  ClipboardCheck,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { MODULES, CRAM_SCHEDULE } from '../data/modules';
import { TRACE_PROBLEMS } from '../data/traces';
import { DRILL_QUESTIONS } from '../data/drills';
import { CODE_BLUEPRINTS } from '../data/blueprints';
import { ModuleId, NavTab, ProgressState } from '../types';

interface DashboardViewProps {
  progress: ProgressState;
  readinessPct: number;
  weakCount: number;
  onNavigate: (tab: NavTab, moduleFilter?: ModuleId | 'all', weakOnly?: boolean) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  readinessPct,
  weakCount,
  onNavigate,
}) => {
  const getModuleStats = (modId: ModuleId) => {
    const traces = TRACE_PROBLEMS.filter((t) => t.moduleId === modId);
    const drills = DRILL_QUESTIONS.filter((d) => d.moduleId === modId);
    const bps = CODE_BLUEPRINTS.filter((b) => b.moduleId === modId);
    const total = traces.length + drills.length + bps.length + 1;
    let mastered = progress.cramRead[modId] ? 1 : 0;
    let weak = 0;
    traces.forEach((t) => {
      if (progress.traces[t.id] === 'mastered') mastered++;
      if (progress.traces[t.id] === 'weak') weak++;
    });
    drills.forEach((d) => {
      if (progress.drills[d.id] === 'mastered') mastered++;
      if (progress.drills[d.id] === 'weak') weak++;
    });
    bps.forEach((b) => {
      if (progress.blueprints[b.id] === 'mastered') mastered++;
      if (progress.blueprints[b.id] === 'weak') weak++;
    });
    return {
      pct: Math.round((mastered / Math.max(1, total)) * 100),
      mastered,
      total,
      weak,
      traceCount: traces.length,
      drillCount: drills.length,
      bpCount: bps.length,
    };
  };

  const masteredTraces = Object.values(progress.traces).filter((s) => s === 'mastered').length;
  const masteredDrills = Object.values(progress.drills).filter((s) => s === 'mastered').length;
  const masteredBps = Object.values(progress.blueprints).filter((s) => s === 'mastered').length;
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const criticalModules: ModuleId[] = ['loops', 'arrays1d', 'arrays2d', 'functions', 'operators'];
  const lowestCritical = criticalModules
    .map((id) => ({ id, stats: getModuleStats(id), mod: MODULES.find((m) => m.id === id)! }))
    .sort((a, b) => a.stats.pct - b.stats.pct)[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        className="card"
        style={{
          background:
            'linear-gradient(135deg, rgba(14,165,233,0.14) 0%, rgba(99,102,241,0.14) 55%, rgba(15,23,42,0.9) 100%)',
          borderColor: 'rgba(56,189,248,0.3)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ flex: '1 1 380px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="badge badge-critical">Final Exam Tomorrow</span>
              <span className="badge badge-indigo">ECU · SET 112 · Dr. Mayar Ali</span>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>
              SET 112 Rapid Exam Mastery Engine
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, maxWidth: 640 }}>
              100% distilled from all 25 course files (Lec 1–10, Lab 1–8, Sheets 1–4 &amp; Fall 2026 Midterm Model Answer).
              Focus first on <strong style={{ color: 'var(--text)' }}>post-midterm critical units</strong> (Loops, 1D/2D Arrays, Functions) plus Dr. Mayar’s signature short-circuit &amp; tracing traps.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
              {weakCount > 0 ? (
                <button className="btn btn-rose" onClick={() => onNavigate('drills', 'all', true)}>
                  <AlertTriangle size={16} /> Fix {weakCount} Weak Spot{weakCount > 1 ? 's' : ''} Now
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => onNavigate('tracer', lowestCritical.id, false)}
                >
                  <Zap size={16} /> Start High-ROI Sprint: {lowestCritical.mod.shortTitle}
                </button>
              )}
              <button className="btn" onClick={() => onNavigate('cram', lowestCritical.id)}>
                <BookOpen size={15} /> Open Cram Sheets
              </button>
              <button className="btn" onClick={() => onNavigate('exam')}>
                <ClipboardCheck size={15} /> Take 60-Min Mock Final
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '14px 24px',
              borderRadius: 14,
              background: 'rgba(8, 13, 26, 0.55)',
              border: '1px solid var(--border)',
              minWidth: 180,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)' }}>
              Exam Readiness
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 900,
                fontFamily: 'var(--font-mono)',
                lineHeight: 1.15,
                color: readinessPct >= 80 ? 'var(--emerald)' : readinessPct >= 45 ? 'var(--primary)' : 'var(--amber)',
              }}
            >
              {readinessPct}%
            </div>
            <div style={{ width: '100%', marginTop: 8 }}>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${readinessPct}%` }} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6 }}>
              Target: <strong style={{ color: 'var(--emerald)' }}>85%+</strong> before sleep
            </div>
          </div>
        </div>
      </div>

      <div className="grid-4">
        <div className="card card-sm" style={{ cursor: 'pointer' }} onClick={() => onNavigate('tracer')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12 }}>
            <span>Output Trace Dojo</span>
            <Terminal size={15} color="var(--primary)" />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: 4 }}>
            {masteredTraces} / {TRACE_PROBLEMS.length}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Step-by-step C++ traps mastered</div>
        </div>

        <div className="card card-sm" style={{ cursor: 'pointer' }} onClick={() => onNavigate('drills')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12 }}>
            <span>Blitz Drills</span>
            <Zap size={15} color="var(--amber)" />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: 4 }}>
            {masteredDrills} / {DRILL_QUESTIONS.length}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Validity, exprs, rewrites &amp; bugs</div>
        </div>

        <div className="card card-sm" style={{ cursor: 'pointer' }} onClick={() => onNavigate('blueprints')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12 }}>
            <span>Code Blueprints</span>
            <FileCode2 size={15} color="var(--emerald)" />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: 4 }}>
            {masteredBps} / {CODE_BLUEPRINTS.length}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Must-write exam programs</div>
        </div>

        <div className="card card-sm">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12 }}>
            <span>Accuracy &amp; Streak</span>
            <Flame size={15} color="var(--rose)" />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: 4 }}>
            {accuracy}% <span style={{ fontSize: 13, color: 'var(--amber)' }}>· {progress.streak}🔥</span>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
            Best streak: {progress.bestStreak} · {progress.totalAnswered} answered
          </div>
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={17} color="var(--primary)" /> 7-Module Syllabus Mastery Map
          </h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            CRITICAL = Highest expected Final Exam weight
          </span>
        </div>

        <div className="grid-2">
          {MODULES.map((mod) => {
            const st = getModuleStats(mod.id);
            const weightClass =
              mod.weight === 'CRITICAL'
                ? 'badge-critical'
                : mod.weight === 'HIGH'
                ? 'badge-high'
                : 'badge-medium';
            return (
              <div key={mod.id} className="card card-sm" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--text-dim)', fontWeight: 700 }}>
                        M{mod.number}
                      </span>
                      <span style={{ fontWeight: 700, fontSize: 14.5 }}>{mod.title}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {mod.sources.join(' · ')} · ~{mod.estMinutes} min cram
                    </div>
                  </div>
                  <span className={`badge ${weightClass}`}>{mod.weight}</span>
                </div>

                <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{mod.summary}</p>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-muted)' }}>
                      Mastery: <strong style={{ color: 'var(--text)' }}>{st.mastered}/{st.total}</strong>
                      {st.weak > 0 && (
                        <span style={{ color: 'var(--rose)', marginLeft: 8 }}>· {st.weak} weak</span>
                      )}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: st.pct >= 80 ? 'var(--emerald)' : 'var(--primary)' }}>
                      {st.pct}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${st.pct}%` }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginTop: 2 }}>
                  <button className="btn btn-sm" onClick={() => onNavigate('cram', mod.id)}>
                    {progress.cramRead[mod.id] ? <CheckCircle2 size={13} color="var(--emerald)" /> : <BookOpen size={13} />}
                    Cram Sheet
                  </button>
                  {st.traceCount > 0 && (
                    <button className="btn btn-sm" onClick={() => onNavigate('tracer', mod.id)}>
                      <Terminal size={13} /> Traces ({st.traceCount})
                    </button>
                  )}
                  <button className="btn btn-sm" onClick={() => onNavigate('drills', mod.id)}>
                    <Zap size={13} /> Drills ({st.drillCount})
                  </button>
                  {st.bpCount > 0 && (
                    <button className="btn btn-sm" onClick={() => onNavigate('blueprints', mod.id)}>
                      <FileCode2 size={13} /> Code ({st.bpCount})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={17} color="var(--amber)" /> Optimal 3.5-Hour Night-Before Cram Roadmap
          </h2>
          <span className="badge badge-muted">Highest Marks-Per-Minute Order</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {CRAM_SCHEDULE.map((step, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '11px 14px',
                borderRadius: 9,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ flex: '1 1 320px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-indigo">{step.phase}</span>
                  <strong style={{ fontSize: 13.5 }}>{step.title}</strong>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>{step.target}</div>
              </div>
              <button
                className="btn btn-sm"
                onClick={() => onNavigate(i === 4 ? 'exam' : 'cram', step.moduleId)}
              >
                Launch <ArrowRight size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
