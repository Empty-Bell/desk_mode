// FSRS-4.5 기반 간격 반복 스케줄러 (기본 가중치 사용, 외부 의존성 없음)
// grade: 1 = Again(몰라), 2 = Hard(애매), 3 = Good(알아), 4 = Easy(바로 앎)

const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474,
  0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5;
const FACTOR = 19 / 81;
export const DAY = 86400000;
export const RETENTION = 0.9;
const MAX_IVL = 365;

const clampD = (d) => Math.min(10, Math.max(1, d));
const initD = (g) => clampD(W[4] - (g - 3) * W[5]);

export function retrievability(srs, now = Date.now()) {
  if (!srs) return 0;
  const t = Math.max(0, (now - srs.last) / DAY);
  return Math.pow(1 + (FACTOR * t) / srs.s, DECAY);
}

function intervalDays(s) {
  const ivl = (s / FACTOR) * (Math.pow(RETENTION, 1 / DECAY) - 1);
  return Math.min(MAX_IVL, Math.max(1, Math.round(ivl)));
}

function recallS(d, s, r, g) {
  const hard = g === 2 ? W[15] : 1;
  const easy = g === 4 ? W[16] : 1;
  return s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * hard * easy);
}

function forgetS(d, s, r) {
  const ns = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]);
  return Math.min(ns, s);
}

function scheduleDue(s, g, now) {
  if (g === 1) return now + 10 * 60 * 1000; // 10분 뒤 (다음 세션에 다시)
  return now + intervalDays(s) * DAY;
}

/** 한 번 채점하고 새 SRS 상태를 돌려준다 (원본은 변경하지 않음). */
export function review(srs, g, now = Date.now()) {
  if (!srs) {
    const s = W[g - 1];
    return { s, d: initD(g), last: now, due: scheduleDue(s, g, now), reps: 1, lapses: g === 1 ? 1 : 0 };
  }
  const elapsedDays = (now - srs.last) / DAY;
  const r = retrievability(srs, now);
  const d = clampD(W[7] * initD(3) + (1 - W[7]) * (srs.d - W[6] * (g - 3)));
  let s;
  if (elapsedDays < 0.5) {
    // 같은 날 반복: 기억 강도는 크게 바꾸지 않는다
    s = g === 1 ? forgetS(srs.d, srs.s, r) : g === 4 ? srs.s * 1.2 : srs.s;
  } else {
    s = g === 1 ? forgetS(srs.d, srs.s, r) : recallS(srs.d, srs.s, r, g);
  }
  s = Math.max(0.1, s);
  return {
    s, d, last: now, due: scheduleDue(s, g, now),
    reps: srs.reps + 1, lapses: srs.lapses + (g === 1 ? 1 : 0),
  };
}

/** 'Used it!' — 실제 대화에서 써먹었을 때 크게 승급 */
export function usedItBoost(srs, now = Date.now()) {
  const base = srs || { s: 1, d: initD(3), reps: 0, lapses: 0 };
  const s = Math.max(base.s * 2, 30);
  return { ...base, s, last: now, due: now + intervalDays(s) * DAY, reps: base.reps + 1 };
}

// 성장 단계: 0 = 새 카드, 1 🌱 씨앗, 2 🌿 새싹, 3 🌳 나무, 4 🍎 열매
export const STAGES = [
  { icon: '✨', name: '새 표현' },
  { icon: '🌱', name: '씨앗' },
  { icon: '🌿', name: '새싹' },
  { icon: '🌳', name: '나무' },
  { icon: '🍎', name: '열매' },
];

export function stageOf(card) {
  const srs = card.srs;
  if (!srs) return 0;
  if (srs.s >= 60 || (card.usedIt > 0 && srs.s >= 30)) return 4;
  if (srs.s >= 14) return 3;
  if (srs.s >= 3) return 2;
  return 1;
}

export function dayKey(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function endOfToday(now = Date.now()) {
  const d = new Date(now);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function startOfToday(now = Date.now()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
