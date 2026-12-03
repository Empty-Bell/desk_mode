import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMemo } from '../app/js/parser.js';
import { review, stageOf, retrievability, usedItBoost, DAY } from '../app/js/fsrs.js';
import { makeCloze, findSpan, buildSession, availableTypes, pickDistractors, makeBuild, buildOk, chooseType } from '../app/js/session.js';
import { diffWords } from '../app/js/diff.js';
import { PACK, CATS, PHASE_GROUPS, VOC_GROUPS } from '../app/js/pack.js';

const SAMPLE_MEMO = `오늘 표현\t더 자연스러운 표현
How much is it cost?\tHow much does it cost?
Which one is more better?\tWhich one is better?
I'm agree with your opinion.\tI agree with you.
Could you double-check the test report before lunch?\t그대로 사용 가능
I will send it until Friday.\tI will send it by Friday.
Let's discuss about the schedule.\tLet's discuss the schedule.
That makes sense.\t그대로 사용 가능`;

test('parses the user memo format (tab separated, header skipped)', () => {
  const { items, skipped } = parseMemo(SAMPLE_MEMO);
  assert.equal(items.length, 7);
  assert.equal(skipped.length, 0);
  assert.deepEqual(items.map((i) => i.kind), ['correction', 'correction', 'correction', 'keeper', 'correction', 'correction', 'keeper']);
  assert.equal(items[0].wrong, 'How much is it cost?');
  assert.equal(items[0].text, 'How much does it cost?');
  assert.equal(items[3].text, 'Could you double-check the test report before lunch?');
  assert.equal(items[5].text, "Let's discuss the schedule.");
});

test('parses other common memo formats', () => {
  const { items } = parseMemo([
    'push back on - 이의를 제기하다',
    '이의를 제기하다 - push back on',
    'circle back',
    '"I\'m boring" -> I\'m bored',
    '| Which one is more better? | Which one is better? | 어느 게 더 나아요? | |',
    '|---|---|---|---|',
    '```',
    'ballpark figure\t\t대략적인 수치',
    'How was it\tOK',
  ].join('\n'));
  assert.equal(items.length, 7);
  assert.deepEqual(items[0], { kind: 'phrase', text: 'push back on', meaning: '이의를 제기하다', note: '' });
  assert.equal(items[1].text, 'push back on');
  assert.equal(items[1].meaning, '이의를 제기하다');
  assert.equal(items[2].kind, 'phrase');
  assert.equal(items[3].kind, 'correction');
  assert.equal(items[3].wrong, "I'm boring");
  assert.equal(items[4].meaning, '어느 게 더 나아요?');
  assert.equal(items[5].meaning, '대략적인 수치');
  assert.equal(items[6].kind, 'keeper');
});

test('diff highlights changed words', () => {
  const d = diffWords('Which one is good?', 'Which one works better for us?');
  assert.deepEqual(d.b.filter((x) => x.add).map((x) => x.w), ['works', 'better', 'for', 'us?']);
  assert.deepEqual(d.a.filter((x) => x.del).map((x) => x.w), ['is', 'good?']);
});

test('FSRS schedules longer intervals for better grades and shrinks on lapse', () => {
  const now = Date.UTC(2026, 0, 1);
  const again = review(null, 1, now);
  const good = review(null, 3, now);
  const easy = review(null, 4, now);
  assert.ok(again.due - now < DAY);
  assert.ok(good.due > again.due && easy.due > good.due);
  const later = good.due;
  const good2 = review(good, 3, later);
  assert.ok(good2.s > good.s, 'stability grows after successful recall');
  const lapse = review(good2, 1, good2.due);
  assert.ok(lapse.s < good2.s, 'stability drops after forgetting');
  assert.equal(lapse.lapses, 1);
  assert.ok(retrievability(good, later) > 0.85 && retrievability(good, later) < 0.95);
});

test('stages grow with stability and Used it!', () => {
  assert.equal(stageOf({ srs: null }), 0);
  assert.equal(stageOf({ srs: { s: 1 } }), 1);
  assert.equal(stageOf({ srs: { s: 5 } }), 2);
  assert.equal(stageOf({ srs: { s: 20 } }), 3);
  const boosted = usedItBoost({ s: 2, d: 5, reps: 1, lapses: 0, last: 0, due: 0 }, 0);
  assert.equal(stageOf({ srs: boosted, usedIt: 1 }), 4);
});

