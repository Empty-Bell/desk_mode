import * as db from './store.js';
import { PACK, CATS, PHASE_GROUPS, VOC_GROUPS } from './pack.js';
import { VOCAB_COACH_PROMPT } from './pack-vocab.js';
import { DEFAULT_COACH_PROMPT } from './pack-expat.js';
import { parseMemo, normalize, AI_PROMPT } from './parser.js';
import { review, usedItBoost, stageOf, STAGES, dayKey, DAY } from './fsrs.js';
import { buildSession, makeCloze, makeBuild, buildOk, pickDistractors, todayCounts, shuffle, hashStr, chooseType, findSpan, availableTypes, STRUCT_CATS } from './session.js';
import { diffWords } from './diff.js';
import { fx, speak, hasTTS, configureFx } from './fx.js';

const VERSION = '1.3.2';
const $app = document.getElementById('app');
const DEFAULTS = { size: 10, mixMine: 0.7, qaNew: 10, vocNew: 15, order: 'curr', rate: 0.95, sound: true, haptic: true, autoSpeak: true, coachPrompt: '' };
const STATE_KEYS = ['srs', 'usedIt', 'lastGrade', 'lastAt', 'firstAt', 'mySentences'];
const KIND_LABEL = { correction: '교정', keeper: '그대로 OK', phrase: '표현' };
const TYPE_LABEL = {
  flip: '👀 무슨 뜻?', fix: '✏️ 더 자연스럽게 말하면?', ab: '🤔 어느 쪽이 자연스러울까?',
  cloze: '🧩 빈칸을 채워보세요', produce: '🗣️ 영어로 말해보세요', choose: '🎯 뜻에 맞는 표현은?', listen: '🎧 듣고 뜻을 떠올려보세요',
  apply: '🎤 내 상황으로 말해보세요', build: '🧱 문장을 조립해보세요',
};
/** 보기를 눌러 답하는 유형 (정답 보기 버튼 없음) */
const CHOICE = new Set(['choose', 'ab', 'build']);

const App = {
  cards: new Map(), settings: { ...DEFAULTS }, days: {},
  session: null, last: null, lastResult: null, draft: null, retryIds: [],
  list: { deck: 'mine', q: '', stage: -1 }, installEvt: null,
};

const patternHtml = (c) => (c.pattern ? `<div class="pattern"><span>🧱 문장 구조</span><code>${esc(c.pattern[0])}</code>${c.pattern[1] ? `<small>${esc(c.pattern[1])}</small>` : ''}</div>` : '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const allCards = () => [...App.cards.values()];
const mineCards = () => allCards().filter((c) => c.deck === 'mine');

// ---------------- 데이터 ----------------
async function load() {
  await db.openDB();
  const saved = await db.getAll('cards');
  const byId = new Map(saved.map((c) => [c.id, c]));
  for (const p of PACK) {
    const s = byId.get(p.id);
    const card = { ...p, srs: null, usedIt: 0 };
    if (s) for (const k of STATE_KEYS) if (s[k] !== undefined) card[k] = s[k];
    App.cards.set(p.id, card);
    byId.delete(p.id);
  }
  for (const c of byId.values()) if (c.deck === 'mine') App.cards.set(c.id, c);
  App.settings = { ...DEFAULTS, ...(await db.getMeta('settings', {})) };
  App.days = await db.getMeta('days', {});
  configureFx(App.settings);
}

function saveCard(c) {
  if (c.deck !== 'mine') {
    const rec = { id: c.id, deck: c.deck };
    for (const k of STATE_KEYS) if (c[k] !== undefined) rec[k] = c[k];
    return db.put('cards', rec);
  }
  return db.put('cards', c);
}

const saveSettings = () => { configureFx(App.settings); return db.setMeta('settings', App.settings); };

function streakInfo() {
  const active = (k) => App.days[k] && App.days[k].n > 0;
  const keys = Object.keys(App.days).filter(active).sort();
  const today = dayKey();
  if (!keys.length) return { streak: 0, todayDone: false, freezes: 0 };
  const d = new Date(keys[0] + 'T00:00:00');
  const end = new Date(today + 'T00:00:00');
  let streak = 0;
  let freezes = 0;
  while (d < end) {
    const k = dayKey(d.getTime());
    if (active(k)) { streak++; if (streak % 7 === 0) freezes = Math.min(2, freezes + 1); }
    else if (streak > 0 && freezes > 0) freezes--;
    else streak = 0;
    d.setDate(d.getDate() + 1);
  }
  const todayDone = active(today);
  if (todayDone) streak++;
  return { streak, todayDone, freezes };
}

function stageCounts(cards) {
  const n = [0, 0, 0, 0, 0];
  for (const c of cards) n[stageOf(c)]++;
  return n;
}

function dueLabel(c) {
  if (!c.srs) return '새 표현';
  const days = Math.round((c.srs.due - Date.now()) / DAY);
  if (c.srs.due <= Date.now()) return '복습할 때';
  if (days <= 0) return '오늘';
  if (days === 1) return '내일';
  if (days < 30) return `${days}일 후`;
  return `${Math.round(days / 30)}달 후`;
}

// ---------------- 공통 UI ----------------
function toast(msg, ms = 1800) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), ms);
}

function tabbar(active) {
  const tabs = [['/', '🏠', '홈'], ['/add', '➕', '추가'], ['/list', '📚', '목록'], ['/settings', '⚙️', '설정']];
  return `<nav class="tabbar">${tabs.map(([p, i, l]) => `<a href="#${p}" class="${active === p ? 'on' : ''}"><span>${i}</span>${l}</a>`).join('')}</nav>`;
}

function shell(html, tab) {
  document.body.classList.remove('playing');
  $app.innerHTML = `<main class="screen">${html}</main>${tabbar(tab)}`;
}

function openSheet(html, onClick) {
  closeSheet();
  const el = document.createElement('div');
  el.className = 'sheet-backdrop';
  el.innerHTML = `<div class="sheet" role="dialog"><div class="sheet-handle"></div>${html}</div>`;
  el.addEventListener('click', (e) => {
    if (e.target === el) return closeSheet();
    onClick && onClick(e);
  });
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('open'));
  return el;
}
function closeSheet() { document.querySelectorAll('.sheet-backdrop').forEach((s) => s.remove()); }

const diffRight = (d) => d.b.map((x) => (x.add ? `<mark class="add">${esc(x.w)}</mark>` : esc(x.w))).join(' ');
const diffWrong = (d) => d.a.map((x) => (x.del ? `<del>${esc(x.w)}</del>` : esc(x.w))).join(' ');

function exampleHtml(card) {
  if (!card.example) return '';
  const span = findSpan(card.example, card.text);
  if (!span) return esc(card.example);
  const s = card.example;
  return esc(s.slice(0, span.start)) + `<b>${esc(s.slice(span.start, span.end))}</b>` + esc(s.slice(span.end));
}

async function copyText(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { toast('복사에 실패했어요'); }
}

function coachPrompt(cards) {
  const base = (App.settings.coachPrompt || DEFAULT_COACH_PROMPT).trim();
  const line = (c) => `- ${c.text}${c.meaning ? ` (${c.meaning})` : ''}`;
  const words = cards.filter((c) => c.deck === 'voc');
  const exprs = cards.filter((c) => c.deck !== 'voc');
  let out = base;
  if (exprs.length) {
    out += `

Today's practice:
Let's do a short, realistic workplace role-play. Create situations where I naturally need to use each expression below.
Ask me one question at a time, wait for my answer, and correct anything unnatural before moving on.
${exprs.map(line).join('\n')}`;
  }
  if (words.length) {
    out += `

${VOCAB_COACH_PROMPT}

Vocabulary to practice:
${words.map(line).join('\n')}`;
  }
  return out;
}

