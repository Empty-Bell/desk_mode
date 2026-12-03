// 세션 구성 + 카드 유형 선택 + 빈칸(cloze) 생성
import { stageOf, retrievability, endOfToday, startOfToday, DAY } from './fsrs.js';
import { diffWords, splitPunct, norm } from './diff.js';
import { normalize } from './parser.js';

const STOP = new Set(('a an the i you he she it we they me my your our their his her its this that these those ' +
  'is am are was were be been being do does did have has had will would can could should may might must ' +
  'to of in on at for with by from as and or but so if than then there here what which who how why when ' +
  'not no yes just very about into up out it\'s i\'m don\'t that\'s').split(' '));

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 문장 안에서 표현 위치를 찾는다 (활용형 허용: phase → phased, step → stepping) */
export function findSpan(sentence, expr) {
  const words = expr.replace(/[?.!,]+$/g, '').split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const parts = words.map((w) => {
    const base = w.toLowerCase().replace(/’/g, "'");
    if (/^[a-z]{3,}$/.test(base)) return escapeRe(base.replace(/(e|y)$/, '')) + '[a-z]*';
    return escapeRe(base);
  });
  const re = new RegExp('(^|[^A-Za-z])(' + parts.join('[\\s-]+') + ')(?![A-Za-z])', 'i');
  const m = re.exec(sentence.replace(/’/g, "'"));
  if (!m) return null;
  const start = m.index + m[1].length;
  return { start, end: start + m[2].length };
}

export const hintOf = (ans) => ans.split(/\s+/).map((w) =>
  w.replace(/[A-Za-z]/g, (ch, i) => (i === 0 || /[^A-Za-z]/.test(w[i - 1]) ? ch : '_'))).join(' ');

function segFromSpan(sentence, span) {
  const ans = sentence.slice(span.start, span.end);
  return [
    { t: sentence.slice(0, span.start) },
    { b: ans, hint: hintOf(ans) },
    { t: sentence.slice(span.end) },
  ];
}

/** 토큰 묶음을 빈칸으로: 앞뒤 문장부호는 빈칸 밖에 남긴다 */
function blankGroup(tokens, segs) {
  const words = tokens.slice();
  const p0 = splitPunct(words[0]);
  words[0] = words[0].slice(p0.pre.length);
  const lastW = words[words.length - 1];
  const pl = splitPunct(lastW);
  words[words.length - 1] = lastW.slice(0, lastW.length - pl.post.length);
  const ans = words.join(' ').trim();
  if (!ans) { segs.push({ t: tokens.join(' ') + ' ' }); return; }
  if (p0.pre) segs.push({ t: p0.pre });
  segs.push({ b: ans, hint: hintOf(ans) });
  segs.push({ t: pl.post + ' ' });
}

/** 교정 문장: 새로 바뀐 단어 묶음을 빈칸으로 */
function correctionCloze(card) {
  const { b } = diffWords(card.wrong, card.text);
  const added = b.filter((x) => x.add).length;
  if (!added || added / b.length > 0.6) return null;
  const segs = [];
  let buf = [];
  let group = [];
  const flushText = () => { if (buf.length) { segs.push({ t: buf.join(' ') + ' ' }); buf = []; } };
  const flushGroup = () => { if (group.length) { blankGroup(group, segs); group = []; } };
  for (const tok of b) {
    if (tok.add) { flushText(); group.push(tok.w); }
    else { flushGroup(); buf.push(tok.w); }
  }
  flushText();
  flushGroup();
  return segs;
}

/** 일반 문장: 가장 '내용어'가 많은 1~3단어 덩어리를 빈칸으로 */
function sentenceCloze(text, seed) {
  const toks = text.trim().split(/\s+/);
  if (toks.length < 3) return null;
  const cands = [];
  for (let i = 0; i < toks.length; i++) {
    for (let len = 1; len <= 3 && i + len <= toks.length; len++) {
      const run = toks.slice(i, i + len).map(norm);
      if (STOP.has(run[0]) || STOP.has(run[run.length - 1]) || run.some((w) => !w)) continue;
      const score = run.filter((w) => !STOP.has(w)).reduce((sum, w) => sum + w.length, 0) + (len > 1 ? 2 : 0);
      cands.push({ i, len, score });
    }
  }
  if (!cands.length) return null;
  cands.sort((x, y) => y.score - x.score);
  const top = cands.slice(0, 3);
  const pick = top[seed % top.length];
  const segs = [];
  if (pick.i > 0) segs.push({ t: toks.slice(0, pick.i).join(' ') + ' ' });
  blankGroup(toks.slice(pick.i, pick.i + pick.len), segs);
  if (pick.i + pick.len < toks.length) segs.push({ t: toks.slice(pick.i + pick.len).join(' ') });
  return segs;
}

