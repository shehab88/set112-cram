import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  StepForward,
} from 'lucide-react';
import { MODULES } from '../data/modules';
import { ModuleId, NavTab, ProgressState } from '../types';
import { CppCode } from './CppCode';

interface CramSheetsViewProps {
  selectedModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  progress: ProgressState;
  onToggleCramRead: (id: ModuleId) => void;
  onLaunchPractice: (tab: NavTab, modId: ModuleId) => void;
}

const MATRIX_DATA = [
  [2, 5, 1, 4],
  [7, 3, 8, 2],
  [6, 9, 4, 5],
  [1, 3, 2, 8],
];

type MatrixRegion = 'main' | 'above' | 'below' | 'anti' | 'firstLast' | 'row1' | 'col2';

const REGION_INFO: Record<
  MatrixRegion,
  { label: string; cond: string; match: (r: number, c: number) => boolean; code: string }
> = {
  main: {
    label: 'Main Diagonal',
    cond: 'r == c',
    match: (r, c) => r === c,
    code: 'for (int r=0; r<N; r++) mainSum += m[r][r]; // or if (r == c)',
  },
  above: {
    label: 'Above Main Diagonal',
    cond: 'r < c',
    match: (r, c) => r < c,
    code: 'for (int r=0; r<N; r++) for (int c=0; c<N; c++) if (r < c) sum += m[r][c];',
  },
  below: {
    label: 'Below Main Diagonal',
    cond: 'r > c',
    match: (r, c) => r > c,
    code: 'for (int r=0; r<N; r++) for (int c=0; c<N; c++) if (r > c) sum += m[r][c];',
  },
  anti: {
    label: 'Anti-Diagonal',
    cond: 'r + c == N - 1',
    match: (r, c) => r + c === 3,
    code: 'for (int r=0; r<N; r++) antiSum += m[r][N - 1 - r];',
  },
  firstLast: {
    label: '1st & Last Row',
    cond: 'r == 0 || r == N - 1',
    match: (r) => r === 0 || r === 3,
    code: 'for (int c=0; c<N; c++) sum += m[0][c] + m[N - 1][c];',
  },
  row1: {
    label: 'Single Row (r = 1)',
    cond: 'r == 1',
    match: (r) => r === 1,
    code: 'int sum = 0; for (int c=0; c<COLS; c++) sum += m[1][c];',
  },
  col2: {
    label: 'Single Column (c = 2)',
    cond: 'c == 2',
    match: (_, c) => c === 2,
    code: 'int sum = 0; for (int r=0; r<ROWS; r++) sum += m[r][2];',
  },
};

