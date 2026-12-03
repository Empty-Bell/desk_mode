# Phrase Lab — 나만의 영어 표현 카드

교정받은 영어 표현·못 알아들은 표현을 **붙여넣기 한 번으로 저장**하고,
**스와이프로 휙휙 넘기며** 잊기 직전에 다시 만나게 해주는 Android용 웹앱(PWA)입니다.

- 💸 **완전 무료**: 서버·유료 API 없음. 데이터는 폰 안(IndexedDB)에만 저장
- 📱 **폰 전용 화면**: 홈 화면에 설치하면 앱처럼 실행, 오프라인 동작
- 🧠 **FSRS 간격 반복**: 잊을 때쯤 다시 출제
- 🌱→🌿→🌳→🍎 **카드가 자라며 문제 형태가 바뀜**: 플립 → 빈칸·고르기 → 영어로 말하기
- 🏢 **QA Lab Essentials 160개**: CR(Consumer Reports)·규제 대응, 시험·원인 분석, 회의, 팀 관리, 이메일, 본사 보고, 스몰토크, 미국 생활

## 사용법

1. **➕ 추가** 탭에 메모를 그대로 붙여넣고 **정리하기** → 확인 후 저장
   ```
   I'm agree with you.	I agree with you.
   That makes sense.	그대로 사용 가능
   push back on - 이의를 제기하다
   ```
   - `내 문장 [탭] 자연스러운 표현` → **교정 카드** (바뀐 단어 자동 강조)
   - `문장 [탭] 그대로 사용 가능` → **그대로 OK 문장**
   - 3번째 열 = 한글 뜻, 4번째 열 = 메모 (선택)
   - 뜻까지 채우고 싶으면 **🤖 프롬프트 복사** → Claude/ChatGPT 무료 앱에 붙여넣기 → 받은 표를 다시 붙여넣기
2. 홈에서 **▶ 시작** → 카드를 탭해서 정답 확인 → **→ 알아 / ← 몰라 / ↑ 애매** 스와이프
3. 실제 대화에서 써먹었다면 **💬 실제로 써먹었어요** → 크게 승급

### 모드
| 모드 | 설명 |
|---|---|
| ▶ Mix | 내 표현 + QA Lab (기본 7:3) |
| 📝 내 표현 | 저장한 표현만 |
| 🏢 QA Lab | 상황(카테고리)별 또는 전체 랜덤 |
| ⚡ Blitz 60 | 60초 동안 최대한 많이 |
| 🩹 틀린 것만 | 최근 7일간 '몰라' 한 카드 |
| 🎧 듣기만 | 발음만 듣고 뜻 떠올리기 |

### 카드 유형
👀 플립 · ✏️ 고쳐 말하기(교정) · 🤔 A/B 어느 쪽이 자연스러울까 · 🧩 빈칸 · 🎯 뜻에 맞는 표현 고르기 · 🗣️ 한→영 말하기 · 🎧 듣기

## 폰에 설치하기 (무료 호스팅)

PWA는 HTTPS 주소가 필요합니다. 저장소가 비공개이므로 **Cloudflare Pages(무료)** 를 권장합니다.

1. https://dash.cloudflare.com 가입 → **Workers & Pages → Create → Pages → Connect to Git**
2. GitHub 연결 후 `desk_mode` 저장소 선택
3. 설정
   - Production branch: `main` (또는 이 작업 브랜치)
   - Framework preset: **None**
   - Build command: *(비워둠)*
   - Build output directory: **`app`**
4. 배포가 끝나면 `https://<프로젝트명>.pages.dev` 주소를 Android Chrome으로 열기
5. Chrome 메뉴(⋮) → **앱 설치 / 홈 화면에 추가**

> 설치 후에는 다른 앱(카톡, 메모 등)에서 텍스트 선택 → **공유 → Phrase Lab** 으로 바로 추가할 수 있습니다.
> 저장소를 공개로 바꿀 수 있다면 `.github/workflows/pages.yml`을 Actions에서 수동 실행해 GitHub Pages로도 배포할 수 있습니다.

### 백업
데이터는 그 폰에만 저장됩니다. **⚙️ 설정 → 백업 파일 저장**으로 JSON 파일을 받아두고, 폰을 바꾸면 **백업 불러오기**를 하세요.

## 개발

빌드 과정 없는 순수 HTML/CSS/JS(ES Modules)입니다.

```bash
npm run serve   # http://localhost:8080
npm test        # 파서·스케줄러·빈칸 생성·QA 팩 검증
```

| 파일 | 역할 |
|---|---|
| `app/js/main.js` | 화면, 스와이프, 세션 진행 |
| `app/js/session.js` | 세션 구성, 카드 유형 선택, 빈칸 생성 |
| `app/js/fsrs.js` | FSRS-4.5 스케줄러, 성장 단계 |
| `app/js/parser.js` | 메모 붙여넣기 파서 |
| `app/js/pack.js` | QA Lab Essentials 표현 팩 |
| `app/js/pack-expat.js` | 미국 주재원 표현 팩 · 문장 구조 해설 · AI 코치 지침 |
| `app/js/pack-vocab.js` | 실전 어휘 팩 (생활 · 규제/컴플라이언스 · 시험/품질 · 핵심 동사/형용사 · 혼동 용어) |
| `app/js/store.js` | IndexedDB 저장소 |
| `app/js/fx.js` | 효과음, 진동, 발음(TTS) |
| `app/sw.js` | 오프라인 캐시 |

자세한 설계와 이후 계획은 [docs/PLAN.md](docs/PLAN.md) 참고.
