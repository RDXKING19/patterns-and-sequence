// src/features/simulate/simulations/PlaceValueBuilder.jsx
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';
import { formatIndian } from '../../../core/questions/questionBank.js';

const ROUNDS = 3;
const PLACE_NAMES_ALL = ['Ten Thousands', 'Thousands', 'Hundreds', 'Tens', 'Ones'];
const PLACE_ABBR_ALL  = ['T.Th', 'Th', 'H', 'T', 'O'];
const PLACE_VALUES_ALL = [10000, 1000, 100, 10, 1];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genRound() {
  const numDigits = randInt(3, 5);
  const digits = [randInt(1, 9)];
  for (let i = 1; i < numDigits; i++) digits.push(randInt(0, 9));
  const placeValues = PLACE_VALUES_ALL.slice(5 - numDigits);
  const placeNames  = PLACE_NAMES_ALL.slice(5 - numDigits);
  const placeAbbr   = PLACE_ABBR_ALL.slice(5 - numDigits);
  const total = digits.reduce((sum, d, i) => sum + d * placeValues[i], 0);
  return { digits, placeValues, placeNames, placeAbbr, total, numDigits };
}

function genOptions(total, placeValues) {
  const opts = new Set([total]);
  const offs = [1, -1, 10, -10, 100, -100, placeValues[0], -placeValues[0]];
  for (const off of offs) {
    if (opts.size >= 4) break;
    const c = total + off;
    if (c > 0 && c !== total) opts.add(c);
  }
  while (opts.size < 4) opts.add(Math.max(1, total + randInt(4, 50)));
  return [...opts].sort(() => Math.random() - 0.5);
}

export default function PlaceValueBuilder({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [filled, setFilled]       = useState(0);
  const [options, setOptions]     = useState([]);
  const [selected, setSelected]   = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const newRound = () => {
    const s = genRound();
    setSetup(s); setFilled(0); setSelected(null); setConfirmed(false);
    setOptions(genOptions(s.total, s.placeValues));
  };
  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const allFilled = filled >= setup.numDigits;
  const isCorrect = selected === setup.total;

  const tapPlace = (i) => {
    if (i === filled) { sounds.click(); setFilled(f => f + 1); }
  };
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
    /* Full-height flex column — action area is always at the bottom */
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        fontSize: '0.78rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Round {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      {/* ── Instruction ── */}
      <p className="sim-instruction">
        {allFilled ? 'What total number is formed?' : 'Tap each place, left to right, to reveal its value!'}
      </p>

      {/* ── Place-value cards ── */}
      <div className="basket-row">
        {Array.from({ length: setup.numDigits }).map((_, i) => (
          <div key={i} className={`basket-item${i < filled ? ' filled' : ''}`} onClick={() => tapPlace(i)}>
            <div className="basket-icon">{i < filled ? formatIndian(setup.digits[i] * setup.placeValues[i]) : '?'}</div>
            <div className="basket-count">{setup.placeAbbr[i]}</div>
          </div>
        ))}
      </div>

      {/* ── Post-fill content (pushes to bottom when present) ── */}
      {allFilled && (
        <>
          <div className="running-sentence">
            {setup.digits.map((d, i) => formatIndian(d * setup.placeValues[i])).join(' + ')} = ?
          </div>

          <div className="options-grid">
            {options.map(opt => {
              let cls = 'option-btn';
              if (confirmed) {
                if (opt === setup.total) cls += ' correct';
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
        </>
      )}

      {/* ── Action area — always sticks to bottom ── */}
      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {allFilled && !confirmed && (
          <Button variant="primary" size="sm" onClick={handleConfirm} disabled={!selected} style={{ width: '100%' }}>
            Check Answer ✓
          </Button>
        )}
        {confirmed && (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isCorrect ? '🎉 Correct! Adding place values gives the total number!' : `❌ Answer: ${formatIndian(setup.total)}`}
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
