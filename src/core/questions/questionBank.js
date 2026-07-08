// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds
// Topic: Whole Numbers up to 100,000 — Place Value, Number Patterns & Sequences
import { BADGES } from '../../config/worlds.config.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ── Indian place-value comma formatting (e.g. 84325 -> "84,325", 100000 -> "1,00,000") ──
export function formatIndian(num) {
  const n = Math.round(num);
  const sign = n < 0 ? '-' : '';
  const numStr = Math.abs(n).toString();
  if (numStr.length <= 3) return sign + numStr;
  const last3 = numStr.slice(-3);
  const rest = numStr.slice(0, -3);
  const restFormatted = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return sign + restFormatted + ',' + last3;
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// ── Generic distractor generator — meaningful near-miss offsets ──
function numericDistractors(correct, { min = 0, max = 100000, offsets } = {}) {
  const opts = new Set([correct]);
  const offs = shuffleArray(offsets && offsets.length ? offsets : [1, -1, 10, -10, 100, -100, 1000, -1000]);
  for (const off of offs) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c >= min && c <= max && c !== correct) opts.add(c);
  }
  while (opts.size < 4) {
    const c = randInt(min, max);
    if (c !== correct) opts.add(c);
  }
  return shuffleArray([...opts]).slice(0, 4);
}

const englishNames = ['Emma', 'James', 'Oliver', 'Sophie', 'Lucas', 'Mia', 'Noah',
  'Ava', 'Ethan', 'Grace', 'Henry', 'Lily', 'Jack', 'Chloe', 'Ryan', 'Ella'];
const femaleNames = ['Emma', 'Sophie', 'Mia', 'Ava', 'Grace', 'Lily', 'Chloe', 'Ella'];
function pronoun(name) { return femaleNames.includes(name) ? 'she' : 'he'; }

const growthContexts = [
  { unit: 'stickers', per: 'week',  emoji: '⭐' },
  { unit: 'steps',    per: 'day',   emoji: '👟' },
  { unit: 'runs',     per: 'match', emoji: '🏏' },
  { unit: 'points',   per: 'level', emoji: '🎮' },
  { unit: 'saplings', per: 'year',  emoji: '🌳' },
  { unit: 'pages',    per: 'day',   emoji: '📚' },
  { unit: 'coins',    per: 'week',  emoji: '🪙' },
];

const PLACE_NAMES  = ['Ten Thousands', 'Thousands', 'Hundreds', 'Tens', 'Ones'];
const PLACE_VALUES = [10000, 1000, 100, 10, 1];

function genFiveDigitNumber() {
  const d0 = randInt(1, 9); // ten-thousands (no leading zero)
  const d1 = randInt(0, 9);
  const d2 = randInt(0, 9);
  const d3 = randInt(0, 9);
  const d4 = randInt(0, 9);
  const digits = [d0, d1, d2, d3, d4];
  const num = digits.reduce((sum, d, i) => sum + d * PLACE_VALUES[i], 0);
  return { num, digits };
}

// ── Q1: Sequence relation diagram — First Term + Common Difference = Next Term ──
function genSeqRelation(diff) {
  let first, difference;
  if (diff === 1)      { first = randInt(10, 900);      difference = randInt(5, 90); }
  else if (diff === 2) { first = randInt(500, 9000);    difference = randInt(50, 900); }
  else                 { first = randInt(1000, 90000);  difference = randInt(100, 5000); }
  let next = first + difference;
  if (next > 100000) { next = 100000; difference = next - first; }
  return { first, difference, next };
}

