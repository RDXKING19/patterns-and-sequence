// src/components/PlaceValueBlocks.jsx
// Topic-adapted equivalent of reference's ArrayGrid.jsx
// Shows a 5-digit number split into its place-value columns; the target
// column can be hidden as '?' so the learner supplies its value.

const PLACE_LABELS = [['Ten', 'Thousands'], ['Thousands'], ['Hundreds'], ['Tens'], ['Ones']];

export default function PlaceValueBlocks({ digits, highlightIndex = -1, compact = false }) {
  return (
    <div className={`pv-blocks${compact ? ' compact' : ''}`} role="img"
      aria-label={`Place value blocks for the digits ${digits.join(', ')}`}>
      {digits.map((d, i) => {
        const isHidden = i === highlightIndex;
        return (
          <div key={i} className={`pv-block${isHidden ? ' missing' : ''}`}>
            <div className="pv-block-value">{isHidden ? '?' : d}</div>
            <div className="pv-block-label">
              {PLACE_LABELS[i].map((line, li) => <span key={li}>{line}</span>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
