// src/features/simulate/simulations/PatternSentence.jsx
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import NumberPad from '../../../components/NumberPad.jsx';
import { sounds } from '../../../utils/audio.js';
import { formatIndian } from '../../../core/questions/questionBank.js';

const ROUNDS = 3;
const STEP_CHOICES = [10, 50, 100, 500, 1000, 2000, 5000];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function genRound() {
  const step = pick(STEP_CHOICES);
  const start = randInt(0, Math.max(0, 100000 - step * 4));
  const terms = [0, 1, 2, 3, 4].map(i => start + step * i);
  const blankIndex = randInt(0, 4);
  return { terms, step, blankIndex, answer: terms[blankIndex] };
}

export default function PatternSentence({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [value, setValue]         = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = () => { setSetup(genRound()); setValue(''); setConfirmed(false); };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const isCorrect = Number(value) === setup.answer;

  const handleSubmit = () => {
    if (!value || confirmed) return;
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

      <p className="sim-instruction">Fill in the missing number in the pattern!</p>

      {/* ── Sequence ── */}
      <div className="number-sentence">
        {setup.terms.map((t, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="ns-op">→</span>}
            {i === setup.blankIndex
              ? <span className="ns-blank">{value || '?'}</span>
              : <span className="ns-num">{formatIndian(t)}</span>}
          </React.Fragment>
        ))}
      </div>

      {/* ── Number pad (hidden after confirm) ── */}
      {!confirmed && <NumberPad value={value} onChange={setValue} onSubmit={handleSubmit} />}

      {/* ── Action — always at bottom ── */}
      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={!value} style={{ width: '100%' }}>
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
              {isCorrect ? '🎉 Correct! You found the missing number in the pattern!' : `❌ Answer: ${formatIndian(setup.answer)}`}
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