// ---------------- 홈 ----------------
function renderHome() {
  const cards = allCards();
  const counts = todayCounts(cards, App.settings);
  const { streak, todayDone, freezes } = streakInfo();
  const today = App.days[dayKey()] || { n: 0 };
  const goal = App.settings.size;
  const pct = Math.min(100, Math.round((today.n / goal) * 100));
  const mine = mineCards();
  const sc = stageCounts(cards.filter((c) => c.srs));
  const pool = [...mine.filter((c) => c.meaning || c.kind === 'correction'), ...cards.filter((c) => c.deck === 'qa')];
  const tod = pool[hashStr(dayKey()) % pool.length];
  const mistakes = cards.filter((c) => c.lastGrade === 1 && c.lastAt > Date.now() - 7 * DAY).length;

  shell(`
    <header class="top">
      <div class="brand">Phrase<span>Lab</span></div>
      <div class="streak ${todayDone ? 'lit' : ''}" title="연속 학습일">🔥 <b>${streak}</b>${freezes ? `<small>🧊${freezes}</small>` : ''}</div>
    </header>

    <section class="hero">
      <div class="ring" style="--p:${pct}"><div><b>${today.n}</b><small>/${goal}</small></div></div>
      <div class="hero-txt">
        <div class="big">${counts.due ? `복습할 표현 <b>${counts.due}</b>` : today.n >= goal ? '오늘 목표 달성! 🎉' : '오늘도 가볍게 한 판'}</div>
        <div class="sub">내 새 표현 ${counts.newMine} · 팩 새 표현 ${counts.newQa} · 새 단어 ${counts.newVoc}</div>
      </div>
    </section>

    <a class="btn-start" href="#/play?mode=mix"><span>▶</span> 시작 <small>Mix · ${App.settings.size}장</small></a>

    <div class="modes">
      <a class="mode" href="#/play?mode=mine"><i>📝</i><b>내 표현</b><small>${mine.length}개</small></a>
      <button class="mode" data-act="qa"><i>🏢</i><b>표현 팩</b><small>단계별</small></button>
      <a class="mode" href="#/play?mode=blitz"><i>⚡</i><b>Blitz 60</b><small>60초 도전</small></a>
      <a class="mode ${mistakes ? '' : 'dim'}" href="#/play?mode=mistakes"><i>🩹</i><b>틀린 것만</b><small>${mistakes}개</small></a>
      <a class="mode" href="#/play?mode=listen"><i>🎧</i><b>듣기만</b><small>소리로</small></a>
      <button class="mode" data-act="voc"><i>📖</i><b>실전 어휘</b><small>생활·규제</small></button>
    </div>

    ${!mine.length ? `<a class="nudge" href="#/add">📋 오늘 교정받은 표현을 붙여넣어 보세요 <span>→</span></a>` : ''}
    ${App.installEvt ? `<button class="nudge" data-act="install">📲 홈 화면에 앱으로 설치하기 <span>→</span></button>` : ''}

    ${tod ? `<section class="tod" data-act="speak" data-text="${esc(tod.text)}">
      <div class="tod-label">오늘의 표현 <span>🔊</span></div>
      <div class="tod-text">${esc(tod.text)}</div>
      <div class="tod-mean">${esc(tod.meaning || (tod.wrong ? `✏️ ${tod.wrong}` : ''))}</div>
    </section>` : ''}

    <div class="garden">
      ${STAGES.slice(1).map((s, i) => `<div><span>${s.icon}</span><b>${sc[i + 1]}</b><small>${s.name}</small></div>`).join('')}
    </div>
  `, '/');

  $app.onclick = (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'speak') speak(a.dataset.text);
    if (a.dataset.act === 'qa') openCatSheet();
    if (a.dataset.act === 'voc') openVocSheet();
    if (a.dataset.act === 'install') doInstall();
  };
}

function openCatSheet() {
  const qa = allCards().filter((c) => c.deck === 'qa');
  const count = (list) => `${list.filter((c) => c.srs).length}/${list.length}`;
  const groups = PHASE_GROUPS.map((g) => `
    <div class="phase-h">Phase ${g.phase} · ${esc(g.title)}</div>
    ${g.cats.map((k) => `<button class="cat-row" data-cat="${k}"><span>${CATS[k]}</span><small>${count(qa.filter((c) => c.cat === k))}</small></button>`).join('')}`).join('');
  openSheet(`<h3>표현 팩</h3>
    <button class="cat-row all" data-cat=""><span>🎯 ${App.settings.order === 'random' ? '전체 랜덤' : '추천 순서대로'}</span><small>${count(qa)}</small></button>
    ${groups}`, (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    closeSheet();
    location.hash = `#/play?mode=qa${b.dataset.cat ? '&cat=' + b.dataset.cat : ''}`;
  });
}

function openVocSheet() {
  const voc = allCards().filter((c) => c.deck === 'voc');
  const count = (list) => `${list.filter((c) => c.srs).length}/${list.length}`;
  const groups = VOC_GROUPS.map((g) => `
    <div class="phase-h">${esc(g.title)} · ${Math.round(g.share * 100)}%</div>
    ${g.cats.map((k) => `<button class="cat-row" data-cat="${k}"><span>${CATS[k]}</span><small>${count(voc.filter((c) => c.cat === k))}</small></button>`).join('')}`).join('');
  openSheet(`<h3>실전 어휘</h3>
    <p class="hint-sm">하루 새 단어 ${App.settings.vocNew}개 · 생활 30% · 규제 30% · 시험·품질 20% · 핵심 동사·형용사 20% 비율로 섞여 나와요</p>
    <button class="cat-row all" data-cat=""><span>🎯 ${App.settings.order === 'random' ? '전체 랜덤' : '추천 비율대로'}</span><small>${count(voc)}</small></button>
    ${groups}`, (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    closeSheet();
    location.hash = `#/play?mode=voc${b.dataset.cat ? '&cat=' + b.dataset.cat : ''}`;
  });
}

async function doInstall() {
  if (!App.installEvt) return;
  App.installEvt.prompt();
  await App.installEvt.userChoice.catch(() => {});
  App.installEvt = null;
  route();
}

// ---------------- 플레이 ----------------
function startPlay(params) {
  const mode = params.get('mode') || 'mix';
  let queue;
  if (mode === 'retry') {
    queue = App.retryIds.map((id) => App.cards.get(id)).filter(Boolean)
      .map((card) => ({ card, type: chooseType(card, { easy: true, tts: hasTTS(), exclude: ['listen'] }) }));
  } else {
    queue = buildSession(mode, allCards(), App.settings, Date.now(), { tts: hasTTS(), cat: params.get('cat') || '' });
  }
  if (!queue.length) return renderEmpty(mode);
  App.last = null;
  App.session = {
    mode, queue, i: 0, results: [], combo: 0, maxCombo: 0, ups: [], newIds: new Set(),
    requeue: new Map(), startAt: Date.now(), revealed: false, answered: null,
    blitzEnd: mode === 'blitz' ? Date.now() + 60000 : 0, timer: null,
  };
  if (mode === 'blitz') App.session.timer = setInterval(tickBlitz, 200);
  renderPlay();
}

function renderEmpty(mode) {
  shell(`<div class="empty">
    <div class="empty-emoji">${mode === 'mistakes' ? '✨' : '🎉'}</div>
    <h2>${mode === 'mistakes' ? '최근 틀린 표현이 없어요' : mode === 'mine' ? '내 표현이 아직 없어요' : '지금 볼 카드가 없어요'}</h2>
    <p>${mode === 'mine' ? '메모를 붙여넣으면 바로 연습할 수 있어요.' : '다른 모드로 가볍게 한 판 더?'}</p>
    <div class="col">
      ${mode === 'mine' ? '<a class="btn primary" href="#/add">📋 표현 추가하기</a>' : ''}
      <a class="btn" href="#/play?mode=qa">🏢 표현 팩</a>
      <a class="btn" href="#/play?mode=voc">📖 실전 어휘</a>
      <a class="btn" href="#/">홈으로</a>
    </div></div>`, '/');
}

