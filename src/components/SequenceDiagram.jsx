// src/components/SequenceDiagram.jsx
// Topic-adapted equivalent of reference's EqualGroupsDiagram.jsx
// Same SVG layout & prop-contract shape, relabelled for number patterns/sequences:
// First Term + Common Difference = Next Term

function fitSize(str) {
  const len = String(str).length;
  if (len <= 3) return '1.5rem';
  if (len <= 5) return '1.22rem';
  if (len <= 7) return '1.02rem';
  return '0.86rem';
}

export default function SequenceDiagram({ first, difference, next, missing = 'none', animated = false, format = (v) => v }) {
  const isMissing = (slot) => missing === slot;
  const display = (val, slot) => isMissing(slot) ? '?' : format(val);
  const fillFor = (slot) => isMissing(slot) ? '#FFF9C4' : (slot === 'next' ? '#4A90D9' : '#FF8A50');
  const strokeFor = (slot) => isMissing(slot) ? '#FFB300' : (slot === 'next' ? '#2E5C8A' : '#E65C00');
  const dashFor = (slot) => isMissing(slot) ? '6 4' : 'none';

  return (
    <svg
      viewBox="0 0 320 260"
      className={`sequence-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label={`Sequence diagram: ${first} plus ${difference} equals ${next}`}
    >
      {/* Branch lines */}
      <line x1="160" y1="89" x2="86"  y2="158" stroke="#9B8AC4" strokeWidth="3" />
      <line x1="160" y1="89" x2="234" y2="158" stroke="#9B8AC4" strokeWidth="3" />

      {/* Next Term — top circle */}
      <circle cx="160" cy="58" r="52" fill={fillFor('next')} stroke={strokeFor('next')}
        strokeWidth="3" strokeDasharray={dashFor('next')} />
      <text x="160" y="66" textAnchor="middle" className="diagram-num" style={{ fontSize: fitSize(display(next, 'next')) }}>{display(next, 'next')}</text>
      <text x="160" y="22" textAnchor="middle" className="diagram-label">Next Term</text>

      {/* First Term — bottom-left */}
      <circle cx="86" cy="190" r="44" fill={fillFor('first')} stroke={strokeFor('first')}
        strokeWidth="3" strokeDasharray={dashFor('first')} />
      <text x="86" y="198" textAnchor="middle" className="diagram-num" style={{ fontSize: fitSize(display(first, 'first')) }}>{display(first, 'first')}</text>
      <text x="86" y="240" textAnchor="middle" className="diagram-label">First Term</text>

      {/* Common Difference — bottom-right */}
      <circle cx="234" cy="190" r="44" fill={fillFor('difference')} stroke={strokeFor('difference')}
        strokeWidth="3" strokeDasharray={dashFor('difference')} />
      <text x="234" y="198" textAnchor="middle" className="diagram-num" style={{ fontSize: fitSize(display(difference, 'difference')) }}>{display(difference, 'difference')}</text>
      <text x="234" y="234" textAnchor="middle" className="diagram-label">Common Diff.</text>
    </svg>
  );
}