const Interactive2DVisualizer: React.FC = () => {
  const [region, setRegion] = useState<MatrixRegion>('main');
  const info = REGION_INFO[region];
  let sum = 0;
  let count = 0;
  MATRIX_DATA.forEach((row, r) =>
    row.forEach((val, c) => {
      if (info.match(r, c)) {
        sum += val;
        count++;
      }
    })
  );

  return (
    <div className="card" style={{ borderColor: 'rgba(56,189,248,0.35)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={16} color="var(--primary)" />
          <strong>Interactive 2D Matrix Visualizer (Lec 10 p.46 Assignment)</strong>
        </div>
        <span className="badge badge-indigo">Condition: {info.cond}</span>
      </div>

      <div className="chip-row" style={{ marginBottom: 14 }}>
        {(Object.keys(REGION_INFO) as MatrixRegion[]).map((key) => (
          <button
            key={key}
            className={`chip${region === key ? ' active' : ''}`}
            onClick={() => setRegion(key)}
          >
            {REGION_INFO[key].label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
        <div className="matrix-grid">
          {MATRIX_DATA.map((row, r) =>
            row.map((val, c) => {
              const active = info.match(r, c);
              return (
                <div key={`${r}-${c}`} className={`matrix-cell${active ? ' active' : ''}`}>
                  <span className="matrix-coord">[{r}][{c}]</span>
                  <span className="matrix-num">{val}</span>
                </div>
              );
            })
          )}
        </div>

        <div style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="var-box">
              <div className="var-name">Cells Selected</div>
              <div className="var-val">{count}</div>
            </div>
            <div className="var-box changed">
              <div className="var-name">Region Sum</div>
              <div className="var-val">{sum}</div>
            </div>
            <div className="var-box">
              <div className="var-name">Average</div>
              <div className="var-val">{(sum / count).toFixed(2)}</div>
            </div>
          </div>
          <CppCode code={info.code} showLineNumbers={false} />
        </div>
      </div>
    </div>
  );
};

const INITIAL_ARR = [14, -45, 67, 23, -56, 34, 24, -56];

const Interactive1DShiftVisualizer: React.FC = () => {
  const [mode, setMode] = useState<'fwd' | 'bwd'>('bwd');
  const [step, setStep] = useState(0);

  const buildHistory = (m: 'fwd' | 'bwd') => {
    const arr = [...INITIAL_ARR];
    const snaps: { arr: number[]; i?: number; note: string }[] = [
      { arr: [...arr], note: 'Initial array x[8] before loop runs.' },
    ];
    if (m === 'fwd') {
      for (let i = 4; i < 7; i++) {
        arr[i] = arr[i + 1];
        snaps.push({
          arr: [...arr],
          i,
          note: `i = ${i}: x[${i}] = x[${i + 1}] (${arr[i]}). Clean left-shift!`,
        });
      }
    } else {
      for (let i = 5; i > 1; i--) {
        arr[i] = arr[i + 1];
        snaps.push({
          arr: [...arr],
          i,
          note: `i = ${i}: x[${i}] = x[${i + 1}] -> copies ${arr[i]} (ALREADY overwritten value cascades left!)`,
        });
      }
    }
    return snaps;
  };

  const snaps = buildHistory(mode);
  const current = snaps[Math.min(step, snaps.length - 1)];

  return (
    <div className="card" style={{ borderColor: 'rgba(244,63,94,0.35)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={16} color="var(--rose)" />
          <strong>Interactive Sheet 4 Q3 Shift Trap Simulator</strong>
        </div>
        <div className="chip-row">
          <button
            className={`chip${mode === 'fwd' ? ' active' : ''}`}
            onClick={() => { setMode('fwd'); setStep(0); }}
          >
            Q3a: Forward (i=4; i&lt;7; i++)
          </button>
          <button
            className={`chip${mode === 'bwd' ? ' active' : ''}`}
            onClick={() => { setMode('bwd'); setStep(0); }}
          >
            Q3b: Backward TRAP (i=5; i&gt;1; i--)
          </button>
        </div>
      </div>

      <div className="array-strip" style={{ marginBottom: 12 }}>
        {current.arr.map((v, idx) => {
          const isWrite = current.i === idx;
          const isRead = current.i !== undefined && current.i + 1 === idx;
          return (
            <div
              key={idx}
              className={`array-cell${isWrite ? ' highlight' : isRead ? ' read-hl' : ''}`}
            >
              <div className="array-idx">x[{idx}]</div>
              <div className="array-val">{v}</div>
            </div>
          );
        })}
      </div>

      <div className="callout callout-amber" style={{ marginBottom: 12 }}>
        Step {step} / {snaps.length - 1}: <strong>{current.note}</strong>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-sm" onClick={() => setStep(0)} disabled={step === 0}>
          <RotateCcw size={13} /> Reset
        </button>
        <button
          className="btn btn-sm btn-primary"
          onClick={() => setStep((s) => Math.min(snaps.length - 1, s + 1))}
          disabled={step >= snaps.length - 1}
        >
          <StepForward size={13} /> Next Iteration
        </button>
      </div>
    </div>
  );
};

export const CramSheetsView: React.FC<CramSheetsViewProps> = ({
  selectedModule,
  onSelectModule,
  progress,
  onToggleCramRead,
  onLaunchPractice,
}) => {
  const mod = MODULES.find((m) => m.id === selectedModule) || MODULES[0];
  const isRead = !!progress.cramRead[mod.id];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="chip-row">
        {MODULES.map((m) => (
          <button
            key={m.id}
            className={`chip${m.id === mod.id ? ' active' : ''}`}
            onClick={() => onSelectModule(m.id)}
          >
            {progress.cramRead[m.id] ? '✓ ' : ''}M{m.number}: {m.shortTitle}
          </button>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className={`badge ${mod.weight === 'CRITICAL' ? 'badge-critical' : mod.weight === 'HIGH' ? 'badge-high' : 'badge-medium'}`}>
                {mod.weight} EXAM WEIGHT
              </span>
              <span className="badge badge-muted">{mod.sources.join(' · ')}</span>
            </div>
            <h1 style={{ fontSize: 21, fontWeight: 800 }}>
              Module {mod.number}: {mod.title}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>{mod.summary}</p>
          </div>
          <button
            className={`btn ${isRead ? 'btn-emerald' : 'btn-primary'}`}
            onClick={() => onToggleCramRead(mod.id)}
          >
            <CheckCircle2 size={15} /> {isRead ? 'Reviewed ✓' : 'Mark Sheet Reviewed'}
          </button>
        </div>

        <div style={{ marginTop: 16, padding: 14, borderRadius: 10, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--primary)', marginBottom: 8 }}>
            5-Second High-Yield Rules (Memorize Cold)
          </div>
          <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5 }}>
            {mod.keyTakeaways.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {mod.id === 'arrays1d' && <Interactive1DShiftVisualizer />}
      {mod.id === 'arrays2d' && <Interactive2DVisualizer />}

      <div className="grid-2">
        {mod.cheatRules.map((rule, i) => (
          <div
            key={i}
            className="card card-sm"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              borderColor: rule.trap ? 'rgba(244, 63, 94, 0.35)' : undefined,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>{rule.title}</strong>
              {rule.trap && <span className="badge badge-critical">Exam Trap</span>}
            </div>
            {rule.code && <CppCode code={rule.code} showLineNumbers={false} />}
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{rule.note}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={16} color="var(--rose)" /> Classic Traps That Cost Students Easy Marks
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {mod.commonTraps.map((t, i) => (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 10,
                padding: 12,
                borderRadius: 9,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                fontSize: 12.5,
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--rose)', textTransform: 'uppercase' }}>Don’t Write / Trap</div>
                <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{t.bad}</code>
              </div>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--emerald)', textTransform: 'uppercase' }}>Write Instead</div>
                <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{t.good}</code>
              </div>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Why</div>
                <div style={{ color: 'var(--text-muted)' }}>{t.why}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-primary" onClick={() => onLaunchPractice('tracer', mod.id)}>
            Practice {mod.shortTitle} Output Traces <ArrowRight size={14} />
          </button>
          <button className="btn" onClick={() => onLaunchPractice('drills', mod.id)}>
            Run {mod.shortTitle} Blitz Drills <ArrowRight size={14} />
          </button>
          <button className="btn" onClick={() => onLaunchPractice('blueprints', mod.id)}>
            Drill {mod.shortTitle} Code Blueprints <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