function tickBlitz() {
  const s = App.session;
  if (!s || !s.blitzEnd) return;
  const left = Math.max(0, s.blitzEnd - Date.now());
  const bar = document.querySelector('.bar i');
  const num = document.querySelector('.timer');
  if (bar) bar.style.width = `${(left / 60000) * 100}%`;
  if (num) num.textContent = Math.ceil(left / 1000);
  if (left <= 0) finish();
}

/** 카드 유형별 준비물(보기, 빈칸)을 만들고, 만들 수 없으면 기본 유형으로 바꾼다 */
function prepare(item) {
  if (item.ready) return item;
  const c = item.card;
  const fallback = c.kind === 'correction' ? 'fix' : 'flip';
  if (item.type === 'cloze') {
    item.segs = makeCloze(c);
    if (!item.segs) item.type = fallback;
  }
  if (item.type === 'choose') {
    const ds = pickDistractors(c, allCards(), 2);
    if (ds.length < 2) item.type = fallback;
    else item.opts = shuffle([{ text: c.text, ok: true }, ...ds.map((d) => ({ text: d.text, ok: false }))]);
  }
  if (item.type === 'ab') item.opts = shuffle([{ text: c.text, ok: true }, { text: c.wrong, ok: false }]);
  if (item.type === 'produce' && !c.meaning) item.type = fallback;
  if (item.type === 'build') {
    item.build = makeBuild(c);
    item.picked = [];
    if (!item.build) item.type = fallback;
  }
  item.ready = true;
  return item;
}

function cardInner(item, revealed, answered) {
  const c = item.card;
  const t = item.type;
  const stage = STAGES[stageOf(c)];
  const deckTag = c.deck !== 'mine' ? (CATS[c.cat] || 'QA Lab') : `📝 ${KIND_LABEL[c.kind] || '내 표현'}`;
  const d = c.kind === 'correction' && c.wrong ? diffWords(c.wrong, c.text) : null;
  let front = '';
  let back = '';
  const meaningLine = c.meaning ? `<div class="meaning">${esc(c.meaning)}</div>` : '';
  const noteLine = c.note ? `<div class="note">💡 ${esc(c.note)}</div>` : '';
  const mine = (c.mySentences || []).filter(Boolean);

  switch (t) {
    case 'flip':
      front = `<div class="en big">${esc(c.text)}</div>${c.example ? `<div class="ex">${exampleHtml(c)}</div>` : ''}`;
      back = c.meaning ? meaningLine + noteLine
        : `<div class="meaning ok">✅ 그대로 써도 자연스러운 문장</div>${noteLine}<div class="hint-sm">목록에서 한글 뜻을 넣으면 더 다양한 문제로 나와요</div>`;
      break;
    case 'fix':
      front = `<div class="quote wrong">${revealed && d ? diffWrong(d) : esc(c.wrong)}</div>${c.meaning ? `<div class="hint">뜻: ${esc(c.meaning)}</div>` : ''}`;
      back = `<div class="en big right">${d ? diffRight(d) : esc(c.text)}</div>${noteLine}`;
      break;
    case 'cloze': {
      const segs = item.segs.map((s) => (s.b !== undefined
        ? (revealed ? `<mark class="add">${esc(s.b)}</mark>` : `<span class="blank">${esc(s.hint)}</span>`)
        : esc(s.t))).join('');
      front = `<div class="en cloze">${segs}</div>
        ${c.kind === 'correction' ? `<div class="hint">내가 말한 문장: <i>${esc(c.wrong)}</i></div>` : c.meaning ? `<div class="hint">뜻: ${esc(c.meaning)}</div>` : ''}`;
      back = c.deck !== 'mine' ? `<div class="en mid">${esc(c.text)}</div>${noteLine}` : noteLine;
      break;
    }
    case 'produce':
      front = `<div class="ko big">${esc(c.meaning)}</div>${c.kind === 'correction' ? '<div class="hint">교정받았던 문장이에요</div>' : ''}${c.note && !revealed ? '' : ''}`;
      back = `<div class="en big right">${esc(c.text)}</div>${c.example ? `<div class="ex">${exampleHtml(c)}</div>` : ''}${noteLine}`;
      break;
    case 'choose':
    case 'ab': {
      const prompt = t === 'ab' ? '' : `<div class="ko big">${esc(c.meaning)}</div>`;
      const opts = item.opts.map((o, i) => {
        let cls = '';
        if (answered) { if (o.ok) cls = 'correct'; else if (answered.pick === i) cls = 'wrong'; }
        return `<button class="opt ${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}>${esc(o.text)}</button>`;
      }).join('');
      front = `${prompt}<div class="opts">${opts}</div>`;
      if (answered) back = t === 'ab' ? (d ? `<div class="en right mid">${diffRight(d)}</div>` : '') + meaningLine + noteLine : (c.example ? `<div class="ex">${exampleHtml(c)}</div>` : '') + noteLine;
      break;
    }
    case 'listen':
      front = `<div class="listen">
          <button class="big-speak" data-act="say">🔊</button>
          <button class="slow-speak" data-act="say-slow">🐢 천천히</button>
        </div>`;
      back = `<div class="en mid">${esc(c.text)}</div>${meaningLine}${noteLine}`;
      break;
    case 'apply':
      front = `<div class="en big">${esc(c.text)}</div>${meaningLine}
        <textarea id="apply-input" class="apply-in" rows="2" placeholder="이 표현으로 내 업무 상황 문장을 말하거나 적어보세요 (키보드 🎤 음성 입력 OK)">${esc(item.applyText || '')}</textarea>`;
      back = `${c.example ? `<div class="ex">예문: ${exampleHtml(c)}</div>` : ''}${noteLine}
        ${mine.length ? `<div class="mine-list"><b>📝 내가 만든 문장</b>${mine.slice(0, 3).map((m) => `<div>${esc(m)}</div>`).join('')}</div>` : ''}`;
      break;
    case 'build': {
      const b = item.build;
      const picked = item.picked || [];
      const prompt = c.kind === 'correction' && c.wrong
        ? `<div class="hint">내가 말한 문장을 자연스럽게 고쳐 조립해보세요</div><div class="quote wrong">${answered && d ? diffWrong(d) : esc(c.wrong)}</div>${c.meaning ? `<div class="hint">뜻: ${esc(c.meaning)}</div>` : ''}`
        : `<div class="ko big">${esc(c.meaning)}</div>`;
      const placed = picked.map((ci, k) => {
        const w = b.chips[ci].w;
        return `<button class="chip-w placed" data-unpick="${k}" ${answered ? 'disabled' : ''}>${esc(k === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w)}</button>`;
      }).join('');
      const line = `<div class="build-line ${answered ? (answered.ok ? 'ok' : 'bad') : ''}">${placed || '<span class="ph">아래 조각을 순서대로 누르세요</span>'}${b.tail ? `<span class="tail">${esc(b.tail)}</span>` : ''}</div>`;
      const pool = answered ? '' : `<div class="build-pool">${b.chips.map((ch, i) => {
        const used = picked.includes(i);
        return `<button class="chip-w ${used ? 'ghost' : ''}" data-pick="${i}" ${used ? 'disabled' : ''}>${esc(ch.w)}</button>`;
      }).join('')}</div>`;
      front = prompt + line + pool;
      if (answered) {
        back = (answered.ok ? '' : `<div class="en mid right">${d ? diffRight(d) : esc(c.text)}</div>`)
          + (c.kind === 'correction' ? '' : c.example ? `<div class="ex">${exampleHtml(c)}</div>` : '') + noteLine;
        if (!back && !c.pattern) back = `<div class="meaning ok">✅ 정확해요!</div>`;
      }
      break;
    }
  }
  if (back || (t === 'build' && answered)) back += patternHtml(c);
  if (t !== 'apply' && mine.length && back) back += `<div class="mine-line">📝 내 문장: ${esc(mine[0])}</div>`;

  return `
    <div class="card-head">
      <span class="chip type">${TYPE_LABEL[t]}</span>
      <span class="chip">${stage.icon}</span>
    </div>
    <div class="front">${front}</div>
    <div class="back">${back}</div>
    <div class="card-foot">
      <span class="deck">${esc(deckTag)}</span>
      ${t !== 'listen' ? `<button class="icon-btn" data-act="say" aria-label="발음 듣기">🔊</button>` : ''}
    </div>
    <div class="stamp right">알아</div><div class="stamp left">몰라</div><div class="stamp up">애매</div>`;
}