function genQ1(id, diff) {
  const { first, difference, next } = genSeqRelation(diff);
  const missing = pick(['next', 'first', 'difference']);
  const correctAnswer = missing === 'next' ? next : missing === 'first' ? first : difference;
  const magnitude = missing === 'difference' ? difference : Math.max(difference, 10);
  return {
    id, type: 'sequence_relation_diagram', world: 0, difficulty: diff,
    first, difference, next, missingSlot: missing,
    questionText: 'Look at the pattern diagram. What is the missing number?',
    visual: 'groups',
    hint1: 'First Term + Common Difference = Next Term.',
    hint2: missing === 'next'
      ? `Add ${formatIndian(first)} and ${formatIndian(difference)}.`
      : missing === 'first'
        ? `Subtract ${formatIndian(difference)} from ${formatIndian(next)}.`
        : `Subtract ${formatIndian(first)} from ${formatIndian(next)}.`,
    explanation: `${formatIndian(first)} + ${formatIndian(difference)} = ${formatIndian(next)}.`,
    options: numericDistractors(correctAnswer, {
      min: 0, max: 100000,
      offsets: [magnitude, -magnitude, 10, -10, 100, -100, magnitude * 2, -magnitude * 2],
    }),
    correctAnswer,
  };
}

// ── Q2: Place value blocks — value of the digit in a highlighted place ──
function genQ2(id, diff) {
  const { num, digits } = genFiveDigitNumber();
  const placeIdx = diff === 1 ? pick([3, 4]) : diff === 2 ? pick([1, 2]) : pick([0, 1]);
  const digitValue = digits[placeIdx] * PLACE_VALUES[placeIdx];
  const distractorOffsets = [];
  [placeIdx - 1, placeIdx + 1, placeIdx - 2, placeIdx + 2].forEach(i => {
    if (i >= 0 && i < 5) distractorOffsets.push(digits[placeIdx] * PLACE_VALUES[i] - digitValue);
  });
  return {
    id, type: 'place_value_blocks', world: 0, difficulty: diff,
    num, digits, highlightIndex: placeIdx, missingSlot: 'total',
    questionText: `In the number ${formatIndian(num)}, what is the value of the digit in the ${PLACE_NAMES[placeIdx]} place?`,
    visual: 'picture',
    hint1: `Find the digit sitting in the ${PLACE_NAMES[placeIdx]} place.`,
    hint2: `Multiply that digit by ${formatIndian(PLACE_VALUES[placeIdx])}.`,
    explanation: `The digit in the ${PLACE_NAMES[placeIdx]} place is ${digits[placeIdx]}, so its value is ${digits[placeIdx]} × ${formatIndian(PLACE_VALUES[placeIdx])} = ${formatIndian(digitValue)}.`,
    options: numericDistractors(digitValue, { min: 0, max: 90000, offsets: distractorOffsets.length ? distractorOffsets : [10, -10, 100, -100] }),
    correctAnswer: digitValue,
  };
}

// ── Q3: Compare two whole numbers ──
function genCompareNumbers(diff) {
  let a, b;
  if (diff === 1) { a = randInt(100, 9999); b = randInt(100, 9999); }
  else if (diff === 2) { a = randInt(1000, 99999); b = randInt(1000, 99999); }
  else {
    const base = randInt(1000, 9985);
    a = base + randInt(0, 9);
    b = base + randInt(0, 9);
  }
  if (Math.random() < 0.12) b = a; // occasional equality case
  return { a, b };
}

function genQ3(id, diff) {
  const { a, b } = genCompareNumbers(diff);
  const symbol = a < b ? '<' : a > b ? '>' : '=';
  return {
    id, type: 'compare_numbers', world: 0, difficulty: diff,
    a, b, missingSlot: 'none',
    questionText: `${formatIndian(a)}  ___  ${formatIndian(b)}`,
    visual: 'sentence',
    hint1: 'Compare the digits starting from the highest place value (leftmost digit).',
    hint2: 'If the leading digits match, compare the next digit to the right.',
    explanation: `${formatIndian(a)} ${symbol} ${formatIndian(b)}.`,
    options: ['<', '>', '='],
    correctAnswer: symbol,
  };
}

