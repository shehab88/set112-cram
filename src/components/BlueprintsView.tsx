import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  Eye,
  Lightbulb,
  RotateCcw,
  FileCode2,
  ListChecks,
} from 'lucide-react';
import { CODE_BLUEPRINTS } from '../data/blueprints';
import { MODULES } from '../data/modules';
import { MasteryStatus, ModuleId, ProgressState } from '../types';
import { CppCode } from './CppCode';

interface BlueprintsViewProps {
  initialModuleFilter: ModuleId | 'all';
  progress: ProgressState;
  onRecordBlueprint: (id: string, status: MasteryStatus) => void;
}

function normalizeCode(s: string): string {
  return s.replace(/\s+/g, '').toLowerCase();
}

export const BlueprintsView: React.FC<BlueprintsViewProps> = ({
  initialModuleFilter,
  progress,
  onRecordBlueprint,
}) => {
  const [modFilter, setModFilter] = useState<ModuleId | 'all'>(initialModuleFilter);
  const [selectedId, setSelectedId] = useState<string>(CODE_BLUEPRINTS[0].id);
  const [subTab, setSubTab] = useState<'blanks' | 'full' | 'checklist'>('blanks');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [copied, setCopied] = useState(false);
  const [checkedRubric, setCheckedRubric] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setModFilter(initialModuleFilter);
  }, [initialModuleFilter]);

  const filtered = useMemo(() => {
    return CODE_BLUEPRINTS.filter((b) => modFilter === 'all' || b.moduleId === modFilter);
  }, [modFilter]);

  const bp = filtered.find((b) => b.id === selectedId) || filtered[0] || CODE_BLUEPRINTS[0];

  useEffect(() => {
    setInputs({});
    setChecked(false);
    setShowHints(false);
    setCheckedRubric({});
  }, [bp.id]);

  const isBlankCorrect = (blankId: string) => {
    const blank = bp.blanks.find((b) => b.id === blankId);
    if (!blank) return false;
    const val = normalizeCode(inputs[blankId] || '');
    const accepted = (blank.accepted ?? [blank.answer]).map(normalizeCode);
    return accepted.includes(val);
  };

  const handleCheckBlanks = () => {
    setChecked(true);
    const allOk = bp.blanks.every((b) => isBlankCorrect(b.id));
    onRecordBlueprint(bp.id, allOk ? 'mastered' : 'weak');
  };

  const handleRevealAll = () => {
    const filled: Record<string, string> = {};
    bp.blanks.forEach((b) => {
      filled[b.id] = b.answer;
    });
    setInputs(filled);
    setChecked(true);
  };

  const renderTemplateWithBlanks = () => {
    const lines = bp.templateCode.split('\n');
    return (
      <div className="code-block">
        {lines.map((line, lIdx) => {
          const parts = line.split(/(\{\{b\d+\}\})/g);
          return (
            <div key={lIdx} className="code-line">
              <span className="line-num">{lIdx + 1}</span>
              <span className="code-text">
                {parts.map((part, pIdx) => {
                  const m = part.match(/^\{\{(b\d+)\}\}$/);
                  if (!m) return <span key={pIdx}>{part}</span>;
                  const bid = m[1];
                  const blank = bp.blanks.find((b) => b.id === bid);
                  const ok = checked ? isBlankCorrect(bid) : null;
                  return (
                    <input
                      key={pIdx}
                      className={`blank-input${ok === true ? ' ok' : ok === false ? ' bad' : ''}`}
                      style={{ width: Math.max(96, (blank?.answer.length || 6) * 10 + 20) }}
                      placeholder={showHints && blank ? blank.hint : `fill ${bid}`}
                      value={inputs[bid] || ''}
                      onChange={(e) => {
                        setInputs((prev) => ({ ...prev, [bid]: e.target.value }));
                        if (checked) setChecked(false);
                      }}
                    />
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const allBlanksOk = checked && bp.blanks.every((b) => isBlankCorrect(b.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="chip-row">
        <button className={`chip${modFilter === 'all' ? ' active' : ''}`} onClick={() => setModFilter('all')}>
          All Programs ({CODE_BLUEPRINTS.length})
        </button>
        {MODULES.filter((m) => CODE_BLUEPRINTS.some((b) => b.moduleId === m.id)).map((m) => (
          <button key={m.id} className={`chip${modFilter === m.id ? ' active' : ''}`} onClick={() => setModFilter(m.id)}>
            M{m.number} {m.shortTitle}
          </button>
        ))}
      </div>

      <div className="bp-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((item) => {
            const st = progress.blueprints[item.id];
            const active = item.id === bp.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className="card card-sm"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: active ? 'var(--primary)' : undefined,
                  background: active ? 'var(--primary-bg)' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className={`badge ${item.probability === 'VERY HIGH' ? 'badge-critical' : item.probability === 'HIGH' ? 'badge-high' : 'badge-medium'}`}>
                    {item.probability}
                  </span>
                  {st === 'mastered' && <CheckCircle2 size={15} color="var(--emerald)" />}
                </div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{item.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.source}</div>
              </button>
            );
          })}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 6 }}>
              <span className={`badge ${bp.probability === 'VERY HIGH' ? 'badge-critical' : 'badge-high'}`}>
                {bp.probability} EXAM PROBABILITY
              </span>
              <span className="badge badge-muted">{bp.source}</span>
              {progress.blueprints[bp.id] === 'mastered' && <span className="badge badge-mastered">Mastered ✓</span>}
            </div>
            <h2 style={{ fontSize: 19, fontWeight: 800 }}>{bp.title}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>{bp.problemStatement}</p>
          </div>

          <div style={{ padding: 12, borderRadius: 9, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: 6 }}>
              10-Second Mental Recipe (Memorize These Steps)
            </div>
            <ol style={{ paddingLeft: 18, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {bp.recipeSteps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>

          <div className="chip-row">
            <button className={`chip${subTab === 'blanks' ? ' active' : ''}`} onClick={() => setSubTab('blanks')}>
              <FileCode2 size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} /> 1. Fill-in-the-Blanks Drill
            </button>
            <button className={`chip${subTab === 'full' ? ' active' : ''}`} onClick={() => setSubTab('full')}>
              <Eye size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} /> 2. Full Model Code
            </button>
            <button className={`chip${subTab === 'checklist' ? ' active' : ''}`} onClick={() => setSubTab('checklist')}>
              <ListChecks size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} /> 3. Paper Grading Checklist
            </button>
          </div>

          {subTab === 'blanks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Fill in the key exam-critical expressions directly inside the code, then click <strong>Check Blanks</strong>:
              </div>
              {renderTemplateWithBlanks()}

              {showHints && (
                <div className="callout callout-amber">
                  <strong>Blank Hints:</strong> {bp.blanks.map((b) => `${b.id}: ${b.hint}`).join('  |  ')}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button className="btn btn-primary" onClick={handleCheckBlanks}>
                  <CheckCircle2 size={15} /> Check Blanks
                </button>
                <button className="btn" onClick={() => setShowHints((h) => !h)}>
                  <Lightbulb size={14} color="var(--amber)" /> {showHints ? 'Hide Hints' : 'Show Hints'}
                </button>
                <button className="btn" onClick={handleRevealAll}>
                  <Eye size={14} /> Reveal Answers
                </button>
                <button className="btn" onClick={() => { setInputs({}); setChecked(false); }}>
                  <RotateCcw size={14} /> Clear
                </button>
              </div>

              {checked && (
                <div className={`callout ${allBlanksOk ? 'callout-emerald' : 'callout-rose'}`}>
                  {allBlanksOk ? (
                    <strong>All blanks nailed! This blueprint is marked Mastered ✓</strong>
                  ) : (
                    <div>
                      <strong>Some blanks need fixing (red borders).</strong> Expected answers:{' '}
                      <code style={{ fontFamily: 'var(--font-mono)' }}>
                        {bp.blanks.map((b) => `${b.id}=${b.answer}`).join('  |  ')}
                      </code>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {subTab === 'full' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>Complete Exam-Ready C++ Solution</strong>
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(bp.fullCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  {copied ? <Check size={13} color="var(--emerald)" /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
              <CppCode code={bp.fullCode} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>
                  Sample Run I/O
                </div>
                <div className="console-box">{bp.sampleIO}</div>
              </div>
              <div>
                <button className="btn btn-emerald" onClick={() => onRecordBlueprint(bp.id, 'mastered')}>
                  <CheckCircle2 size={15} /> I Can Write This Cold — Mark Mastered
                </button>
              </div>
            </div>
          )}

          {subTab === 'checklist' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Write this program on paper first, then tick every point Dr. Mayar grades on:
              </div>
              {bp.gradingChecklist.map((pt, i) => (
                <label
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                    fontSize: 13.5,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={!!checkedRubric[i]}
                    onChange={(e) => setCheckedRubric((prev) => ({ ...prev, [i]: e.target.checked }))}
                  />
                  <span>{pt}</span>
                </label>
              ))}
              <button className="btn btn-emerald" style={{ alignSelf: 'flex-start', marginTop: 4 }} onClick={() => onRecordBlueprint(bp.id, 'mastered')}>
                <CheckCircle2 size={15} /> Confirm Blueprint Mastered
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