function renderPlay() {
  const s = App.session;
  if (!s) return;
  document.body.classList.add('playing');
  const item = prepare(s.queue[s.i]);
  const isChoice = CHOICE.has(item.type);
  const revealed = (s.revealed && !isChoice) || (isChoice && !!s.answered);
  const still = s.shownFor === item; // 같은 카드 다시 그릴 때는 등장 애니메이션 생략
  const progress = s.mode === 'blitz' ? Math.max(0, (s.blitzEnd - Date.now()) / 600) : (s.i / s.queue.length) * 100;

  let controls;
  if (item.type === 'build' && !s.answered) {
    controls = `<div class="row build-ctrl">
        <button class="btn" data-act="build-reset">↺ 다시</button>
        <button class="btn" data-act="build-giveup">🤷 모르겠어요</button>
      </div>`;
  } else if (isChoice) {
    controls = s.answered && (!s.answered.ok || s.answered.wait)
      ? `<button class="btn primary wide" data-act="next">다음 →</button>`
      : `<div class="ctrl-hint">${s.mode === 'blitz' ? '빠르게!' : '하나를 골라보세요'}</div>`;
  } else if (!revealed) {
    controls = `<button class="btn reveal wide" data-act="reveal">👀 정답 보기</button>`;
  } else {
    controls = `
      <div class="grade">
        <button class="g bad" data-g="1">← 몰라</button>
        <button class="g hard" data-g="2">↑ 애매</button>
        <button class="g good" data-g="3">알아 →</button>
      </div>
      <button class="used" data-act="used">💬 실제로 써먹었어요</button>`;
  }

  $app.innerHTML = `
    <div class="play">
      <header class="play-top">
        <button class="icon-btn" data-act="quit" aria-label="그만하기">✕</button>
        <div class="bar"><i style="width:${progress}%"></i></div>
        ${s.mode === 'blitz' ? `<b class="timer">${Math.ceil(Math.max(0, s.blitzEnd - Date.now()) / 1000)}</b>` : `<span class="count">${s.i + 1}/${s.queue.length}</span>`}
        <button class="icon-btn ${App.last ? '' : 'hidden'}" data-act="undo" aria-label="되돌리기">↶</button>
      </header>
      <div class="combo ${s.combo >= 3 ? 'on' : ''}">🔥 ${s.combo} 콤보</div>
      <div class="deck-area">
        <div class="card t-${item.type} ${revealed ? 'revealed' : ''} ${still ? 'still' : ''}" id="card">${cardInner(item, revealed, s.answered)}</div>
      </div>
      <footer class="controls">${controls}</footer>
    </div>`;

  if (!s.shownFor || s.shownFor !== item) {
    s.shownFor = item;
    s.shownAt = Date.now();
    if (item.type === 'listen') setTimeout(() => speak(item.card.text), 250);
  }
  attachSwipe(document.getElementById('card'), {
    canSwipe: () => s.revealed && !isChoice,
    onTap: () => { if (!s.revealed && !isChoice) reveal(); },
    onSwipe: (dir) => grade(dir === 'right' ? quickGrade() : dir === 'up' ? 2 : 1, { dir }),
  });
  $app.onclick = onPlayClick;
}

function quickGrade() {
  const s = App.session;
  return s.revealAt && s.revealAt - s.shownAt < 2500 && ['flip', 'listen', 'fix'].includes(s.queue[s.i].type) ? 4 : 3;
}

function reveal() {
  const s = App.session;
  const item = s.queue[s.i];
  const ta = document.getElementById('apply-input');
  if (ta) item.applyText = ta.value.trim();
  s.revealed = true;
  s.revealAt = Date.now();
  fx.tap();
  if (App.settings.autoSpeak && item.type !== 'listen') speak(item.card.text);
  renderPlay();
}

function onPlayClick(e) {
  const s = App.session;
  if (!s) return;
  const el = e.target.closest('[data-act],[data-g],[data-opt],[data-pick],[data-unpick]');
  if (!el) return;
  e.stopPropagation();
  const item = s.queue[s.i];
  if (el.dataset.pick !== undefined) return pickChip(+el.dataset.pick);
  if (el.dataset.unpick !== undefined) return unpickChip(+el.dataset.unpick);
  if (el.dataset.g) return grade(+el.dataset.g === 3 ? quickGrade() : +el.dataset.g);
  if (el.dataset.opt !== undefined) return answerChoice(+el.dataset.opt);
  switch (el.dataset.act) {
    case 'reveal': return reveal();
    case 'say': return speak(item.card.text);
    case 'say-slow': return speak(item.card.text, true);
    case 'quit': return quit();
    case 'undo': return undo();
    case 'next': return grade(s.answered && s.answered.ok ? s.answered.g || 3 : 1);
    case 'used': return grade(4, { usedIt: true });
    case 'build-reset': if (!s.answered) { item.picked = []; renderPlay(); } return;
    case 'build-giveup': return finishBuild(false);
  }
}

// ---------------- 문장 조립 ----------------
function pickChip(i) {
  const s = App.session;
  const item = s.queue[s.i];
  if (s.answered || item.picked.includes(i)) return;
  item.picked.push(i);
  fx.tap();
  if (item.picked.length === item.build.target.length) return finishBuild(buildOk(item.build, item.picked));
  renderPlay();
}

function unpickChip(k) {
  const s = App.session;
  const item = s.queue[s.i];
  if (s.answered) return;
  item.picked.splice(k, 1);
  renderPlay();
}

function finishBuild(ok) {
  const s = App.session;
  if (s.answered) return;
  const item = s.queue[s.i];
  const c = item.card;
  if (App.settings.autoSpeak || !ok) speak(c.text);
  if (ok) {
    const fast = Date.now() - s.shownAt < item.build.target.length * 1200;
    // 문장 구조 해설이 있으면 읽을 시간을 주고, 없으면 바로 다음 카드로
    s.answered = { ok: true, g: fast ? 4 : 3, wait: !!c.pattern };
    renderPlay();
    if (!c.pattern) setTimeout(() => { if (App.session === s && s.answered && s.queue[s.i] === item) grade(s.answered.g); }, 900);
  } else {
    s.answered = { ok: false };
    fx.bad();
    renderPlay();
  }
}

function answerChoice(i) {
  const s = App.session;
  if (s.answered) return;
  const item = s.queue[s.i];
  const ok = item.opts[i].ok;
  const fast = Date.now() - s.shownAt < 3000;
  s.answered = { pick: i, ok };
  if (ok) {
    fx.tap();
    renderPlay();
    setTimeout(() => { if (App.session === s && s.answered) grade(fast && item.type === 'choose' ? 4 : 3); }, s.mode === 'blitz' ? 350 : 750);
  } else {
    if (App.settings.autoSpeak) speak(item.card.text);
    fx.bad();
    renderPlay();
  }
}

function snapshot(c) {
  return { srs: c.srs, usedIt: c.usedIt || 0, lastGrade: c.lastGrade, lastAt: c.lastAt, firstAt: c.firstAt };
}