test('cloze for corrections blanks the new words with punctuation outside', () => {
  const segs = makeCloze({ id: 'x', kind: 'correction', wrong: 'Which one is good?', text: 'Which one is better for us?' });
  const blanks = segs.filter((s) => s.b !== undefined);
  assert.equal(blanks.length, 1);
  assert.equal(blanks[0].b, 'better for us');
  assert.equal(blanks[0].hint, 'b_____ f__ u_');
  assert.equal(segs.map((s) => s.t ?? s.b).join('').trim(), 'Which one is better for us?');
});

test('cloze for keeper sentences picks a content chunk', () => {
  const card = { id: 'k1', kind: 'keeper', text: 'Could you double-check the test report before lunch?' };
  const segs = makeCloze(card);
  assert.ok(segs);
  assert.equal(segs.map((s) => s.t ?? s.b).join('').trim(), card.text);
});

test('pack integrity: cloze-able examples, unique ids, meanings, phases', () => {
  // 예문이 있으면 표현이 들어 있어야 하고, 아니면 4단어 이상 문장이라 자체 빈칸이 가능해야 함
  const broken = PACK.filter((p) => p.deck === 'qa' && p.example && !/ vs\. /.test(p.text) && !findSpan(p.example, p.text) && p.text.split(/\s+/).length < 4).map((p) => p.text);
  assert.deepEqual(broken, []);
  const ids = new Set(PACK.map((p) => p.id));
  assert.equal(ids.size, PACK.length, 'pack ids are unique');
  assert.ok(PACK.length >= 550, `pack has ${PACK.length} items`);
  assert.deepEqual(PACK.filter((p) => !p.meaning).map((p) => p.text), [], 'every item has a Korean meaning');
  assert.deepEqual(PACK.filter((p) => !CATS[p.cat] || !p.phase).map((p) => p.text), [], 'every item has a category and phase');
  const badFix = PACK.filter((p) => p.kind === 'correction' && (!p.wrong || p.wrong === p.text)).map((p) => p.text);
  assert.deepEqual(badFix, []);
  assert.equal([...PHASE_GROUPS, ...VOC_GROUPS].reduce((n, g) => n + g.cats.length, 0), Object.keys(CATS).length, 'every category belongs to a phase or vocab group');
});

test('new pack cards are introduced in the recommended phase order', () => {
  const settings = { size: 10, mixMine: 0.7, qaNew: 10, order: 'curr' };
  const all = PACK.map((p) => ({ ...p, srs: null, usedIt: 0 }));
  const q = buildSession('qa', all, settings, Date.now(), { tts: true });
  assert.equal(q.length, 10);
  assert.ok(q.every((x) => x.card.phase === 1), 'first session only uses Phase 1 cards');
  assert.ok(new Set(q.map((x) => x.card.cat)).size >= 2, 'phase categories are interleaved');
});

test('apply card type is available for meaningful expressions', () => {
  const card = PACK.find((p) => p.text === 'figure out');
  assert.ok(availableTypes(card, { tts: true }).has('apply'));
  const pr = PACK.find((p) => p.cat === 'pr');
  assert.ok(!availableTypes(pr, { tts: true }).has('apply'));
});

test('session builder mixes my cards and QA cards and respects size', () => {
  const settings = { size: 10, mixMine: 0.7, qaNew: 5, order: 'random' };
  const { items } = parseMemo(SAMPLE_MEMO);
  const mine = items.map((it, i) => ({ ...it, id: 'm' + i, deck: 'mine', createdAt: i, srs: null, usedIt: 0 }));
  const all = [...mine, ...PACK.map((p) => ({ ...p, srs: null, usedIt: 0 }))];
  const q = buildSession('mix', all, settings, Date.now(), { tts: true });
  assert.equal(q.length, 10);
  assert.equal(q.filter((x) => x.card.deck === 'mine').length, 7);
  for (const { card, type } of q) assert.ok(availableTypes(card, { tts: true }).has(type) || type === 'flip' || type === 'fix');
  const blitz = buildSession('blitz', all, settings, Date.now(), { tts: true });
  assert.ok(blitz.length > 30);
  assert.ok(blitz.every((x) => x.type !== 'listen' && x.type !== 'produce'));
});

test('distractors are distinct from the answer', () => {
  const all = PACK.map((p) => ({ ...p }));
  const card = all[0];
  const ds = pickDistractors(card, all, 2);
  assert.equal(ds.length, 2);
  assert.ok(ds.every((d) => d.text !== card.text));
  assert.ok(ds.every((d) => d.cat === card.cat));
});

