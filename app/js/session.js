// 세션 구성 + 카드 유형 선택 + 빈칸(cloze) 생성
import { stageOf, retrievability, endOfToday, startOfToday, DAY } from './fsrs.js';
import { diffWords, splitPunct, norm, tokenize } from './diff.js';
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

/** 문장 조립 대상: [본문, 끝 문장부호] 또는 null */
export function buildTarget(card) {
  if (!card.text || card.deck === 'voc' || / vs\. /.test(card.text)) return null;
  if (!(card.meaning && card.meaning.trim()) && !(card.kind === 'correction' && card.wrong)) return null;
  let body = card.text.trim();
  let tail = '';
  const ell = body.match(/\s*(\.\.\.|…)$/);
  if (ell) { body = body.slice(0, ell.index); tail = '…'; }
  else { const m = body.match(/[.?!]+$/); if (m) { tail = m[0]; body = body.slice(0, -m[0].length); } }
  const words = tokenize(body);
  if (words.length < 3 || words.length > 14) return null;
  return { words, tail };
}

const lowerFirst = (w) => (/^I($|['’])/.test(w) || /^[A-Z]{2,}/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1));
export const chipKey = (w) => w.toLowerCase().replace(/’/g, "'");

/**
 * 문장 조립 문제: 정답 단어 + (교정 카드면) 내가 틀렸던 단어를 함정으로 섞는다.
 * @returns {{target:string[], tail:string, chips:{w:string, d:boolean}[]} | null}
 */
export function makeBuild(card, rnd = Math.random) {
  const t = buildTarget(card);
  if (!t) return null;
  const target = t.words.map((w, i) => (i === 0 ? lowerFirst(w) : w));
  const have = new Set(target.map((w) => chipKey(splitPunct(w).core)));
  const decoys = [];
  if (card.kind === 'correction' && card.wrong) {
    for (const tok of diffWords(card.wrong, card.text).a) {
      if (!tok.del || decoys.length >= 2) continue;
      const core = splitPunct(tok.w).core;
      const w = core === 'I' || /^I'/.test(core) ? core : core.toLowerCase();
      if (!w || have.has(chipKey(w))) continue;
      have.add(chipKey(w));
      decoys.push(w);
    }
  }
  const all = [...target.map((w) => ({ w, d: false })), ...decoys.map((w) => ({ w, d: true }))];
  let chips = shuffle(all, rnd);
  for (let k = 0; k < 4 && chips.slice(0, target.length).every((c, i) => chipKey(c.w) === chipKey(target[i])); k++) chips = shuffle(all, rnd);
  return { target, tail: t.tail, chips };
}

/** 고른 조각 순서가 정답과 같은지 (같은 단어 조각끼리는 바뀌어도 정답) */
export const buildOk = (b, picked) => picked.length === b.target.length
  && picked.every((ci, i) => chipKey(b.chips[ci].w) === chipKey(b.target[i]));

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
    if (buildTarget(card)) t.add('build');
  } else {
    t.add('flip');
    if (makeCloze(card)) t.add('cloze');
    if (hasKo) { t.add('produce'); t.add('choose'); }
    if (hasKo && card.cat !== 'pr' && !/ vs\. /.test(card.text)) t.add('apply');
    if (buildTarget(card)) t.add('build');
  }
  return t;
}

/** 문장을 직접 조립해 보는 게 핵심인 카테고리 */
export const STRUCT_CATS = new Set(['sc', 'q', 'gr']);

const WEIGHTS = {
  0: { flip: 1, fix: 1 },
  1: { flip: 0.35, fix: 0.4, ab: 0.25, cloze: 0.3, choose: 0.15, listen: 0.12, build: 0.3 },
  2: { cloze: 0.4, choose: 0.3, ab: 0.2, fix: 0.15, flip: 0.1, produce: 0.15, apply: 0.12, listen: 0.15, build: 0.25 },
  3: { produce: 0.4, apply: 0.25, cloze: 0.25, choose: 0.1, fix: 0.2, ab: 0.05, listen: 0.15, build: 0.2 },
  4: { produce: 0.3, apply: 0.25, cloze: 0.3, choose: 0.15, fix: 0.2, ab: 0.1, listen: 0.2, build: 0.15 },
};

export function chooseType(card, opts = {}) {
  const avail = availableTypes(card, opts);
  if (opts.force && avail.has(opts.force)) return opts.force;
  const rnd = opts.rnd || Math.random;
  const exclude = opts.exclude || [];
  const listenBias = card.cat === 'pr' ? 0.6 : card.cat === 'ls' ? 0.3 : 0;
  if (listenBias && stageOf(card) > 0 && avail.has('listen') && !exclude.includes('listen') && rnd() < listenBias) return 'listen';
  // 문장 구성·의문문·시제 카테고리는 '조립' 위주로
  if (STRUCT_CATS.has(card.cat) && stageOf(card) > 0 && avail.has('build') && !exclude.includes('build') && rnd() < 0.4) return 'build';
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
  const qaAll = cards.filter((c) => c.deck === 'qa');
  const vocAll = cards.filter((c) => c.deck === 'voc');
  const byCat = (list) => (opts.cat ? list.filter((c) => c.cat === opts.cat) : list);
  let qa = byCat(qaAll);
  const voc = byCat(vocAll);

  const due = (list) => list.filter((c) => c.srs && c.srs.due <= eod).sort((a, b) => retrievability(a.srs, now) - retrievability(b.srs, now));
  const fresh = (list) => list.filter((c) => !c.srs);
  const introduced = (list) => list.filter((c) => c.firstAt && c.firstAt >= sod).length;
  const qaNewCap = Math.max(0, settings.qaNew - introduced(qaAll));
  const vocNewCap = Math.max(0, (settings.vocNew ?? 15) - introduced(vocAll));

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
  const byOrder = (list) => (settings.order === 'random' ? shuffle(fresh(list)) : fresh(list).sort((a, b) => (a.key ?? 0) - (b.key ?? 0)));
  const vocNew = byOrder(voc);
  // 섞어서 모드: 표현과 단어를 번갈아, 각자 하루 한도 안에서
  const alternate = (xs, ys) => { const r = []; for (let k = 0; k < Math.max(xs.length, ys.length); k++) { if (k < xs.length) r.push(xs[k]); if (k < ys.length) r.push(ys[k]); } return r; };
  const qaNew = byOrder(qa);
  const packNewToday = alternate(qaNew.slice(0, qaNewCap), vocNew.slice(0, vocNewCap));
  qa = [...qa, ...voc]; // 섞어서·Blitz 모드의 복습 대상은 표현 + 단어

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
  } else if (mode === 'qa' || mode === 'voc') {
    const list = mode === 'qa' ? qa.filter((c) => c.deck === 'qa') : voc;
    const news = mode === 'qa' ? qaNew : vocNew;
    let left = take(due(list), size);
    left = take(news.slice(0, mode === 'qa' ? qaNewCap : vocNewCap), left);
    left = take(extra(list), left);
    take(news, left);
  } else { // mix, blitz
    const mineN = Math.round(size * (mode === 'blitz' ? 0.5 : settings.mixMine));
    let left = take(due(mine), mineN);
    left = take(mineNew, left);
    let qaLeft = take(due(qa), size - mineN + left);
    qaLeft = take(mode === 'blitz' ? qaNew.slice(0, size) : packNewToday, qaLeft);
    qaLeft = take(due(mine), qaLeft);
    qaLeft = take(mineNew, qaLeft);
    qaLeft = take(extra(cards), qaLeft);
    take(qaNew, qaLeft);
  }

  const typeOpts = {
    tts: opts.tts,
    force: mode === 'listen' ? 'listen' : undefined,
    easy: mode === 'mistakes',
    exclude: mode === 'blitz' ? ['listen', 'produce', 'apply', 'build'] : [],
  };
  const ordered = mode === 'mistakes' ? out : shuffle(out);
  return ordered.map((card) => ({ card, type: chooseType(card, typeOpts) }));
}

export function todayCounts(cards, settings, now = Date.now()) {
  const eod = endOfToday(now);
  const sod = startOfToday(now);
  const dueMine = cards.filter((c) => c.deck === 'mine' && c.srs && c.srs.due <= eod).length;
  const dueQa = cards.filter((c) => c.deck === 'qa' && c.srs && c.srs.due <= eod).length;
  const dueVoc = cards.filter((c) => c.deck === 'voc' && c.srs && c.srs.due <= eod).length;
  const newMine = cards.filter((c) => c.deck === 'mine' && !c.srs).length;
  const intro = (deck) => cards.filter((c) => c.deck === deck && c.firstAt && c.firstAt >= sod).length;
  const newQa = Math.max(0, settings.qaNew - intro('qa'));
  const newVoc = Math.max(0, (settings.vocNew ?? 15) - intro('voc'));
  return { due: dueMine + dueQa + dueVoc, dueMine, dueQa, dueVoc, newMine, newQa, newVoc };
}