function grade(g, opt = {}) {
  const s = App.session;
  if (!s || s.grading) return;
  const item = s.queue[s.i];
  const c = item.card;
  const now = Date.now();
  const k = dayKey(now);
  App.last = {
    i: s.i, queue: s.queue.slice(), requeue: new Map(s.requeue), card: c, prev: snapshot(c),
    combo: s.combo, maxCombo: s.maxCombo, results: s.results.length, ups: s.ups.length,
    day: { ...(App.days[k] || { n: 0, ok: 0 }) }, wasNew: !c.srs,
  };

  const before = stageOf(c);
  if (!c.srs) s.newIds.add(c.id);
  c.srs = review(c.srs, g, now);
  if (opt.usedIt) { c.usedIt = (c.usedIt || 0) + 1; c.srs = usedItBoost(c.srs, now); }
  if (!c.firstAt) c.firstAt = now;
  c.lastGrade = g;
  c.lastAt = now;
  if (item.type === 'apply') {
    const ta = document.getElementById('apply-input');
    const said = ((ta && ta.value) || item.applyText || '').trim();
    if (said) c.mySentences = [said, ...(c.mySentences || []).filter((x) => x !== said)].slice(0, 5);
  }
  const after = stageOf(c);
  saveCard(c);
  db.put('logs', { cardId: c.id, g, type: item.type, at: now, ms: now - s.shownAt });

  const day = App.days[k] || { n: 0, ok: 0 };
  day.n++;
  if (g >= 3) day.ok++;
  App.days[k] = day;
  db.setMeta('days', App.days);

  s.results.push({ id: c.id, g, type: item.type });
  if (g >= 3) { s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo); } else s.combo = 0;

  if (after > before && before > 0) {
    s.ups.push({ id: c.id, from: before, to: after });
    fx.levelUp();
    const short = c.text.length > 28 ? c.text.slice(0, 26).trimEnd() + '…' : c.text;
    toast(`${STAGES[after].icon} ${STAGES[after].name} 단계로 성장! · ${short}`);
  } else if (g >= 3) {
    fx.good(s.combo);
    if (s.combo > 0 && s.combo % 5 === 0) toast(`🔥 ${s.combo} 콤보!`, 1000);
  } else if (g === 2) fx.hard();
  else if (!CHOICE.has(item.type)) fx.bad();

  // 문장 구성 카드는 처음 익힌 직후 같은 판에서 '조립'으로 한 번 더
  if (item.type === 'build') (s.builtFor ||= new Set()).add(c.id);
  if (g >= 2 && ['flip', 'fix'].includes(item.type) && s.mode !== 'blitz' && s.mode !== 'listen'
    && (STRUCT_CATS.has(c.cat) || c.kind === 'correction') && (s.extraBuilds || 0) < 3
    && !(s.builtFor ||= new Set()).has(c.id) && availableTypes(c).has('build')) {
    s.builtFor.add(c.id);
    s.extraBuilds = (s.extraBuilds || 0) + 1;
    s.queue.splice(Math.min(s.queue.length, s.i + 3), 0, { card: c, type: 'build' });
  }

  if (g === 1 && s.mode !== 'blitz') {
    const n = s.requeue.get(c.id) || 0;
    if (n < 2) {
      s.requeue.set(c.id, n + 1);
      const pos = Math.min(s.queue.length, s.i + 4);
      const exclude = ['listen', 'produce', 'apply', ...(n > 0 ? ['build'] : [])]; // 두 번째 재출제는 조립 말고 뜻 확인으로
      s.queue.splice(pos, 0, { card: c, type: chooseType(c, { easy: true, tts: hasTTS(), exclude }) });
    }
  }

  const el = document.getElementById('card');
  const dir = opt.dir || (g >= 3 ? 'right' : g === 2 ? 'up' : 'left');
  s.grading = true;
  if (el) {
    el.style.transition = 'transform .22s ease-in, opacity .22s';
    el.style.transform = dir === 'right' ? 'translate(120vw, -20px) rotate(18deg)' : dir === 'left' ? 'translate(-120vw, -20px) rotate(-18deg)' : 'translate(0, -110vh)';
    el.style.opacity = '0.4';
  }
  setTimeout(() => {
    s.grading = false;
    if (App.session !== s) return;
    s.i++;
    s.revealed = false;
    s.revealAt = 0;
    s.answered = null;
    if (s.i >= s.queue.length || (s.blitzEnd && Date.now() >= s.blitzEnd)) finish();
    else renderPlay();
  }, el ? 200 : 0);
}

function undo() {
  const L = App.last;
  const s = App.session;
  if (!L || !s) return;
  Object.assign(L.card, L.prev);
  saveCard(L.card);
  if (L.wasNew) s.newIds.delete(L.card.id);
  Object.assign(s, { queue: L.queue, requeue: L.requeue, i: L.i, combo: L.combo, maxCombo: L.maxCombo, revealed: true, answered: null });
  if (s.queue[s.i].picked) s.queue[s.i].picked = [];
  s.results.length = L.results;
  s.ups.length = L.ups;
  App.days[dayKey()] = L.day;
  db.setMeta('days', App.days);
  App.last = null;
  toast('↶ 되돌렸어요', 900);
  renderPlay();
}

function quit() {
  const s = App.session;
  if (s && s.results.length) return finish();
  stopSession();
  location.hash = '#/';
}

function stopSession() {
  const s = App.session;
  if (s && s.timer) clearInterval(s.timer);
  App.session = null;
  if (hasTTS()) speechSynthesis.cancel();
}

function finish() {
  const s = App.session;
  if (!s) return;
  const againIds = [...new Set(s.results.filter((r) => r.g === 1).map((r) => r.id))];
  App.lastResult = {
    mode: s.mode, n: s.results.length, ok: s.results.filter((r) => r.g >= 3).length,
    maxCombo: s.maxCombo, ups: s.ups.slice(), planted: s.newIds.size, againIds,
    ids: [...new Set(s.results.map((x) => x.id))],
    secs: Math.round((Date.now() - s.startAt) / 1000),
  };
  stopSession();
  location.hash = '#/result';
}

// ---------------- 스와이프 ----------------
function attachSwipe(el, { canSwipe, onTap, onSwipe }) {
  if (!el) return;
  let sx = 0; let sy = 0; let dx = 0; let dy = 0; let active = false; let moved = false;
  const stamps = { right: el.querySelector('.stamp.right'), left: el.querySelector('.stamp.left'), up: el.querySelector('.stamp.up') };
  const setStamps = () => {
    stamps.right.style.opacity = Math.max(0, Math.min(1, dx / 90));
    stamps.left.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    stamps.up.style.opacity = Math.abs(dx) < 60 ? Math.max(0, Math.min(1, -dy / 90)) : 0;
  };
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input, textarea')) return;
    active = true; moved = false; sx = e.clientX; sy = e.clientY; dx = dy = 0;
    el.setPointerCapture(e.pointerId);
    el.style.transition = 'none';
  });
  el.addEventListener('pointermove', (e) => {
    if (!active) return;
    dx = e.clientX - sx; dy = e.clientY - sy;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
    if (!canSwipe()) return;
    el.style.transform = `translate(${dx}px, ${Math.min(dy, 0) * 0.9}px) rotate(${dx / 20}deg)`;
    setStamps();
  });
  const end = () => {
    if (!active) return;
    active = false;
    el.style.transition = '';
    if (!moved) { el.style.transform = ''; onTap(); return; }
    if (canSwipe()) {
      if (dx > 90) return onSwipe('right');
      if (dx < -90) return onSwipe('left');
      if (dy < -90) return onSwipe('up');
    }
    el.style.transform = '';
    dx = dy = 0;
    setStamps();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

document.addEventListener('keydown', (e) => {
  const s = App.session;
  if (!s || e.target.closest('input, textarea')) return;
  const item = s.queue[s.i];
  const isChoice = item && CHOICE.has(item.type);
  if (isChoice && !s.answered && /^[1-3]$/.test(e.key) && item.opts && item.opts[+e.key - 1]) return answerChoice(+e.key - 1);
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (isChoice && s.answered && (!s.answered.ok || s.answered.wait)) grade(s.answered.ok ? s.answered.g || 3 : 1);
    else if (!s.revealed && !isChoice) reveal();
    return;
  }
  if (!s.revealed || isChoice) return;
  if (e.key === 'ArrowRight') grade(quickGrade(), { dir: 'right' });
  if (e.key === 'ArrowLeft') grade(1, { dir: 'left' });
  if (e.key === 'ArrowUp') grade(2, { dir: 'up' });
});

