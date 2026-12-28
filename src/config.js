/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Settings a person may want to change. Nothing here is a rule of the game.
export const VERSION = '0.2.0';
export const CHECKPOINT = 'quay-2';       // spoiler-free path id for the continuation prompt
export const HOLD_DAYS = 2;               // gap before a clean solve can count as "held"
export const WATCH = { short: { n: 3, min: 18 }, full: { n: 5, min: 35 } };
// Exam ranges come from the current published guides and can be edited when the semester's rules change.
export const EXAMS = {
  1: { name: 'First range', note: '§§1.2–3.2' }, 2: { name: 'Second range', note: '§§3.3–3.10' },
  3: { name: 'Third range', note: '§§3.11–4.8' }, F: { name: 'Final only', note: '§§5.1–5.6' },
};