/** 빈칸 문제 세그먼트 [{t}, {b, hint}, ...] 또는 null */
export function makeCloze(card) {
  if (/ vs\. /.test(card.text)) return null; // 'A vs. B' 비교 카드는 빈칸 대신 다른 유형으로
  if (card.kind === 'correction' && card.wrong) return correctionCloze(card);
  if (card.example) {
    const span = findSpan(card.example, card.text);
    if (span) return segFromSpan(card.example, span);
  }
  const words = card.text.trim().split(/\s+/).length;
  if (words >= 4) return sentenceCloze(card.text, hashStr(card.id) + (card.srs ? card.srs.reps : 0));
  return null;
}

/** 오답 보기 고르기 */
export function pickDistractors(card, allCards, n = 2) {
  const key = normalize(card.text);
  const seen = new Set([key]);
  const ok = (c) => c.id !== card.id && !seen.has(normalize(c.text)) && c.kind !== 'correction';
  const sameCat = allCards.filter((c) => ok(c) && card.cat && c.cat === card.cat);
  const sameDeck = allCards.filter((c) => ok(c) && c.deck === card.deck && Math.abs(c.text.length - card.text.length) < 25);
  const any = allCards.filter(ok);
  const out = [];
  for (const pool of [sameCat, sameDeck, any]) {
    for (const c of shuffle(pool)) {
      if (out.length >= n) break;
      const k = normalize(c.text);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(c);
    }
  }
  return out;
}

export function availableTypes(card, opts = {}) {
  const t = new Set();
  const hasKo = !!(card.meaning && card.meaning.trim());
  if (opts.tts) t.add('listen');
  if (card.kind === 'correction') {
    t.add('fix'); t.add('ab');
    if (makeCloze(card)) t.add('cloze');
    if (hasKo) t.add('produce');
  } else {
    t.add('flip');
    if (makeCloze(card)) t.add('cloze');
    if (hasKo) { t.add('produce'); t.add('choose'); }
    if (hasKo && card.cat !== 'pr' && !/ vs\. /.test(card.text)) t.add('apply');
  }
  return t;
}

const WEIGHTS = {
  0: { flip: 1, fix: 1 },
  1: { flip: 0.35, fix: 0.4, ab: 0.25, cloze: 0.3, choose: 0.15, listen: 0.12 },
  2: { cloze: 0.4, choose: 0.3, ab: 0.2, fix: 0.15, flip: 0.1, produce: 0.15, apply: 0.12, listen: 0.15 },
  3: { produce: 0.4, apply: 0.25, cloze: 0.25, choose: 0.1, fix: 0.2, ab: 0.05, listen: 0.15 },
  4: { produce: 0.3, apply: 0.25, cloze: 0.3, choose: 0.15, fix: 0.2, ab: 0.1, listen: 0.2 },
};

export function chooseType(card, opts = {}) {
  const avail = availableTypes(card, opts);
  if (opts.force && avail.has(opts.force)) return opts.force;
  const rnd = opts.rnd || Math.random;
  const exclude = opts.exclude || [];
  const listenBias = card.cat === 'pr' ? 0.6 : card.cat === 'ls' ? 0.3 : 0;
  if (listenBias && stageOf(card) > 0 && avail.has('listen') && !exclude.includes('listen') && rnd() < listenBias) return 'listen';
  let stage = opts.easy ? Math.min(1, stageOf(card)) : stageOf(card);
  const w = WEIGHTS[stage];
  const entries = Object.entries(w).filter(([k]) => avail.has(k) && !exclude.includes(k));
  if (!entries.length) return card.kind === 'correction' ? 'fix' : 'flip';
  const total = entries.reduce((s, [, v]) => s + v, 0);
  let r = rnd() * total;
  for (const [k, v] of entries) { r -= v; if (r <= 0) return k; }
  return entries[entries.length - 1][0];
}

