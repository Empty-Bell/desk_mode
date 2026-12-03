# 나만의 영어 표현 단어장 — 작업 플랜 (v0.1)

> 목표: 대화 중 교정받은 표현이나 못 알아들은 표현을 **복붙 한 번으로 저장**하고,
> **하루 1~3분씩 휙휙 넘기며** 잊기 직전에 다시 만나게 해서 결국 **내 입에서 나오게** 만든다.

---

## 1. 리서치 요약 → 설계 원칙

| 근거 | 무엇을 배웠나 | 설계에 반영 |
|---|---|---|
| **간격 반복 (Anki SM-2 → FSRS)** | FSRS는 같은 기억 유지율을 SM-2보다 적은 복습 횟수로 달성한다고 보고됨 (Anki 공식 문서, RemNote는 20~30% 감소로 추정, 단 시뮬레이션 기반) | 스케줄러는 **FSRS**(`ts-fsrs` 오픈소스). 사용자는 알고리즘을 의식하지 않음 |
| **인출 연습 (Testing effect)** | 보기만 하는 것보다 **떠올리려 애쓰는 것**이 기억을 강하게 함. 이해(recognition)·사용(production) 중 어느 쪽에 효과가 있는지는 연습 형태에 따라 다름 | 카드가 익을수록 **영→한(알아보기) → 빈칸 → 한→영(말하기)** 순서로 난이도가 올라감 |
| **문장 속 빈칸 (Clozemaster)** | 단어를 문맥 속에서 익혀야 실제로 쓸 수 있음. Nation & Webb 정리에서 cloze는 기억 유지 효과 상위권 | 모든 표현에 **예문 1개**를 붙이고, 숙어 전체(덩어리)를 빈칸으로 만듦 |
| **Duolingo / 마이크로러닝** | 스트릭·작은 일일 목표가 꾸준함을 만듦. 다만 외적 보상은 시간이 지나면 약해짐 | 일일 목표는 **아주 작게(기본 10장)**, 스트릭에 "프리즈" 허용, 진짜 보상은 **"써먹었다"는 체감**(아래 'Used it!' 버튼) |
| **스와이프 UI (Tinder식 카드)** | 엄지 하나로 판단 → 즉시 다음 카드. 마찰이 거의 없음 | 채점 = 스와이프. 버튼 4개 대신 **→ 알아 / ← 몰라 / ↑ 애매** |

**핵심 원칙 5개**
1. **입력 마찰 0** — 메모 그대로 붙여넣으면 AI가 알아서 카드로 정리.
2. **세션은 짧게** — 열자마자 첫 카드. 메뉴 없이 시작, 1분 안에 끝낼 수 있음.
3. **카드는 자라난다** — 같은 표현이 단계별로 다른 문제 형태로 다시 나옴 (지루함 방지 + 학습 효과).
4. **내 실수가 최고의 교재** — 교정받은 표현은 "내가 했던 틀린 문장"을 함께 저장해서 고치게 함.
5. **현장 맥락** — QA Lab 업무와 현지 생활에 맞춘 상황 기반 필수 표현 팩.

---

## 2. 사용자 흐름 (한눈에)

```
[홈] ─ 오늘의 복습 12장 · 🔥 스트릭 23일 · [▶ 시작]
  │
  ├─ ▶ 시작 (기본 = Mix 모드, 10장)
  │     카드 → 스와이프 → 카드 → ... → 결과 화면 (콤보, 새로 익은 표현, 내일 예정)
  │
  ├─ ➕ 붙여넣기 (Inbox)
  │     메모 텍스트 붙여넣기 → AI 정리 미리보기 → 수정/삭제 → 저장
  │
  └─ 📚 내 표현 목록 (검색, 태그, 성장 단계)
```

---

## 3. 모드

