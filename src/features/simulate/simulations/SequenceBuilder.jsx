// src/features/simulate/simulations/SequenceBuilder.jsx
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import SequenceDiagram from '../../../components/SequenceDiagram.jsx';
import { sounds } from '../../../utils/audio.js';
import { formatIndian } from '../../../core/questions/questionBank.js';

const ROUNDS = 3;
const SLOTS  = ['next', 'first', 'difference'];
const STEP_CHOICES = [100, 200, 500, 1000, 2000, 5000];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function genRound() {
  const first = randInt(1, 9) * 1000 + randInt(0, 9) * 100;
  const difference = pick(STEP_CHOICES);
  const next = first + difference;
  const missing = SLOTS[Math.floor(Math.random() * SLOTS.length)];
  return { first, difference, next, missing };
}

function correctFor(s) {
  return s.missing === 'next' ? s.next : s.missing === 'first' ? s.first : s.difference;
}

function genOptions(correct, magnitude) {
  const opts = new Set([correct]);
  const offs = [magnitude, -magnitude, 10, -10, 100, -100, magnitude * 2, -magnitude * 2];
  for (const off of offs) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c > 0 && c <= 100000) opts.add(c);
  }
  while (opts.size < 4) opts.add(Math.max(1, correct + randInt(-500, 500)));
  return [...opts].sort(() => Math.random() - 0.5);
}

export default function SequenceBuilder({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [options, setOptions]     = useState([]);
  const [selected, setSelected]   = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = () => {
    const s       = genRound();
    const correct = correctFor(s);
    const magnitude = s.missing === 'difference' ? s.difference : Math.max(s.difference, 100);
    setSetup(s);
    setOptions(genOptions(correct, magnitude));
    setSelected(null);
    setConfirmed(false);
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const correct   = correctFor(setup);
  const isCorrect = selected === correct;

  const handleConfirm = () => {
    if (!selected || confirmed) return;
    setConfirmed(true);
    isCorrect ? (sounds.correct(), setScore(s => s + 1)) : sounds.wrong();
  };
  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { onComplete?.(score); return; }
    setRound(next); newRound();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.78rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Round {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction">Find the missing number!</p>

      {/* ── Diagram ── */}
      <SequenceDiagram
        first={setup.first}
        difference={setup.difference}
        next={setup.next}
        missing={setup.missing}
        format={formatIndian}
        animated
      />

      {/* ── Options ── */}
      <div className="options-grid">
        {options.map(opt => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === correct) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) cls += ' selected';
          return (
            <button key={opt} className={cls} onClick={() => !confirmed && setSelected(opt)}>
              {formatIndian(opt)}
            </button>
          );
        })}
      </div>

      {/* ── Action — always at bottom ── */}
      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleConfirm} disabled={!selected} style={{ width: '100%' }}>
            Check Answer ✓
          </Button>
        ) : (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isCorrect ? '🎉 Correct! First Term + Common Difference = Next Term!' : `❌ Answer: ${formatIndian(correct)}`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish ⭐' : 'Next Round →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
