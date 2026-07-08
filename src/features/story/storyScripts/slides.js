// src/features/story/storyScripts/slides.js
//
// All 4 story slides for "Maya's Number Mystery".
// Illustrations are imported directly from src/assets/story/ by StoryPhase.jsx.

export const STORY_SLIDES = [
  {
    title: "Maya's Number Mystery 🔢",
    text: "Maya's class is raising money for a new playground. On the fundraising board, she reads a big number: 45,236 coins collected so far! Maya wonders... what does each digit in this big number actually mean?",
    highlight: "🤔  45,236 — what does each digit stand for?",
    answer: null,
    narrationIdx: 0,
    img : '/assets/story/1.png'
  },
  {
    title: 'Place Value! 🏠',
    text: "Every digit has its own special place — Ones, Tens, Hundreds, Thousands, and Ten Thousands! In 45,236: the 4 is in the Ten Thousands place (worth 40,000), the 5 is in the Thousands place (worth 5,000), and so on. Place value tells us the real value of every digit!",
    highlight: '🏠  Value = Digit × Place!',
    answer: null,
    narrationIdx: 1,
    img : '/assets/story/2.png'
  },
  {
    title: 'The Pattern Secret 🔁',
    text: 'Every week the class saves more, following a pattern: 45,236 → 47,236 → 49,236 → 51,236 … Maya noticed something exciting: "Each week, the number grows by exactly 2,000!" That\'s a number pattern — a sequence with a rule!',
    highlight: '🔁  Rule: add 2,000 each time!',
    answer: 'Remember: find the difference between two terms to discover the rule!',
    narrationIdx: 2,
    img : '/assets/story/3.png'
  },
  {
    title: "Let's Explore Numbers! 🚀",
    text: "With place value and patterns, Maya can read, compare, and predict numbers all the way up to 1,00,000! \"Now I can spot number patterns everywhere!\" she said. Are you ready to explore whole numbers, place value, and patterns too?",
    highlight: '🚀  Whole Numbers, Patterns & Sequences — here we come!',
    answer: null,
    narrationIdx: 3,
    img : '/assets/story/4.png'
  },
];