| 모드 | 내용 | 비고 |
|---|---|---|
| **Mix (기본)** | 내 표현 복습 + QA Lab 팩 신규, 비율 슬라이더 (기본 7:3) | 홈에서 탭 한 번으로 시작 |
| **My Deck** | 내가 저장한 표현만 | 복습 예정 우선, 그다음 신규 |
| **QA Lab Essentials** | QA Lab 업무·생활 필수 표현을 랜덤/상황별로 | 상황 칩 선택 가능 (회의, 이메일, 감사·심사 등) |
| **⚡ Blitz 60** | 60초 동안 최대한 많이. 콤보 배수 | 이동 중, 엘리베이터 대기 등 |
| **🩹 Mistake Replay** | 최근 '몰라'로 넘긴 카드만 | 세션 끝에 자동 제안 |
| **🎧 Listen Only** | 소리만 듣고 뜻 맞히기 (TTS) | 못 알아들은 표현용 |

---

## 4. 카드 형태 & 성장 단계 (몰입감의 핵심)

각 표현은 **🌱 씨앗 → 🌿 새싹 → 🌳 나무 → 🍎 열매** 4단계로 자라며, 단계마다 문제 형태가 바뀜.

| 단계 | 문제 형태 | 예시 (`push back on`) |
|---|---|---|
| 🌱 씨앗 | **플립** (영어 + 예문 → 탭하면 한글 뜻·뉘앙스) | "We need to *push back on* that deadline." → 탭 → "~에 반대하다, 이의를 제기하다" |
| 🌿 새싹 | **빈칸** (예문에서 표현 덩어리가 빈칸, 보기 3개 칩) | "We need to ____ that deadline." [push back on / put up with / come up with] |
| 🌳 나무 | **한→영 말하기** (한국어 상황 → 속으로/소리 내 말하고 확인) | "고객이 일정 당겨달라고 할 때 '그 마감은 좀 이의를 제기해야겠어요'를 영어로?" |
| 🍎 열매 | **랜덤 믹스** + 가끔 등장, 간격 매우 김 | 'Used it!' 누르면 열매 확정 |

**특수 카드**
- **✏️ 교정 카드**: 내가 했던 문장 "I'm boring." 을 보여주고 → 어디가 틀렸는지 생각 → "I'm bored." 확인. (교정 출처 표현 전용)
- **🎧 듣기 카드**: 발음만 재생 (속도 1x / 0.7x) → 뜻 떠올리기.
- **🎬 상황 고르기**: 상황 설명 + 표현 3개 중 가장 자연스러운 것 고르기 (QA Lab 팩에서 주로 사용).

**채점 = 스와이프** (FSRS 등급에 매핑)
- `→` 알아 = Good · `←` 몰라 = Again · `↑` 애매 = Hard · 빠르게(2초 내) `→` = Easy 자동 판정
- 실수로 넘겼을 때 **되돌리기(↶)** 1회.

**손맛 요소 (가볍게)**
- 연속 정답 콤보 표시, 카드 넘김 애니메이션, 안드로이드 진동(햅틱), 효과음 on/off
- 세션 끝 결과 화면: "오늘 🌳로 자란 표현 3개" 처럼 **성장**을 보여줌 (점수보다 성장)
- **'Used it!' 버튼**: 실제 대화에서 써먹었으면 탭 → 해당 표현 즉시 승급 + 기록. 진짜 동기부여 장치.

---

## 5. 입력: 붙여넣기 → AI 정리

**입력 예 (형식 자유)**
```
push back on 이의제기
"I'm boring" -> I'm bored (교정)
ballpark figure
the ball is in your court
그 사람이 말한 거 - circle back 나중에 다시 얘기하자는 듯
```

