// src/features/play/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import SequenceDiagram from '../../components/SequenceDiagram.jsx';
import PlaceValueBlocks from '../../components/PlaceValueBlocks.jsx';
import SequenceTrack from '../../components/SequenceTrack.jsx';
import { formatIndian } from '../../core/questions/questionBank.js';

function PatternMatchOption({ termsStr, onClick, cls }) {
  const terms = termsStr.split('_').map(Number);
  return (
    <button className={`array-match-btn${cls ? ' ' + cls : ''}`} onClick={onClick}>
      <SequenceTrack terms={terms} format={formatIndian} compact />
      <span className="array-match-label">Rule: +{formatIndian(terms[1] - terms[0])}</span>
    </button>
  );
}

/**
 * Renders a single question card with topic badge, visual aid,
 * question text, option grid, optional hint, and mascot row.
 */
export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const { type, questionText, visual, options, correctAnswer, explanation,
    first, difference, next, digits, highlightIndex, terms, blankIndex, missingSlot } = question;

  const topicLabel = type.replace(/_/g, ' ');

  return (
    <div className="question-card glass-card">
      {/* Topic badge */}
      <div className="topic-badge" style={{ borderColor: `${worldAccent}66`, color: worldAccent }}>
        {topicLabel}
      </div>

      {/* Question text */}
      <p className="question-text">{questionText}</p>

      {/* Visual aid */}
      {visual === 'groups' && (
        <div className="question-visual">
          <SequenceDiagram first={first} difference={difference} next={next}
            missing={missingSlot || 'none'} format={formatIndian} animated />
        </div>
      )}
      {visual === 'picture' && (
        <div className="question-visual">
          <PlaceValueBlocks digits={digits} highlightIndex={highlightIndex} />
        </div>
      )}
      {visual === 'sequence' && (
        <div className="question-visual">
          <SequenceTrack terms={terms} blankIndex={blankIndex} format={formatIndian} />
        </div>
      )}

      {/* Hint */}
      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      {/* Options */}
      {type === 'pattern_match' ? (
        <div className="array-match-options">
          {options.map((opt) => {
            let cls = '';
            if (confirmed) {
              if (opt === correctAnswer) cls = 'correct';
              else if (opt === selected) cls = 'wrong';
              else cls = 'disabled';
            } else if (selected === opt) cls = 'selected';
            return (
              <PatternMatchOption key={opt} termsStr={opt} cls={cls} onClick={() => !confirmed && onSelect(opt)} />
            );
          })}
        </div>
      ) : (
        <div className="options-grid">
          {options.map((opt) => {
            let cls = 'option-btn';
            if (confirmed) {
              if (opt === correctAnswer) cls += ' correct';
              else if (opt === selected) cls += ' wrong';
              else cls += ' disabled';
            } else if (selected === opt) {
              cls += ' selected';
            }
            const label = typeof opt === 'number' ? formatIndian(opt) : opt;
            return (
              <button key={opt} className={cls} onClick={() => onSelect(opt)} disabled={confirmed}>
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation shown after confirmation */}
      {confirmed && explanation && (
        <div style={{
          marginTop: 14,
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9rem',
          color: 'rgba(255,255,255,0.8)',
        }}>
          💡 {explanation}
        </div>
      )}

      {/* Mascot */}
      <div className="mascot-container" style={{ marginTop: 16 }}>
        <span className="mascot" aria-hidden="true">🐣</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? "Brilliant! You got it! 🎉"
              : "Keep trying! You'll get it! 💪"
            : "Take it step by step…"}
        </div>
      </div>
    </div>
  );
}