test('sentence build: shuffled chips rebuild the answer, my wrong words become traps', () => {
  const corr = { id: 'x', kind: 'correction', wrong: 'How do you think about it?', text: 'What do you think about it?', meaning: '어떻게 생각해?' };
  const b = makeBuild(corr, () => 0.3);
  assert.deepEqual(b.target, ['what', 'do', 'you', 'think', 'about', 'it']);
  assert.equal(b.tail, '?');
  assert.deepEqual(b.chips.filter((c) => c.d).map((c) => c.w), ['how']);
  const order = b.target.map((w) => b.chips.findIndex((c) => !c.d && c.w === w));
  assert.ok(buildOk(b, order));
  assert.ok(!buildOk(b, [...order].reverse()));
  const trap = order.slice(); trap[0] = b.chips.findIndex((c) => c.d);
  assert.ok(!buildOk(b, trap));

  // 같은 단어가 두 번 나오면 어느 조각을 먼저 눌러도 정답
  const dup = makeBuild({ id: 'y', kind: 'phrase', text: 'We need to have this checked, we need to.', meaning: 'x' });
  const ws = dup.chips.map((c, i) => [c.w, i]);
  const pick = []; const left = ws.slice().reverse();
  for (const w of dup.target) { const k = left.findIndex(([x]) => x === w); pick.push(left[k][1]); left.splice(k, 1); }
  assert.ok(buildOk(dup, pick));

  // 'A...' 처럼 뒤를 이어 말하는 틀은 앞부분만 조립
  assert.equal(makeBuild({ id: 'z', text: "What I'm trying to say is...", meaning: 'x' }).tail, '…');
  assert.equal(makeBuild({ id: 'v', text: 'issue vs. problem', meaning: 'x' }), null);
});

test('structure categories have patterns and lean toward build cards', () => {
  for (const cat of ['sc', 'q', 'gr']) {
    const cards = PACK.filter((c) => c.cat === cat);
    assert.ok(cards.every((c) => c.pattern && c.pattern[0]), cat + ' has patterns');
    assert.ok(cards.every((c) => availableTypes(c).has('build')), cat + ' buildable');
  }
  const c = { ...PACK.find((p) => p.cat === 'sc'), srs: { s: 5, d: 5, due: 0, reps: 2, lapses: 0, last: 0 } };
  let builds = 0;
  for (let i = 0; i < 400; i++) if (chooseType(c) === 'build') builds++;
  assert.ok(builds > 140, 'build chosen often: ' + builds);
});

test('vocab deck: own daily quota, 30/30/20/20 mix, mixed into Mix mode', () => {
  const voc = PACK.filter((c) => c.deck === 'voc');
  assert.ok(voc.length >= 550, `vocab has ${voc.length} words`);
  assert.ok(voc.every((c) => c.id.startsWith('voc:') && c.meaning && CATS[c.cat]));
  const first = voc.slice().sort((a, b) => a.key - b.key).slice(0, 100);
  const share = {};
  for (const c of first) share[c.phase] = (share[c.phase] || 0) + 1;
  assert.deepEqual(share, { 1: 30, 2: 30, 3: 20, 4: 20 });
  const all = PACK.map((p) => ({ ...p, srs: null }));
  const settings = { size: 20, mixMine: 0.7, qaNew: 10, vocNew: 15, order: 'curr' };
  const v = buildSession('voc', all, settings, Date.now(), {});
  assert.equal(v.length, 20);
  assert.ok(v.every((x) => x.card.deck === 'voc'));
  const m = buildSession('mix', all, { ...settings, size: 10 }, Date.now(), {});
  assert.ok(m.some((x) => x.card.deck === 'voc') && m.some((x) => x.card.deck === 'qa'), 'mix has both words and expressions');
  // 혼동 용어 메모, 약어 전체 이름
  assert.match(voc.find((c) => c.text === 'Accuracy').note, /Precision/);
  assert.match(voc.find((c) => c.text === 'CPSC').note, /Consumer Product Safety Commission/);
  assert.ok(!availableTypes(voc.find((c) => c.text === 'Regulation vs. Standard')).has('apply'));
});

test('optional 5th column adds an example sentence', () => {
  const { items } = parseMemo([
    '| get their buy-in | | 지지와 공감을 얻다 | 설득해서 동의하게 만들 때 | We should get their buy-in before we roll this out. |',
    'He revealed that he cheated.\tHe confessed to cheating.\t그는 부정행위를 자백했다.\treveal ≠ confess',
  ].join('\n'));
  assert.equal(items.length, 2);
  assert.equal(items[0].kind, 'phrase');
  assert.equal(items[0].meaning, '지지와 공감을 얻다');
  assert.equal(items[0].note, '설득해서 동의하게 만들 때');
  assert.equal(items[0].example, 'We should get their buy-in before we roll this out.');
  assert.ok(makeCloze({ ...items[0], id: 'm1' }), 'example makes a cloze');
  assert.equal(items[1].kind, 'correction');
  assert.equal(items[1].example, undefined);
});