// ---------------- 결과 ----------------
function renderResult() {
  const r = App.lastResult;
  if (!r) { location.hash = '#/'; return; }
  const acc = r.n ? Math.round((r.ok / r.n) * 100) : 0;
  const { streak } = streakInfo();
  const emoji = acc >= 90 ? '🏆' : acc >= 70 ? '🎉' : acc >= 40 ? '💪' : '🌱';
  const ups = r.ups.map((u) => {
    const c = App.cards.get(u.id);
    return c ? `<li><span>${STAGES[u.from].icon}→${STAGES[u.to].icon}</span>${esc(c.text)}</li>` : '';
  }).join('');
  const again = r.againIds.map((id) => App.cards.get(id)).filter(Boolean).map((c) =>
    `<li data-act="speak" data-text="${esc(c.text)}"><b>${esc(c.text)}</b><small>${esc(c.meaning || (c.wrong ? '✏️ ' + c.wrong : ''))}</small></li>`).join('');

  shell(`
    <div class="result">
      <div class="r-emoji">${emoji}</div>
      <h1>${r.n}장 완료${r.mode === 'blitz' ? ' ⚡' : ''}</h1>
      <p class="r-sub">${r.secs}초 · 오늘 ${App.days[dayKey()]?.n || 0}장</p>
      <div class="stats3">
        <div><b>${acc}%</b><small>알았음</small></div>
        <div><b>${r.maxCombo}</b><small>최대 콤보</small></div>
        <div><b>🔥${streak}</b><small>연속일</small></div>
      </div>
      ${r.planted ? `<div class="r-box">🌱 새로 심은 표현 <b>${r.planted}</b>개</div>` : ''}
      ${ups ? `<div class="r-box"><div class="r-title">자라난 표현</div><ul class="r-list">${ups}</ul></div>` : ''}
      ${again ? `<div class="r-box"><div class="r-title">다시 볼 표현 <small>탭하면 발음</small></div><ul class="r-list again">${again}</ul></div>` : ''}
      <div class="col">
        ${r.againIds.length ? `<button class="btn primary" data-act="retry">🩹 틀린 것만 다시 (${r.againIds.length})</button>` : ''}
        <a class="btn ${r.againIds.length ? '' : 'primary'}" href="#/play?mode=${r.mode === 'retry' ? 'mix' : r.mode}">▶ 한 판 더</a>
        <button class="btn" data-act="coach">🎙️ 이 표현들로 AI 롤플레이 (프롬프트 복사)</button>
        <a class="btn ghost" href="#/">홈</a>
      </div>
    </div>`, '/');
  $app.onclick = (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'speak') speak(a.dataset.text);
    if (a.dataset.act === 'retry') { App.retryIds = r.againIds; location.hash = '#/play?mode=retry&t=' + Date.now(); }
    if (a.dataset.act === 'coach') {
      const ids = [...r.againIds, ...(r.ids || []).filter((id) => !r.againIds.includes(id))];
      copyText(coachPrompt(ids.map((id) => App.cards.get(id)).filter(Boolean).slice(0, 15)), '복사했어요. ChatGPT·Claude 음성 대화에 붙여넣으세요');
    }
  };
}

// ---------------- 추가 (붙여넣기) ----------------
function renderAdd() {
  const d = App.draft || { text: '', items: null };
  App.draft = d;
  shell(`
    <header class="top"><div class="title">표현 추가</div></header>
    <textarea id="memo" class="memo" placeholder="메모를 그대로 붙여넣으세요.&#10;&#10;예)&#10;I'm agree with you.  →  I agree with you.&#10;That makes sense.  →  그대로 사용 가능&#10;push back on - 이의를 제기하다">${esc(d.text)}</textarea>
    <div class="row">
      <button class="btn" data-act="paste">📋 붙여넣기</button>
      <button class="btn primary" data-act="parse">정리하기</button>
    </div>
    <details class="help">
      <summary>지원하는 형식</summary>
      <ul>
        <li><b>내 문장 [탭] 더 자연스러운 표현</b> → 교정 카드 (바뀐 부분 자동 강조)</li>
        <li><b>문장 [탭] 그대로 사용 가능</b> → 그대로 써도 되는 문장</li>
        <li><b>표현 - 뜻</b>, <b>표현 → 고친 표현</b>, 표 형식, 표현만 한 줄도 OK</li>
        <li>세 번째 열에 한글 뜻, 네 번째 열에 메모, 다섯 번째 열에 예문을 넣을 수 있어요 (예문이 있으면 빈칸 문제로도 나와요)</li>
      </ul>
    </details>
    <details class="help">
      <summary>🤖 한글 뜻까지 한 번에 (무료)</summary>
      <p>Claude·ChatGPT 무료 앱에 아래 프롬프트와 메모를 함께 보내고, 받은 표를 여기 붙여넣으면 뜻·뉘앙스까지 채워집니다.</p>
      <button class="btn" data-act="copy-prompt">프롬프트 복사</button>
    </details>
    <div id="preview">${d.items ? previewHtml(d) : ''}</div>
  `, '/add');

  const memo = document.getElementById('memo');
  memo.addEventListener('input', () => { d.text = memo.value; });
  $app.onclick = async (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'paste') {
      try {
        const txt = await navigator.clipboard.readText();
        if (!txt) return toast('클립보드가 비어 있어요');
        memo.value = d.text ? d.text + '\n' + txt : txt;
        d.text = memo.value;
        doParse();
      } catch { toast('입력칸을 길게 눌러 붙여넣어 주세요'); memo.focus(); }
    }
    if (a.dataset.act === 'parse') doParse();
    if (a.dataset.act === 'copy-prompt') {
      try { await navigator.clipboard.writeText(AI_PROMPT + (d.text || '')); toast('복사했어요. AI 앱에 붙여넣으세요'); }
      catch { toast('복사에 실패했어요'); }
    }
    if (a.dataset.act === 'save') saveDraft();
    if (a.dataset.act === 'clear') { App.draft = null; renderAdd(); }
  };
  document.getElementById('preview').addEventListener('input', onPreviewInput);
  document.getElementById('preview').addEventListener('change', onPreviewInput);
}

function doParse() {
  const d = App.draft;
  const { items, skipped } = parseMemo(d.text);
  const existing = new Set(mineCards().map((c) => normalize(c.text)));
  const seen = new Set();
  d.items = items.map((it) => {
    const key = normalize(it.text);
    const dup = existing.has(key) || seen.has(key);
    seen.add(key);
    return { ...it, dup, on: !dup };
  });
  d.skipped = skipped;
  if (!items.length) toast('인식된 표현이 없어요. 형식을 확인해 주세요');
  document.getElementById('preview').innerHTML = previewHtml(d);
}

function previewHtml(d) {
  if (!d.items || !d.items.length) return '';
  const n = d.items.filter((i) => i.on).length;
  const rows = d.items.map((it, i) => {
    const diff = it.kind === 'correction' && it.wrong ? diffWords(it.wrong, it.text) : null;
    return `<div class="pv ${it.on ? '' : 'off'}" data-i="${i}">
      <label class="chk"><input type="checkbox" data-f="on" ${it.on ? 'checked' : ''}></label>
      <div class="pv-body">
        <div class="pv-tags"><span class="badge k-${it.kind}">${KIND_LABEL[it.kind]}</span>${it.dup ? '<span class="badge dup">이미 있음</span>' : ''}</div>
        ${diff ? `<div class="pv-wrong">${diffWrong(diff)}</div><div class="pv-arrow">↓</div>` : ''}
        <input class="pv-in en" data-f="text" value="${esc(it.text)}" aria-label="표현">
        <input class="pv-in" data-f="meaning" value="${esc(it.meaning)}" placeholder="한글 뜻 (선택)" aria-label="한글 뜻">
      </div>
    </div>`;
  }).join('');
  return `
    <div class="pv-head"><b>${d.items.length}개 인식</b>${d.skipped && d.skipped.length ? `<small>건너뜀 ${d.skipped.length}줄</small>` : ''}</div>
    ${rows}
    <div class="row sticky-save">
      <button class="btn ghost" data-act="clear">지우기</button>
      <button class="btn primary" data-act="save" ${n ? '' : 'disabled'}>${n}개 저장</button>
    </div>`;
}

