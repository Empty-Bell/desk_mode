// 단어 단위 비교 (LCS). 교정 카드에서 바뀐 부분을 강조하는 데 사용.

export const tokenize = (s) => s.trim().split(/\s+/).filter(Boolean);
export const norm = (w) => w.toLowerCase().replace(/[’']/g, "'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');

/**
 * @returns {{a: {w:string, del:boolean}[], b: {w:string, add:boolean}[], common:number}}
 */
export function diffWords(aStr, bStr) {
  const a = tokenize(aStr);
  const b = tokenize(bStr);
  const an = a.map(norm);
  const bn = b.map(norm);
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = an[i] === bn[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const keepA = new Array(m).fill(false);
  const keepB = new Array(n).fill(false);
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (an[i] === bn[j]) { keepA[i] = keepB[j] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return {
    a: a.map((w, k) => ({ w, del: !keepA[k] })),
    b: b.map((w, k) => ({ w, add: !keepB[k] })),
    common: dp[0][0],
  };
}

/** 토큰을 핵심 단어와 앞뒤 문장부호로 분리 */
export function splitPunct(w) {
  const m = w.match(/^([^A-Za-z0-9']*)(.*?)([^A-Za-z0-9']*)$/);
  return m ? { pre: m[1], core: m[2], post: m[3] } : { pre: '', core: w, post: '' };
}