**AI가 만드는 카드 구조**
```json
{
  "expression": "push back on",
  "meaning_ko": "~에 반대하다, 이의를 제기하다",
  "nuance_ko": "회의에서 정중하게 거절/반대할 때 자주 씀",
  "example_en": "We need to push back on that deadline.",
  "example_ko": "그 마감일은 이의를 제기해야 해요.",
  "situation_ko": "고객이 무리한 일정을 요구할 때",
  "my_wrong_sentence": null,
  "source": "corrected | missed | content",
  "tags": ["meeting"]
}
```
- 저장 전 **미리보기**에서 수정/삭제 가능, 중복 표현은 자동 감지 후 병합 제안.
- AI 없이도 동작: `표현 - 뜻` 줄 단위 수동 파싱 fallback.
- AI 호출: Claude API (저비용 Haiku 계열 모델), 설정에 본인 API 키 입력 방식 (키는 기기 안에만 저장). 구현 시점에 최신 API 사양 확인.

---

## 6. QA Lab Essentials 팩 (초기 약 300개)

상황별로 묶어서 앱에 내장 (오프라인에서도 동작).

| 상황 | 예시 표현 |
|---|---|
| 테스트·결과 보고 | *within spec / out of spec*, *the sample failed at ~*, *the results are inconclusive*, *pass on the first try* |
| 불량·원인 분석 | *root cause*, *we're still narrowing it down*, *rule out*, *it's a one-off*, *containment action* |
| 회의 진행 | *let's circle back to*, *to piggyback on that*, *can we take this offline?*, *just to recap* |
| 정중한 반대·거절 | *I see your point, but…*, *that might be a stretch*, *I'd push back on that a bit* |
| 일정·우선순위 | *that's a tight turnaround*, *ballpark*, *ETA*, *it's on my radar*, *put it on hold* |
| 감사·심사 대응 | *corrective action*, *objective evidence*, *walk you through the process* |
| 이메일 | *per our discussion*, *please find attached*, *just following up on*, *loop in* |
| 동료와 스몰토크 | *how was your weekend?*, *grab lunch*, *I'm swamped*, *hang in there* |
| 현지 생활 | 병원, 은행, 집 계약, 자동차, 아이 학교 등 (필요 시) |

> 업무 상황에 맞춰 팩을 계속 보강합니다.

---

## 7. 리마인드 장치 ("손이 자꾸 가게")

- **알림 1개/일**: "오늘의 표현" 한 줄을 알림 본문에 바로 보여줌 → 열지 않아도 한 번 노출. (iPhone은 홈 화면에 설치한 PWA에서 웹 푸시 지원)
- **홈 화면 아이콘**으로 설치 → 앱처럼 1탭 실행, 오프라인 동작.
- **스트릭 + 프리즈**: 하루 빠져도 프리즈로 유지 (부담 최소화).
- **안드로이드 공유 대상**: 다른 앱에서 텍스트 선택 → 공유 → 바로 Inbox에 추가. (iPhone은 단축어로 대체 가능)

---

## 8. 기술 설계

| 항목 | 선택 | 이유 |
|---|---|---|
| 형태 | **PWA (모바일 우선 웹앱)** | 앱스토어 없이 폰·PC 어디서나, 홈 화면 설치, 오프라인 |
| 프레임워크 | Vite + React + TypeScript | 빠른 개발, 가벼움 |
| 스타일 | Tailwind CSS + 다크모드 | 심플한 UI 빠르게 |
| 제스처/애니메이션 | Framer Motion (스와이프 카드) | 손맛 |
| 저장소 | IndexedDB (Dexie) | 기기 내 저장, 오프라인 |
| 스케줄러 | `ts-fsrs` | 검증된 오픈소스 FSRS 구현 |
| 음성 | Web Speech API (TTS) | 무료, 설치 불필요 |
| AI | Claude API (사용자 키) | 붙여넣기 정리, 예문·뉘앙스 생성 |
| 배포 | GitHub Pages 또는 Cloudflare Pages | 무료 정적 호스팅 (비공개 저장소면 Cloudflare 권장) |
| 백업/동기화 | 1단계: JSON 내보내기/가져오기 → 2단계: 클라우드 동기화 (선택) | 단순하게 시작 |