function onPreviewInput(e) {
  const row = e.target.closest('.pv');
  if (!row) return;
  const it = App.draft.items[+row.dataset.i];
  const f = e.target.dataset.f;
  if (f === 'on') {
    it.on = e.target.checked;
    row.classList.toggle('off', !it.on);
    const n = App.draft.items.filter((x) => x.on).length;
    const btn = document.querySelector('[data-act="save"]');
    btn.textContent = `${n}개 저장`;
    btn.disabled = !n;
  } else if (f) it[f] = e.target.value;
}

async function saveDraft() {
  const d = App.draft;
  const now = Date.now();
  const picked = d.items.filter((i) => i.on && i.text.trim());
  const cards = picked.map((it, i) => ({
    id: 'm:' + now.toString(36) + i.toString(36) + Math.random().toString(36).slice(2, 6),
    deck: 'mine', kind: it.kind, text: it.text.trim(), wrong: it.wrong || '',
    meaning: (it.meaning || '').trim(), note: it.note || '', example: it.example || '',
    createdAt: now - i, srs: null, usedIt: 0,
  }));
  await db.putMany('cards', cards);
  for (const c of cards) App.cards.set(c.id, c);
  App.draft = null;
  toast(`✅ ${cards.length}개 저장했어요`);
  fx.good(0);
  location.hash = '#/';
}

// ---------------- 목록 ----------------
function renderList() {
  const L = App.list;
  const mineN = mineCards().length;
  shell(`
    <header class="top"><div class="title">목록</div></header>
    <input class="search" id="q" type="search" placeholder="🔎 검색 (영어/한글)" value="${esc(L.q)}">
    <div class="seg">
      <button data-deck="mine" class="${L.deck === 'mine' ? 'on' : ''}">내 표현 ${mineN}</button>
      <button data-deck="qa" class="${L.deck === 'qa' ? 'on' : ''}">표현 팩 ${PACK.filter((c) => c.deck === 'qa').length}</button>
      <button data-deck="voc" class="${L.deck === 'voc' ? 'on' : ''}">어휘 ${PACK.filter((c) => c.deck === 'voc').length}</button>
    </div>
    <div class="chips">
      ${[-1, 0, 1, 2, 3, 4].map((st) => `<button data-stage="${st}" class="${L.stage === st ? 'on' : ''}">${st < 0 ? '전체' : STAGES[st].icon}</button>`).join('')}
    </div>
    <ul class="list" id="listBody"></ul>
  `, '/list');
  renderListBody();
  document.getElementById('q').addEventListener('input', (e) => { L.q = e.target.value; renderListBody(); });
  $app.onclick = (e) => {
    const b = e.target.closest('[data-deck],[data-stage],[data-id]');
    if (!b) return;
    if (b.dataset.deck) { L.deck = b.dataset.deck; renderList(); }
    else if (b.dataset.stage !== undefined) { L.stage = +b.dataset.stage; renderList(); }
    else if (b.dataset.id) openDetail(b.dataset.id);
  };
}

function renderListBody() {
  const L = App.list;
  const q = L.q.trim().toLowerCase();
  let list = allCards().filter((c) => c.deck === L.deck);
  if (L.stage >= 0) list = list.filter((c) => stageOf(c) === L.stage);
  if (q) list = list.filter((c) => [c.text, c.wrong, c.meaning, c.note].some((v) => v && v.toLowerCase().includes(q)));
  list.sort(L.deck === 'mine' ? (a, b) => b.createdAt - a.createdAt : (a, b) => (a.key ?? 0) - (b.key ?? 0));
  const body = document.getElementById('listBody');
  if (!list.length) {
    body.innerHTML = `<li class="list-empty">${L.deck === 'mine' && !mineCards().length ? '아직 저장한 표현이 없어요.<br><a href="#/add">📋 메모 붙여넣기 →</a>' : '해당하는 표현이 없어요'}</li>`;
    return;
  }
  body.innerHTML = list.map((c) => `
    <li data-id="${esc(c.id)}">
      <span class="li-stage">${STAGES[stageOf(c)].icon}</span>
      <div class="li-main">
        <div class="li-text">${esc(c.text)}</div>
        <div class="li-sub">${esc(c.meaning || (c.wrong ? '✏️ ' + c.wrong : c.kind === 'keeper' ? '✅ 그대로 OK' : ''))}</div>
      </div>
      <span class="li-due">${dueLabel(c)}</span>
    </li>`).join('');
}

function openDetail(id) {
  const c = App.cards.get(id);
  if (!c) return;
  const st = STAGES[stageOf(c)];
  const mine = c.deck === 'mine';
  const field = (f, label, val, ph = '') => `<label class="fld"><span>${label}</span><textarea data-f="${f}" rows="${f === 'text' || f === 'wrong' ? 2 : 1}" placeholder="${ph}">${esc(val || '')}</textarea></label>`;
  const body = mine ? `
      ${c.kind === 'correction' ? field('wrong', '내가 말한 문장', c.wrong) : ''}
      ${field('text', c.kind === 'correction' ? '더 자연스러운 표현' : '표현', c.text)}
      ${field('meaning', '한글 뜻', c.meaning, '예: ~이 더 적합하다')}
      ${field('note', '메모 · 뉘앙스', c.note, '언제 쓰는지, 누가 말했는지')}
      ${field('example', '예문', c.example, '이 표현이 들어간 예문 (빈칸 문제에 사용)')}`
    : `${c.wrong ? `<div class="quote wrong">${esc(c.wrong)}</div>` : ''}<div class="d-text">${esc(c.text)}</div><div class="d-mean">${esc(c.meaning)}</div><div class="ex">${exampleHtml(c)}</div>${c.note ? `<div class="note">💡 ${esc(c.note)}</div>` : ''}${patternHtml(c)}<div class="hint-sm">${CATS[c.cat] || ''}</div>`;
  const el = openSheet(`
    <div class="d-stage">${st.icon} ${st.name} · ${dueLabel(c)}${c.srs ? ` · 복습 ${c.srs.reps}회` : ''}${c.usedIt ? ` · 💬 ${c.usedIt}회 써먹음` : ''}</div>
    ${body}
    <div class="d-actions">
      <button class="btn" data-act="say">🔊 듣기</button>
      <button class="btn" data-act="used">💬 써먹었어요</button>
      ${c.srs ? '<button class="btn ghost" data-act="reset">↺ 학습 초기화</button>' : ''}
      ${mine ? '<button class="btn danger" data-act="delete">🗑 삭제</button>' : ''}
    </div>
    ${mine ? '<button class="btn primary wide" data-act="save">저장</button>' : ''}
  `, async (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'say') return speak(c.text);
    if (act === 'used') {
      c.usedIt = (c.usedIt || 0) + 1;
      c.srs = usedItBoost(c.srs);
      if (!c.firstAt) c.firstAt = Date.now();
      await saveCard(c);
      fx.levelUp();
      toast(`💬 대단해요! ${STAGES[stageOf(c)].icon} ${STAGES[stageOf(c)].name} 단계`);
    }
    if (act === 'reset') { if (!confirm('이 표현의 학습 기록을 초기화할까요?')) return; Object.assign(c, { srs: null, lastGrade: undefined, lastAt: undefined, firstAt: undefined, usedIt: 0 }); await saveCard(c); }
    if (act === 'delete') { if (!confirm('이 표현을 삭제할까요?')) return; App.cards.delete(c.id); await db.del('cards', c.id); }
    if (act === 'save') {
      el.querySelectorAll('[data-f]').forEach((t) => { c[t.dataset.f] = t.value.trim(); });
      if (!c.text) return toast('표현을 입력해 주세요');
      await saveCard(c);
      toast('저장했어요');
    }
    closeSheet();
    renderListBody();
  });
}