/**
 * @param {string} mode mix | mine | qa | blitz | mistakes | listen
 * @param {object[]} cards 전체 카드
 * @param {object} settings
 */
export function buildSession(mode, cards, settings, now = Date.now(), opts = {}) {
  const eod = endOfToday(now);
  const sod = startOfToday(now);
  const size = mode === 'blitz' ? 60 : mode === 'mistakes' ? 20 : settings.size;
  const mine = cards.filter((c) => c.deck === 'mine');
  let qa = cards.filter((c) => c.deck === 'qa');
  if (opts.cat) qa = qa.filter((c) => c.cat === opts.cat);

  const due = (list) => list.filter((c) => c.srs && c.srs.due <= eod).sort((a, b) => retrievability(a.srs, now) - retrievability(b.srs, now));
  const fresh = (list) => list.filter((c) => !c.srs);
  const introducedToday = qa.filter((c) => c.firstAt && c.firstAt >= sod).length;
  const qaNewCap = Math.max(0, settings.qaNew - introducedToday);

  const out = [];
  const used = new Set();
  const take = (list, n) => {
    let left = n;
    for (const c of list) {
      if (left <= 0) break;
      if (used.has(c.id)) continue;
      used.add(c.id); out.push(c); left--;
    }
    return left;
  };
  const extra = (list) => list.filter((c) => c.srs).sort((a, b) => retrievability(a.srs, now) - retrievability(b.srs, now));
  const mineNew = fresh(mine).sort((a, b) => b.createdAt - a.createdAt);
  const qaNew = settings.order === 'random' ? shuffle(fresh(qa)) : fresh(qa).sort((a, b) => (a.key ?? 0) - (b.key ?? 0));

  if (mode === 'mistakes') {
    const weekAgo = now - 7 * DAY;
    const list = cards.filter((c) => c.srs && ((c.lastGrade === 1 && c.lastAt >= weekAgo) || (c.srs.lapses >= 2 && retrievability(c.srs, now) < 0.85)))
      .sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
    take(list, size);
  } else if (mode === 'listen') {
    take(shuffle(extra(cards).slice(0, 40)), size);
    take(qaNew, size - out.length);
  } else if (mode === 'mine') {
    let left = take(due(mine), size);
    left = take(mineNew, left);
    take(extra(mine), left);
  } else if (mode === 'qa') {
    let left = take(due(qa), size);
    left = take(qaNew.slice(0, qaNewCap), left);
    left = take(extra(qa), left);
    take(qaNew, left);
  } else { // mix, blitz
    const mineN = Math.round(size * (mode === 'blitz' ? 0.5 : settings.mixMine));
    let left = take(due(mine), mineN);
    left = take(mineNew, left);
    let qaLeft = take(due(qa), size - mineN + left);
    qaLeft = take(qaNew.slice(0, mode === 'blitz' ? size : qaNewCap), qaLeft);
    qaLeft = take(due(mine), qaLeft);
    qaLeft = take(mineNew, qaLeft);
    qaLeft = take(extra(cards), qaLeft);
    take(qaNew, qaLeft);
  }

  const typeOpts = {
    tts: opts.tts,
    force: mode === 'listen' ? 'listen' : undefined,
    easy: mode === 'mistakes',
    exclude: mode === 'blitz' ? ['listen', 'produce', 'apply'] : [],
  };
  const ordered = mode === 'mistakes' ? out : shuffle(out);
  return ordered.map((card) => ({ card, type: chooseType(card, typeOpts) }));
}

export function todayCounts(cards, settings, now = Date.now()) {
  const eod = endOfToday(now);
  const sod = startOfToday(now);
  const dueMine = cards.filter((c) => c.deck === 'mine' && c.srs && c.srs.due <= eod).length;
  const dueQa = cards.filter((c) => c.deck === 'qa' && c.srs && c.srs.due <= eod).length;
  const newMine = cards.filter((c) => c.deck === 'mine' && !c.srs).length;
  const introduced = cards.filter((c) => c.deck === 'qa' && c.firstAt && c.firstAt >= sod).length;
  const newQa = Math.max(0, settings.qaNew - introduced);
  return { due: dueMine + dueQa, dueMine, dueQa, newMine, newQa };
}
