// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag. Every string here MUST exactly match the on-screen
// text shown in UI components (1:1 parity) and the `phrases` array
// in scripts/generate_audio.js, so audioMap.js lookups succeed.

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's explore whole numbers, place value, and patterns!")];
}

// ─── WONDER ──────────────────────────────────────────────────────────────
// Narrates the EXACT question + subtext shown on screen (built from the
// WONDER_QUESTIONS entry itself) so audio/visual text can never drift apart.
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${wonder.question}`),
    think(wonder.subtext),
  ];
}

// ─── STORY — "Maya's Number Mystery" ──────────────────────────────────────
export const storyNarrations = {
  wholeNumbers: [
    say("Maya's class is raising money for a new playground. On the fundraising board, she reads a big number: forty-five thousand, two hundred and thirty-six coins collected so far! Maya wonders... what does each digit in this big number actually mean?"),
    say("Every digit has its own special place — Ones, Tens, Hundreds, Thousands, and Ten Thousands! The four is in the Ten Thousands place, worth forty thousand. The five is in the Thousands place, worth five thousand. Place value tells us the real value of every digit!"),
    say("Every week the class saves more, following a pattern: forty-five thousand two thirty-six, then forty-seven thousand two thirty-six, then forty-nine thousand two thirty-six. Maya noticed something exciting: each week, the number grows by exactly two thousand! That's a number pattern — a sequence with a rule!"),
    celebrate("With place value and patterns, Maya can read, compare, and predict numbers all the way up to one lakh! Now she can spot number patterns everywhere! Are you ready to explore whole numbers, place value, and patterns too?"),
  ],
};

// ─── SIMULATE ────────────────────────────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Station one — Place Value Builder! Tap each place to reveal its value, then add them all up to find the total number. Let's go!")],
  [say("Station two — Sequence Builder! Look at the pattern diagram. Find the missing number using First Term plus Common Difference equals Next Term. Look carefully!")],
  [say("Final station — Pattern Sentence! You will see a number pattern with one blank. Use the number pad to fill it in. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

// ─── PLAY ─────────────────────────────────────────────────────────────────
export const CORRECT_NARRATIONS = [
  cheer("Excellent! You've got it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Look carefully at the place value or pattern."),
  think("Almost! Check the digits and the pattern rule carefully and try again."),
];

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Number Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Number Trophy is yours!")];
}
