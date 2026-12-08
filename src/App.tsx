import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Terminal,
  Zap,
  FileCode2,
  ClipboardCheck,
  Sun,
  Moon,
  Flame,
  AlertTriangle,
  RotateCcw,
  Play,
  Pause,
} from 'lucide-react';
import { MODULES } from './data/modules';
import { TRACE_PROBLEMS } from './data/traces';
import { DRILL_QUESTIONS } from './data/drills';
import { CODE_BLUEPRINTS } from './data/blueprints';
import { MasteryStatus, ModuleId, NavTab, ProgressState } from './types';
import { DashboardView } from './components/DashboardView';
import { CramSheetsView } from './components/CramSheetsView';
import { TracerView } from './components/TracerView';
import { DrillsView } from './components/DrillsView';
import { BlueprintsView } from './components/BlueprintsView';
import { MockExamView } from './components/MockExamView';

const STORAGE_KEY = 'set112_mastery_v1';

const DEFAULT_PROGRESS: ProgressState = {
  traces: {},
  drills: {},
  blueprints: {},
  cramRead: {},
  streak: 0,
  bestStreak: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  examScores: [],
};

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function App() {
  const [tab, setTab] = useState<NavTab>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  const [cramModule, setCramModule] = useState<ModuleId>('loops');
  const [tracerModule, setTracerModule] = useState<ModuleId | 'all'>('all');
  const [tracerWeakOnly, setTracerWeakOnly] = useState(false);
  const [drillModule, setDrillModule] = useState<ModuleId | 'all'>('all');
  const [drillWeakOnly, setDrillWeakOnly] = useState(false);
  const [bpModule, setBpModule] = useState<ModuleId | 'all'>('all');

  const [sprintSeconds, setSprintSeconds] = useState(25 * 60);
  const [sprintRunning, setSprintRunning] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    if (!sprintRunning) return;
    const id = setInterval(() => {
      setSprintSeconds((s) => {
        if (s <= 1) {
          setSprintRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sprintRunning]);

  useEffect(() => {
    const order: NavTab[] = ['dashboard', 'cram', 'tracer', 'drills', 'blueprints', 'exam'];
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 6) {
        e.preventDefault();
        setTab(order[n - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const { readinessPct, weakCount } = useMemo(() => {
    const totalItems =
      MODULES.length + TRACE_PROBLEMS.length + DRILL_QUESTIONS.length + CODE_BLUEPRINTS.length;
    let mastered = Object.values(progress.cramRead).filter(Boolean).length;
    let weak = 0;
    Object.values(progress.traces).forEach((s) => {
      if (s === 'mastered') mastered++;
      if (s === 'weak') weak++;
    });
    Object.values(progress.drills).forEach((s) => {
      if (s === 'mastered') mastered++;
      if (s === 'weak') weak++;
    });
    Object.values(progress.blueprints).forEach((s) => {
      if (s === 'mastered') mastered++;
      if (s === 'weak') weak++;
    });
    return {
      readinessPct: Math.round((mastered / Math.max(1, totalItems)) * 100),
      weakCount: weak,
    };
  }, [progress]);

  const handleNavigate = (
    nextTab: NavTab,
    moduleFilter?: ModuleId | 'all',
    weakOnly = false
  ) => {
    if (nextTab === 'cram' && moduleFilter && moduleFilter !== 'all') {
      setCramModule(moduleFilter);
    }
    if (nextTab === 'tracer') {
      setTracerModule(moduleFilter ?? 'all');
      setTracerWeakOnly(weakOnly);
    }
    if (nextTab === 'drills') {
      setDrillModule(moduleFilter ?? 'all');
      setDrillWeakOnly(weakOnly);
    }
    if (nextTab === 'blueprints') {
      setBpModule(moduleFilter ?? 'all');
    }
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCramRead = (id: ModuleId) => {
    setProgress((p) => ({
      ...p,
      cramRead: { ...p.cramRead, [id]: !p.cramRead[id] },
    }));
  };

  const handleRecordTrace = (id: string, status: MasteryStatus, isCorrect?: boolean) => {
    setProgress((p) => {
      const nextStreak =
        isCorrect === undefined ? p.streak : isCorrect ? p.streak + 1 : 0;
      return {
        ...p,
        traces: { ...p.traces, [id]: status },
        streak: nextStreak,
        bestStreak: Math.max(p.bestStreak, nextStreak),
        totalAnswered: isCorrect === undefined ? p.totalAnswered : p.totalAnswered + 1,
        totalCorrect: isCorrect === true ? p.totalCorrect + 1 : p.totalCorrect,
      };
    });
  };

  const handleRecordDrill = (id: string, status: MasteryStatus, isCorrect: boolean) => {
    setProgress((p) => {
      const nextStreak = isCorrect ? p.streak + 1 : 0;
      return {
        ...p,
        drills: { ...p.drills, [id]: status },
        streak: nextStreak,
        bestStreak: Math.max(p.bestStreak, nextStreak),
        totalAnswered: p.totalAnswered + 1,
        totalCorrect: isCorrect ? p.totalCorrect + 1 : p.totalCorrect,
      };
    });
  };

  const handleRecordBlueprint = (id: string, status: MasteryStatus) => {
    setProgress((p) => ({
      ...p,
      blueprints: { ...p.blueprints, [id]: status },
    }));
  };

  const handleCompleteExam = (
    examId: string,
    score: number,
    total: number,
    traceUpdates: Record<string, MasteryStatus>,
    drillUpdates: Record<string, MasteryStatus>,
    bpUpdates: Record<string, MasteryStatus>
  ) => {
    setProgress((p) => ({
      ...p,
      traces: { ...p.traces, ...traceUpdates },
      drills: { ...p.drills, ...drillUpdates },
      blueprints: { ...p.blueprints, ...bpUpdates },
      examScores: [
        ...p.examScores,
        { examId, score, total, date: new Date().toLocaleTimeString() },
      ],
    }));
  };

  const fmtSprint = `${String(Math.floor(sprintSeconds / 60)).padStart(2, '0')}:${String(
    sprintSeconds % 60
  ).padStart(2, '0')}`;

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; kbd: string }[] = [
    { id: 'dashboard', label: 'Cram Command', icon: <LayoutDashboard size={16} />, kbd: 'Alt+1' },
    { id: 'cram', label: 'Rapid Cram Sheets', icon: <BookOpen size={16} />, kbd: 'Alt+2' },
    { id: 'tracer', label: 'Output Trace Dojo', icon: <Terminal size={16} />, kbd: 'Alt+3' },
    { id: 'drills', label: 'Blitz Drills', icon: <Zap size={16} />, kbd: 'Alt+4' },
    { id: 'blueprints', label: 'Code Blueprints', icon: <FileCode2 size={16} />, kbd: 'Alt+5' },
    { id: 'exam', label: 'Mock Final Exam', icon: <ClipboardCheck size={16} />, kbd: 'Alt+6' },
  ];

  const pageTitle = navItems.find((n) => n.id === tab)?.label || 'SET 112 Mastery';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">C++</div>
          <div>
            <div className="brand-title">SET 112 Cram Engine</div>
            <div className="brand-sub">ECU · Programming 1 Final</div>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-btn${tab === item.id ? ' active' : ''}`}
              onClick={() => handleNavigate(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              <span className="nav-kbd">{item.kbd}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sprint-box">
            <div className="sprint-header">
              <span>Focus Sprint</span>
              <span style={{ color: sprintRunning ? 'var(--emerald)' : 'var(--text-dim)' }}>
                {sprintRunning ? 'LIVE' : 'PAUSED'}
              </span>
            </div>
            <div className="sprint-time">{fmtSprint}</div>
            <div className="sprint-controls">
              <button className="mini-btn" onClick={() => setSprintRunning((r) => !r)}>
                {sprintRunning ? <Pause size={11} /> : <Play size={11} />}{' '}
                {sprintRunning ? 'Pause' : 'Start'}
              </button>
              <button className="mini-btn" onClick={() => { setSprintRunning(false); setSprintSeconds(15 * 60); }}>
                15m
              </button>
              <button className="mini-btn" onClick={() => { setSprintRunning(false); setSprintSeconds(25 * 60); }}>
                25m
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="mini-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}{' '}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button
              className="mini-btn"
              onClick={() => {
                if (window.confirm('Reset all mastery progress?')) {
                  setProgress(DEFAULT_PROGRESS);
                }
              }}
              title="Reset progress"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{pageTitle}</span>
          </div>

          <div className="topbar-stats">
            {weakCount > 0 && (
              <button
                className="stat-pill"
                style={{ cursor: 'pointer', color: 'var(--rose)', borderColor: 'rgba(244,63,94,0.35)' }}
                onClick={() => handleNavigate('drills', 'all', true)}
              >
                <AlertTriangle size={13} /> {weakCount} Weak
              </button>
            )}
            <div className="stat-pill" style={{ color: 'var(--amber)' }}>
              <Flame size={13} /> {progress.streak} Streak
            </div>
            <div className="stat-pill" style={{ color: 'var(--emerald)' }}>
              Readiness: {readinessPct}%
            </div>
          </div>
        </header>

        <div className="page-body">
          {tab === 'dashboard' && (
            <DashboardView
              progress={progress}
              readinessPct={readinessPct}
              weakCount={weakCount}
              onNavigate={handleNavigate}
            />
          )}
          {tab === 'cram' && (
            <CramSheetsView
              selectedModule={cramModule}
              onSelectModule={setCramModule}
              progress={progress}
              onToggleCramRead={handleToggleCramRead}
              onLaunchPractice={(target, mod) => handleNavigate(target, mod)}
            />
          )}
          {tab === 'tracer' && (
            <TracerView
              initialModuleFilter={tracerModule}
              initialWeakOnly={tracerWeakOnly}
              progress={progress}
              onRecordTrace={handleRecordTrace}
            />
          )}
          {tab === 'drills' && (
            <DrillsView
              initialModuleFilter={drillModule}
              initialWeakOnly={drillWeakOnly}
              progress={progress}
              onRecordDrill={handleRecordDrill}
            />
          )}
          {tab === 'blueprints' && (
            <BlueprintsView
              initialModuleFilter={bpModule}
              progress={progress}
              onRecordBlueprint={handleRecordBlueprint}
            />
          )}
          {tab === 'exam' && (
            <MockExamView
              progress={progress}
              onCompleteExam={handleCompleteExam}
              onJumpToWeak={(target) => handleNavigate(target, 'all', true)}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