**데이터 모델 (요약)**
- `Card`: id, expression, meaning_ko, nuance_ko, example_en/ko, situation_ko, wrong_sentence, source, tags, deck(`mine`|`qa`), createdAt
- `ReviewState`: cardId, FSRS 상태(stability, difficulty, due, reps, lapses), stage(1~4), usedItCount
- `ReviewLog`: cardId, grade, cardType, responseMs, at
- `Settings`: dailyGoal, mixRatio, sound, haptics, apiKey, streak

---

## 9. 단계별 작업 계획 (진행 현황)

> 결정 사항 반영: Android · 무료(유료 API 없음) · 폰 화면 전용 · QA Lab 업무(CR·규제 대응) 맞춤 표현 팩
> 기술 선택 변경: 무료·간편 배포를 위해 **빌드 없는 순수 JS PWA**로 구현 (React/Vite/Dexie/ts-fsrs 대신 자체 구현)

### Phase 0 — 뼈대 ✅
- [x] PWA (manifest, 서비스워커 오프라인 캐시, 아이콘), 무료 배포 가이드 (Cloudflare Pages)
- [x] IndexedDB 저장소, FSRS-4.5 스케줄러 자체 구현

### Phase 1 — MVP ✅
- [x] 붙여넣기 → 파서(탭 구분 교정 메모, `그대로 사용 가능`, `표현 - 뜻`, 마크다운 표) → 미리보기·수정 → 저장, 중복 감지
- [x] 유료 API 대신 **'AI 프롬프트 복사'** (무료 Claude/ChatGPT 앱으로 뜻 채우기 → 다시 붙여넣기)
- [x] 플립 카드 + 스와이프 채점 + 되돌리기
- [x] Mix / 내 표현 / QA Lab(카테고리별), 일일 목표
- [x] QA Lab Essentials 160개 (CR 대응, 규제·인증, 시험, 원인 분석, 회의, 팀 관리, 이메일, 본사 보고, 스몰토크, 미국 생활)
- [x] 결과 화면, 스트릭(+프리즈), 백업 내보내기/불러오기

### Phase 2 — 몰입감 ✅ (대부분)
- [x] 성장 단계 4단계 + 단계별 카드 유형 (플립 → 빈칸·고르기 → 한→영)
- [x] 교정 카드(바뀐 단어 강조), A/B 자연스러운 쪽 고르기, 듣기 카드(TTS), 뜻→표현 고르기
- [x] Blitz 60, 틀린 것만, 콤보·진동·효과음, 성장 토스트
- [x] 'Used it!' 버튼
- [ ] QA Lab 팩 300개로 확장 (업무 사례 받아서 맞춤 보강)

### Phase 3 — 리마인드 & 편의
- [x] Android 공유 대상 (다른 앱 → 공유 → Phrase Lab), 홈 화면 바로가기(바로 시작/표현 추가)
- [ ] 일일 알림 ("오늘의 표현") — 서버 없이 가능한 방식 검토 (Notification Triggers 미지원 → 대안 필요)
- [ ] 간단 통계 (잔디 히트맵)

### Phase 4 — 말하기 (선택)
- [ ] 음성 인식(Web Speech API, 무료)으로 한→영 카드 발화 확인

### 참고 자료
- [Anki FAQ: What spaced repetition algorithm does Anki use?](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm)
- [RemNote: The FSRS Spaced Repetition Algorithm](https://help.remnote.com/en/articles/9124137-the-fsrs-spaced-repetition-algorithm)
- [Benchmark of Spaced Repetition Algorithms](https://expertium.github.io/Benchmark.html)
- [Karpicke (2025) Retrieval-Based Learning Review](https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf)
- [Clozemaster: cloze tests + spaced repetition](https://www.clozemaster.com/blog/cloze-tests-spaced-repetition-faster-language-learning/)
- [Clozemaster FAQ](https://www.clozemaster.com/faq)
- [ATD: What 1,000 days of Duolingo taught me about microlearning and gamification](https://www.td.org/content/atd-blog/what-1-000-days-of-duolingo-taught-me-about-microlearning-and-gamification)
