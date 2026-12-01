/**
 * Everybody Wants The Outcome — ~120s YouTube cut
 * Captions = narration. No 8-year scene.
 */

export const CAPTIONS = [
  // Scene 1 — Opening
  { at: 2.0, until: 5.2, text: 'Every trading day begins the same way.' },
  { at: 5.8, until: 7.6, text: 'The bell rings.' },
  { at: 8.2, until: 10.8, text: 'The game begins.' },

  // Scene 2 — Edge
  { at: 12.0, until: 15.5, text: 'Millions of investors enter the markets every day.' },
  { at: 16.0, until: 18.2, text: 'Some are beginners.' },
  { at: 18.6, until: 21.4, text: 'Some have decades of experience.' },
  { at: 22.0, until: 25.2, text: 'All searching for the same thing.' },
  { at: 26.5, until: 29.5, text: 'An edge.' },

  // Scene 3 — Problem
  { at: 32.0, until: 34.0, text: 'More information.' },
  { at: 34.4, until: 36.2, text: 'More opinions.' },
  { at: 36.6, until: 38.4, text: 'More predictions.' },
  { at: 38.8, until: 40.6, text: 'More noise.' },
  { at: 42.0, until: 43.4, text: 'Buy this.' },
  { at: 43.8, until: 45.0, text: 'Sell that.' },
  { at: 45.4, until: 46.4, text: 'Hold.' },
  { at: 46.8, until: 48.0, text: 'Short.' },
  { at: 49.0, until: 52.2, text: 'But after all the opinions are spoken…' },
  { at: 53.0, until: 56.5, text: 'Who was actually right?' },

  // Scene 4 — Market
  { at: 58.0, until: 61.0, text: "The market doesn't reward confidence." },
  { at: 61.8, until: 64.8, text: "The market doesn't reward predictions." },
  { at: 65.8, until: 68.5, text: 'The market keeps score.' },
  { at: 69.2, until: 72.5, text: 'Most people never publish theirs.' },

  // Scene 5 — Playbook emails
  { at: 74.0, until: 77.0, text: 'What if every decision was recorded?' },
  { at: 77.8, until: 79.6, text: 'Every entry.' },
  { at: 80.0, until: 81.8, text: 'Every exit.' },
  { at: 82.6, until: 85.4, text: 'Time stamped. Preserved. Delivered.' },
  { at: 86.2, until: 89.0, text: 'The moment it happened.' },

  // Scene 6 — Connection + ledger
  { at: 91.0, until: 93.8, text: 'Not a prediction.' },
  { at: 94.4, until: 96.6, text: 'A decision.' },
  { at: 97.2, until: 100.0, text: 'Shared in real time.' },
  { at: 101.0, until: 104.5, text: 'What we trade is what you see.' },

  // Close
  { at: 107.0, until: 110.0, text: 'Everybody wants the outcome.' },
  { at: 110.8, until: 113.8, text: 'Few get to see the process.' },
  { at: 114.6, until: 117.2, text: 'Follow the journey.' },
];

export const HEADLINES = [
  { at: 13.0, until: 15.0, text: 'BUY TESLA' },
  { at: 15.2, until: 17.2, text: 'SELL NVIDIA' },
  { at: 17.4, until: 19.4, text: 'AI BOOM' },
  { at: 19.6, until: 21.6, text: 'MARKET CRASH' },
  { at: 21.8, until: 23.8, text: 'RATE CUTS' },
  { at: 24.0, until: 26.0, text: 'RECESSION COMING' },
  { at: 33.0, until: 34.5, text: 'BUY THIS' },
  { at: 34.8, until: 36.2, text: 'SELL THAT' },
  { at: 36.5, until: 38.0, text: 'ANALYST UPGRADE' },
  { at: 38.3, until: 39.8, text: 'BREAKING' },
  { at: 40.1, until: 41.6, text: 'MUST OWN' },
  { at: 41.9, until: 43.4, text: 'DOOMED' },
];

/** Email cards — subject/body match Playbook server trade alert emails */
export const EMAILS = [
  {
    at: 74.5,
    until: 90.5,
    subject: 'New Trade Alert: NVDA',
    title: 'New Trade Posted',
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    label: 'Entry Price',
    value: '178.42',
    status: 'OPEN',
    accent: '#00f2fe',
    time: 'Posted at: 8/12/2026, 09:42 AM EDT',
    offset: { x: -8, y: -6 },
  },
  {
    at: 78.0,
    until: 90.5,
    subject: 'Trade Updated: NVDA',
    title: 'Trade Closed',
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    label: 'Exit Price',
    value: '192.10',
    status: 'CLOSED',
    accent: '#4facfe',
    time: 'Updated at: 8/12/2026, 02:18 PM EDT',
    offset: { x: 4, y: -2 },
  },
  {
    at: 81.0,
    until: 90.5,
    subject: 'New Trade Alert: ARE',
    title: 'New Trade Posted',
    symbol: 'ARE',
    name: 'Alexandria Real Estate',
    label: 'Entry Price',
    value: '84.20',
    status: 'OPEN',
    accent: '#00f2fe',
    time: 'Posted at: 8/20/2026, 10:05 AM EDT',
    offset: { x: -2, y: 8 },
  },
  {
    at: 84.0,
    until: 90.5,
    subject: 'Trade Updated: ALKEM',
    title: 'Trade Closed',
    symbol: 'ALKEM',
    name: 'Alkem Laboratories',
    label: 'Exit Price',
    value: '5,412.00',
    status: 'CLOSED',
    accent: '#f87171',
    time: 'Updated at: 8/14/2026, 01:41 AM EDT',
    offset: { x: 10, y: 4 },
  },
];

/** Public ledger rows — mixed wins/losses for accountability */
export const LEDGER_ROWS = [
  { symbol: 'BAJAJHLDNG', exchange: 'NSE', pnl: -3.42, date: 'Nov 2, 2026' },
  { symbol: 'ALB', exchange: 'NYSE', pnl: -8.15, date: 'Oct 11, 2026' },
  { symbol: 'SPGI', exchange: 'NYSE', pnl: 4.28, date: 'Aug 20, 2026' },
  { symbol: 'ARE', exchange: 'NYSE', pnl: 2.91, date: 'Aug 20, 2026' },
  { symbol: 'NVDA', exchange: 'NASDAQ', pnl: 7.64, date: 'Aug 12, 2026' },
  { symbol: 'ALKEM', exchange: 'NSE', pnl: -2.18, date: 'Aug 14, 2026' },
];

export const SCENES = [
  { id: 'open', from: 0, to: 12, visual: 'open' },
  { id: 'edge', from: 12, to: 32, visual: 'edge' },
  { id: 'noise', from: 32, to: 56, visual: 'noise' },
  { id: 'market', from: 56, to: 73, visual: 'market' },
  { id: 'emails', from: 73, to: 91, visual: 'emails' },
  { id: 'ledger', from: 91, to: 106, visual: 'ledger' },
  { id: 'close', from: 106, to: 120, visual: 'close' },
];

export function sceneAt(t) {
  return SCENES.find((s) => t >= s.from && t < s.to) || SCENES[SCENES.length - 1];
}
