// 메모 붙여넣기 파서.
// 지원 형식 (줄 단위):
//   내 문장 [TAB] 더 자연스러운 표현 [TAB] 한글 뜻 [TAB] 메모 [TAB] 예문
//   내 문장 [TAB] 그대로 사용 가능
//   표현 - 뜻   /  표현 -> 고친 표현  /  | 마크다운 | 표 |
//   표현만 한 줄

const HEADER_WORDS = /^(오늘\s*(의\s*)?표현|더\s*자연스러운\s*표현|자연스러운\s*표현|표현|뜻|의미|한글\s*뜻|메모|뉘앙스|내\s*문장|교정|교정\s*표현|before|after|original|corrected|correction|expression|meaning|note|phrase|sentence|natural)$/i;
const OK_RE = /^(그대로(\s*(사용|써도|쓰면)?\s*(가능|ok|굿|됨|돼요|good|괜찮음|자연스러움)?)?|ok|okay|good|same|굿|✓|✔|✅|o|ㅇ|=)[.!]?$/i;
const SEPARATORS = [' -> ', '->', ' → ', '→', ' => ', '=>', ' | ', ' :: ', ' - ', ' – ', ' — ', ' = ', ' : '];

const hangul = (s) => (s.match(/[가-힣]/g) || []).length;
const latin = (s) => (s.match(/[A-Za-z]/g) || []).length;
export const isKorean = (s) => hangul(s) > 0 && hangul(s) * 2 >= latin(s);
export const isEnglish = (s) => latin(s) > 0 && !isKorean(s);

export const normalize = (s) => (s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

const clean = (s) => (s || '')
  .trim()
  .replace(/^[-*•·]\s+/, '')          // 글머리표
  .replace(/^\d+[.)]\s+/, '')          // 번호
  .replace(/^["“”'`]+|["“”'`]+$/g, '') // 감싼 따옴표
  .trim();

function splitColumns(line) {
  if (line.includes('\t')) return line.split('\t');
  const t = line.trim();
  if (t.startsWith('|') && t.endsWith('|')) return t.slice(1, -1).split('|');
  for (const sep of SEPARATORS) {
    const idx = line.indexOf(sep);
    if (idx > 0) return [line.slice(0, idx), line.slice(idx + sep.length)];
  }
  if (/\S\s{3,}\S/.test(line)) return line.split(/\s{3,}/);
  return [line];
}

function interpret(cols) {
  const item = interpretCols(cols);
  // 다섯 번째 열: 표현이 들어간 영어 예문 (빈칸 문제에 사용)
  const ex = clean(cols[4] || '');
  if (item && ex && isEnglish(ex)) item.example = ex;
  return item;
}

function interpretCols(cols) {
  const [c1 = '', c2 = '', c3 = '', c4 = ''] = cols.map(clean);
  if (!c1 && !c2) return null;

  if (cols.length === 1 || !c2) {
    if (isEnglish(c1)) return { kind: guessKind(c1), text: c1, meaning: koOrEmpty(c3), note: isKorean(c3) ? c4 : c3 };
    return null;
  }
  // 한국어 뜻이 앞에 온 경우: "이의를 제기하다 - push back on"
  if (isKorean(c1) && isEnglish(c2)) return { kind: 'phrase', text: c2, meaning: c1, note: c3 };

  if (OK_RE.test(c2) || /^그대로/.test(c2)) {
    return { kind: 'keeper', text: c1, meaning: koOrEmpty(c3), note: c4 || (isKorean(c3) ? '' : c3) };
  }
  if (isEnglish(c2)) {
    if (normalize(c1) === normalize(c2)) return { kind: 'keeper', text: c2, meaning: koOrEmpty(c3), note: c4 };
    return { kind: 'correction', wrong: c1, text: c2, meaning: koOrEmpty(c3), note: c4 || (isKorean(c3) ? '' : c3) };
  }
  if (isKorean(c2)) return { kind: guessKind(c1), text: c1, meaning: c2, note: c3 };
  return { kind: guessKind(c1), text: c1, meaning: '', note: c2 };
}

const koOrEmpty = (s) => (s && isKorean(s) ? s : '');
// 5단어 이상이면 문장으로 보고 'keeper'(그대로 쓸 수 있는 문장), 짧으면 표현(phrase)
const guessKind = (s) => (s.trim().split(/\s+/).length >= 5 ? 'keeper' : 'phrase');

/**
 * @param {string} text
 * @returns {{items: Array<{kind:string,text:string,wrong?:string,meaning:string,note:string}>, skipped: string[]}}
 */
export function parseMemo(text) {
  const items = [];
  const skipped = [];
  for (const raw of (text || '').split(/\r?\n/)) {
    const line = raw.replace(/ /g, ' ');
    const t = line.trim();
    if (!t || t.startsWith('```')) continue;
    if (/^\|?\s*:?-{3,}/.test(t)) continue; // 마크다운 표 구분선
    const cols = splitColumns(line);
    if (cols.map(clean).filter(Boolean).every((c) => HEADER_WORDS.test(c))) continue;
    const item = interpret(cols);
    if (item && item.text) items.push(item);
    else skipped.push(t);
  }
  return { items, skipped };
}

export const AI_PROMPT = `아래 영어 메모를 탭(Tab)으로 구분된 표로 정리해줘.
열 순서: 내 문장 | 더 자연스러운 표현 | 한글 뜻 | 메모(뉘앙스·쓰는 상황, 짧게) | 예문(선택: 단어·숙어가 그대로 들어간 짧은 영어 문장)
규칙:
- 이미 자연스러운 문장이면 두 번째 열에 "그대로 사용 가능"
- 단어·숙어만 있는 줄은 첫 열에 표현, 두 번째 열은 비우고 세 번째 열에 뜻
- 헤더 없이 표 내용만, 코드블록 안에 출력

메모:
`;