// ---------------- 설정 ----------------
function renderSettings() {
  const S = App.settings;
  const seg = (key, opts) => `<div class="seg small" data-key="${key}">${opts.map(([v, l]) => `<button data-v="${v}" class="${S[key] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const tog = (key, label) => `<label class="tog"><span>${label}</span><input type="checkbox" data-tog="${key}" ${S[key] ? 'checked' : ''}><i></i></label>`;
  shell(`
    <header class="top"><div class="title">설정</div></header>
    <section class="set">
      <div class="set-row"><span>한 판 카드 수 (=하루 목표)</span>${seg('size', [[5, '5'], [10, '10'], [15, '15'], [20, '20']])}</div>
      <div class="set-row"><span>Mix에서 내 표현 비율</span>${seg('mixMine', [[0.5, '50%'], [0.7, '70%'], [0.9, '90%']])}</div>
      <div class="set-row"><span>표현 팩 새 표현 / 하루</span>${seg('qaNew', [[5, '5'], [10, '10'], [15, '15'], [20, '20']])}</div>
      <div class="set-row"><span>실전 어휘 새 단어 / 하루</span>${seg('vocNew', [[5, '5'], [10, '10'], [15, '15'], [20, '20']])}</div>
      <div class="set-row"><span>새 표현 순서</span>${seg('order', [['curr', '추천 단계 순서'], ['random', '랜덤']])}</div>
      <div class="set-row"><span>발음 속도</span>${seg('rate', [[0.8, '느리게'], [0.95, '보통'], [1.1, '빠르게']])}</div>
      ${tog('autoSpeak', '정답 볼 때 자동 발음')}
      ${tog('sound', '효과음')}
      ${tog('haptic', '진동')}
      <button class="btn" data-act="test-voice">🔊 발음 테스트</button>
    </section>
    <section class="set">
      <div class="set-title">🎙️ AI 회화 코치 프롬프트</div>
      <p class="hint-sm">결과 화면의 'AI 롤플레이' 버튼이 이 지침 + 방금 공부한 표현을 복사해요. ChatGPT·Claude 무료 앱 음성 대화에 붙여넣어 말하기 연습을 하세요. 직무·상황을 자유롭게 고쳐 쓰세요 (이 폰에만 저장).</p>
      <textarea id="coach" class="coach-in" rows="8">${esc(S.coachPrompt || DEFAULT_COACH_PROMPT)}</textarea>
      <div class="row">
        <button class="btn" data-act="coach-copy">📋 지침만 복사</button>
        <button class="btn ghost" data-act="coach-reset">기본값으로</button>
      </div>
    </section>
    <section class="set">
      <div class="set-title">데이터 (이 폰에만 저장돼요)</div>
      <p class="hint-sm">${db.isPersistent() ? '✅ 기기 저장소 사용 중' : '⚠️ 저장소를 쓸 수 없어 앱을 닫으면 사라집니다'} · 폰을 바꾸거나 앱 데이터를 지우기 전에 백업하세요.</p>
      <div class="row">
        <button class="btn" data-act="export">⬇️ 백업 파일 저장</button>
        <label class="btn">⬆️ 백업 불러오기<input type="file" accept="application/json,.json" id="importFile" hidden></label>
      </div>
    </section>
    <section class="set">
      <div class="set-title">홈 화면에 설치</div>
      ${App.installEvt ? '<button class="btn primary" data-act="install">📲 지금 설치</button>' : '<p class="hint-sm">Chrome 메뉴(⋮) → <b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 누르면 앱처럼 쓸 수 있어요. 설치하면 다른 앱에서 텍스트를 <b>공유 → Phrase Lab</b>으로 바로 보낼 수 있어요.</p>'}
    </section>
    <section class="set">
      <button class="btn danger" data-act="wipe">학습 기록 전체 삭제</button>
      <p class="hint-sm">Phrase Lab v${VERSION}</p>
    </section>
  `, '/settings');

  $app.onclick = async (e) => {
    const segBtn = e.target.closest('.seg[data-key] button');
    if (segBtn) {
      const key = segBtn.parentElement.dataset.key;
      const v = segBtn.dataset.v;
      App.settings[key] = Number.isNaN(+v) ? v : +v;
      await saveSettings();
      return renderSettings();
    }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'test-voice') speak('Let me run it by my team first.');
    if (a.dataset.act === 'coach-copy') copyText(App.settings.coachPrompt || DEFAULT_COACH_PROMPT, '복사했어요');
    if (a.dataset.act === 'coach-reset') {
      if (!confirm('코치 지침을 기본값으로 되돌릴까요?')) return;
      App.settings.coachPrompt = '';
      await saveSettings();
      return renderSettings();
    }
    if (a.dataset.act === 'export') exportData();
    if (a.dataset.act === 'install') doInstall();
    if (a.dataset.act === 'wipe') {
      if (!confirm('내 표현과 모든 학습 기록을 삭제할까요? 되돌릴 수 없어요.')) return;
      if (!confirm('정말 삭제할까요? 먼저 백업을 권장해요.')) return;
      await db.clearAll();
      location.reload();
    }
  };
  let coachTimer;
  document.getElementById('coach').addEventListener('input', (e) => {
    clearTimeout(coachTimer);
    coachTimer = setTimeout(() => {
      const v = e.target.value.trim();
      App.settings.coachPrompt = v === DEFAULT_COACH_PROMPT.trim() ? '' : v;
      saveSettings();
    }, 400);
  });
  $app.onchange = async (e) => {
    if (e.target.dataset.tog) {
      App.settings[e.target.dataset.tog] = e.target.checked;
      await saveSettings();
    }
    if (e.target.id === 'importFile' && e.target.files[0]) importData(e.target.files[0]);
  };
}

function exportData() {
  const cards = allCards().filter((c) => c.deck === 'mine' || c.srs || c.usedIt).map((c) => {
    if (c.deck === 'mine') return c;
    const rec = { id: c.id, deck: c.deck };
    for (const k of STATE_KEYS) if (c[k] !== undefined) rec[k] = c[k];
    return rec;
  });
  const data = { app: 'phrase-lab', version: 1, exportedAt: new Date().toISOString(), settings: App.settings, days: App.days, cards };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `phrase-lab-backup-${dayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('백업 파일을 저장했어요 (다운로드 폴더)');
}

async function importData(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'phrase-lab' || !Array.isArray(data.cards)) throw new Error('format');
    if (!confirm(`백업의 표현 ${data.cards.filter((c) => c.deck === 'mine').length}개와 학습 기록을 불러올까요? 같은 항목은 덮어씁니다.`)) return;
    await db.putMany('cards', data.cards);
    App.days = { ...App.days, ...(data.days || {}) };
    await db.setMeta('days', App.days);
    if (data.settings) { App.settings = { ...DEFAULTS, ...data.settings }; await saveSettings(); }
    toast('불러왔어요');
    setTimeout(() => location.reload(), 600);
  } catch {
    toast('백업 파일을 읽을 수 없어요');
  }
}

// ---------------- 라우터 ----------------
function route() {
  const h = location.hash.slice(1) || '/';
  const [path, qs] = h.split('?');
  const params = new URLSearchParams(qs || '');
  closeSheet();
  $app.onchange = null;
  if (path !== '/play' && App.session) stopSession();
  const screens = { '/': renderHome, '/add': renderAdd, '/list': renderList, '/settings': renderSettings, '/play': () => startPlay(params), '/result': renderResult };
  (screens[path] || renderHome)(params);
  window.scrollTo(0, 0);
}

function handleShareTarget() {
  const p = new URLSearchParams(location.search);
  const shared = [p.get('title'), p.get('text'), p.get('url')].filter(Boolean).join('\n').trim();
  if (!shared) return false;
  App.draft = { text: shared, items: null };
  history.replaceState(null, '', location.pathname + '#/add');
  return true;
}

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); App.installEvt = e; });

(async function boot() {
  await load();
  const shared = handleShareTarget();
  window.addEventListener('hashchange', route);
  route();
  if (shared) doParse();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