// ── Q4: Word problem — growth pattern (arithmetic sequence in context) ──
function genQ4(id, diff) {
  const name = pick(englishNames);
  const c = pick(growthContexts);
  let start, step, periods;
  if (diff === 1)      { start = randInt(500, 5000);   step = pick([100, 200, 500]);        periods = 3; }
  else if (diff === 2) { start = randInt(2000, 20000); step = pick([500, 1000, 1500, 2000]); periods = 4; }
  else                 { start = randInt(5000, 40000); step = pick([2000, 2500, 5000]);      periods = 5; }
  const total = start + step * periods;
  const terms = Array.from({ length: periods + 1 }, (_, i) => start + step * i);
  return {
    id, type: 'word_problem_growth', world: 0, difficulty: diff,
    terms, blankIndex: terms.length - 1, missingSlot: 'total',
    questionText: `${name} starts with ${formatIndian(start)} ${c.unit} ${c.emoji}. Every ${c.per}, ${pronoun(name)} collects ${formatIndian(step)} more ${c.unit}. How many ${c.unit} will ${pronoun(name)} have in total after ${periods} ${c.per}s?`,
    visual: 'sequence',
    hint1: `Add ${formatIndian(step)} for every ${c.per}.`,
    hint2: `Try adding ${formatIndian(step)} to ${formatIndian(start)}, ${periods} times.`,
    explanation: `${formatIndian(start)} + (${formatIndian(step)} × ${periods}) = ${formatIndian(total)}.`,
    options: numericDistractors(total, { min: 0, max: 100000, offsets: [step, -step, step * 2, -step * 2, 100, -100] }),
    correctAnswer: total,
  };
}

// ── Q5: Expanded form → standard number ──
function genQ5(id, diff) {
  let digits;
  if (diff === 1) {
    digits = [0, 0, randInt(1, 9), randInt(0, 9), randInt(0, 9)];
  } else {
    const f = genFiveDigitNumber();
    digits = f.digits;
  }
  const components = digits.map((d, i) => d * PLACE_VALUES[i]).filter(v => v > 0);
  const total = components.reduce((a, b) => a + b, 0);
  const expandedStr = components.map(formatIndian).join(' + ');
  return {
    id, type: 'expanded_form', world: 0, difficulty: diff,
    digits, missingSlot: 'total',
    questionText: `${expandedStr} = ___`,
    visual: 'sentence',
    hint1: 'Add all the place-value parts together.',
    hint2: 'Start by adding the biggest place value first.',
    explanation: `${expandedStr} = ${formatIndian(total)}.`,
    options: numericDistractors(total, { min: 0, max: 100000, offsets: [10, -10, 100, -100, 1000, -1000, 10000, -10000] }),
    correctAnswer: total,
  };
}

// ── Q6: True / False — rounding ──
function roundTo(num, base) { return Math.round(num / base) * base; }

function genQ6(id, diff) {
  const num = randInt(1000, 99999);
  const base = diff === 1 ? 10 : diff === 2 ? 100 : pick([1000, 10000]);
  const baseName = formatIndian(base);
  const correctRounded = roundTo(num, base);
  const isTrue = Math.random() > 0.5;
  const shownRounded = isTrue ? correctRounded : correctRounded + (Math.random() > 0.5 ? base : -base);
  return {
    id, type: 'true_false_rounding', world: 0, difficulty: diff,
    num, base, missingSlot: 'none',
    questionText: `True or False: ${formatIndian(num)} rounded to the nearest ${baseName} is ${formatIndian(shownRounded)}.`,
    visual: 'sentence',
    hint1: `Look at the digit right after the ${baseName}s place to decide whether to round up or down.`,
    hint2: `${formatIndian(num)} rounded to the nearest ${baseName} is actually ${formatIndian(correctRounded)}.`,
    explanation: `${formatIndian(num)} rounded to the nearest ${baseName} is ${formatIndian(correctRounded)}, so the statement is ${isTrue ? 'True ✓' : 'False ✗'}.`,
    options: ['True', 'False'],
    correctAnswer: isTrue ? 'True' : 'False',
  };
}

// ── Q7: Pattern match — which sequence follows the given rule? ──
function genQ7(id, diff) {
  const step = diff === 1 ? pick([10, 50, 100]) : diff === 2 ? pick([200, 500, 1000]) : pick([1000, 2000, 5000]);
  const start = randInt(0, 100000 - step * 3);
  const correctTerms = [0, 1, 2, 3].map(i => start + step * i);

  const makeWrong = () => {
    const wrongStep = Math.random() > 0.5 ? step + pick([10, 50, 100, 500, 1000]) : Math.max(1, step - pick([10, 50, 100, 500]));
    const wrongStart = Math.random() > 0.5 ? start : start + pick([10, 100, 500, 1000]);
    return [0, 1, 2, 3].map(i => wrongStart + wrongStep * i);
  };

  const seen = new Set([correctTerms.join('_')]);
  const distractors = [];
  let guard = 0;
  while (distractors.length < 3 && guard < 30) {
    guard++;
    const w = makeWrong();
    const key = w.join('_');
    if (!seen.has(key) && w.every(v => v >= 0 && v <= 100000)) {
      seen.add(key);
      distractors.push(w);
    }
  }
  while (distractors.length < 3) {
    distractors.push([0, 1, 2, 3].map(i => Math.max(0, start + (step + 50 * (distractors.length + 1)) * i)));
  }

  const allOptions = shuffleArray([correctTerms, ...distractors]);
  const optionKeys = allOptions.map(o => o.join('_'));
  const correctKey = correctTerms.join('_');

  return {
    id, type: 'pattern_match', world: 0, difficulty: diff,
    missingSlot: 'none',
    questionText: `Which pattern starts at ${formatIndian(start)} and adds ${formatIndian(step)} each time?`,
    visual: 'pattern_options',
    optionsData: allOptions,
    hint1: 'Check the first number in each pattern.',
    hint2: `Find the difference between the first two numbers — it should be ${formatIndian(step)}.`,
    explanation: `The pattern ${correctTerms.map(formatIndian).join(', ')} starts at ${formatIndian(start)} and adds ${formatIndian(step)} every time.`,
    options: optionKeys,
    correctAnswer: correctKey,
  };
}

// ── Q8: Find the common difference (the rule) of a sequence ──
function genQ8(id, diff) {
  const step = diff === 1 ? pick([10, 20, 50]) : diff === 2 ? pick([100, 200, 500, 1000]) : pick([1000, 2500, 5000]);
  const start = randInt(0, 100000 - step * 4);
  const terms = [0, 1, 2, 3, 4].map(i => start + step * i);
  const near = Math.max(10, Math.round(step / 2));
  return {
    id, type: 'find_common_difference', world: 0, difficulty: diff,
    terms, step, missingSlot: 'difference',
    questionText: `Look at the pattern: ${terms.map(formatIndian).join(', ')}. What is the common difference?`,
    visual: 'sentence',
    hint1: 'Subtract the first number from the second number.',
    hint2: `Check that the same difference works between every pair of numbers.`,
    explanation: `Each number increases by ${formatIndian(step)}, so the common difference is ${formatIndian(step)}.`,
    options: numericDistractors(step, { min: 1, max: step * 4 + 100, offsets: [near, -near, step * 2, -Math.round(step / 2), 10, -10] }),
    correctAnswer: step,
  };
}

// ── Q9: Extension — find the Nth term of a larger pattern ──
function genQ9(id, diff) {
  const step = diff === 1 ? pick([100, 200]) : diff === 2 ? pick([500, 1000, 2000]) : pick([2000, 5000, 10000]);
  const n = diff === 1 ? 4 : diff === 2 ? 6 : 8;
  const start = randInt(0, Math.max(0, 100000 - step * (n - 1)));
  const correctAnswer = start + step * (n - 1);
  return {
    id, type: 'large_number_nth_term', world: 0, difficulty: diff,
    start, step, n, missingSlot: 'total',
    questionText: `A pattern starts at ${formatIndian(start)} and increases by ${formatIndian(step)} each time. What is the ${ordinal(n)} number in the pattern?`,
    visual: 'sentence',
    hint1: `The 1st number in the pattern is ${formatIndian(start)}.`,
    hint2: `Add ${formatIndian(step)}, ${n - 1} times, to ${formatIndian(start)}.`,
    explanation: `${formatIndian(start)} + (${formatIndian(step)} × ${n - 1}) = ${formatIndian(correctAnswer)}.`,
    options: numericDistractors(correctAnswer, { min: 0, max: 100000, offsets: [step, -step, step * 2, -step * 2, 100, -100, 1000, -1000] }),
    correctAnswer,
  };
}

// ── Q10: Successor / predecessor ──
function genQ10(id, diff) {
  const askSuccessor = Math.random() > 0.5;
  let num;
  if (diff === 1) num = randInt(10, 9998);
  else if (diff === 2) num = randInt(1000, 99998);
  else num = pick([99999, 99998, 99997, randInt(90000, 99999)]);
  const correctAnswer = askSuccessor ? num + 1 : num - 1;
  let explanation = askSuccessor
    ? `The successor of ${formatIndian(num)} is ${formatIndian(num)} + 1 = ${formatIndian(correctAnswer)}.`
    : `The predecessor of ${formatIndian(num)} is ${formatIndian(num)} − 1 = ${formatIndian(correctAnswer)}.`;
  if (askSuccessor && num === 99999) explanation += ' That is 1,00,000 — one Lakh!';
  return {
    id, type: 'successor_predecessor', world: 0, difficulty: diff,
    num, askSuccessor, missingSlot: 'total',
    questionText: askSuccessor
      ? `What is the successor (the number that comes right after) of ${formatIndian(num)}?`
      : `What is the predecessor (the number that comes right before) of ${formatIndian(num)}?`,
    visual: 'sentence',
    hint1: askSuccessor ? 'The successor of a number is 1 more than that number.' : 'The predecessor of a number is 1 less than that number.',
    hint2: askSuccessor ? `Add 1 to ${formatIndian(num)}.` : `Subtract 1 from ${formatIndian(num)}.`,
    explanation,
    options: numericDistractors(correctAnswer, { min: 0, max: 100000, offsets: [1, -1, 2, -2, 10, -10] }),
    correctAnswer,
  };
}

const DISTRIBUTION = [
  ['sequence_relation_diagram', genQ1,  [5, 3, 2]],
  ['place_value_blocks',        genQ2,  [4, 4, 2]],
  ['compare_numbers',           genQ3,  [5, 3, 2]],
  ['word_problem_growth',       genQ4,  [3, 4, 3]],
  ['expanded_form',             genQ5,  [4, 3, 3]],
  ['true_false_rounding',       genQ6,  [5, 3, 2]],
  ['pattern_match',             genQ7,  [4, 4, 2]],
  ['find_common_difference',    genQ8,  [3, 4, 3]],
  ['large_number_nth_term',     genQ9,  [3, 4, 3]],
  ['successor_predecessor',     genQ10, [3, 4, 3]],
];

export function generateSessionQuestions() {
  let all = [];
  let counter = 1;
  for (const [type, genFn, [e, m, h]] of DISTRIBUTION) {
    for (let i = 0; i < e; i++) all.push(genFn(`${type}_${counter++}`, 1));
    for (let i = 0; i < m; i++) all.push(genFn(`${type}_${counter++}`, 2));
    for (let i = 0; i < h; i++) all.push(genFn(`${type}_${counter++}`, 3));
  }
  all = shuffleArray(all);
  all.forEach((q, idx) => { q.world = Math.floor(idx / 10); });
  return all;
}

export const BADGE_TESTS = {
  first_answer:           (s) => s.totalScore > 0,
  hot_streak:             (s) => s.maxStreak >= 5,
  pattern_star:           (s) => s.simulateDone,
  number_master:          (s) => s.totalQuestions > 0 && s.totalScore / s.totalQuestions >= 0.8,
  perfect_pattern:        (s) => s.worldResults.some(w => w && w.correct === w.total),
  boss_slayer:            (s) => s.bossWon,
  full_journey:           (s) => s.reflectDone,
};

export function checkBadges(sessionState) {
  return BADGES.filter(b => (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry, streak }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true; // direct phase/world switching is allowed throughout
}
