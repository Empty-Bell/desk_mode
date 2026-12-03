// QA Lab Essentials — 미국 QA Lab 업무(CR·규제 대응, 시험, 팀 관리)와 현지 생활 필수 표현 팩
// 형식: [카테고리, 표현, 한글 뜻, 예문]  (예문에는 표현이 그대로 또는 활용형으로 들어가야 빈칸 문제가 만들어짐)

import { EXPAT_CATS, EXPAT_RAW, PHASES, PATTERNS } from './pack-expat.js';
import { VOCAB, VOC_CATS, VOC_GROUPS } from './pack-vocab.js';

export { PHASES, VOC_GROUPS };

const QA_CATS = {
  cr: '📊 CR 대응',
  reg: '📜 규제·인증',
  lab: '🧪 시험·결과',
  rca: '🔍 불량·원인 분석',
  mtg: '🗣️ 회의 관용구',
  lead: '🧭 팀 관리 관용구',
  mail: '✉️ 이메일·메신저',
  hq: '🏢 본사 보고',
  talk: '☕ 스몰토크 관용구',
  life: '🏡 미국 생활',
};

const RAW = [
  // CR 대응
  ['cr', 'test protocol', '시험 절차(프로토콜)', 'Could you share the test protocol you used for the dishwasher ratings?'],
  ['cr', 'rating methodology', '평가 방법론', "We'd like to better understand your rating methodology for noise."],
  ['cr', 'predicted reliability', '예상 신뢰도 (CR 평가 항목)', 'Our predicted reliability score dropped because of survey data on older models.'],
  ['cr', 'owner satisfaction', '사용자 만족도 (CR 평가 항목)', 'Owner satisfaction is still strong for this model line.'],
  ['cr', 'replicate the result', '결과를 재현하다', 'We tried to replicate the result in our lab, but we got a higher score.'],
  ['cr', 'under the same conditions', '동일한 조건에서', 'We retested three units under the same conditions.'],
  ['cr', 'sample size', '표본 크기', 'With a sample size of two units, the result may not be representative.'],
  ['cr', 'unit-to-unit variation', '개체 간 편차', 'We suspect unit-to-unit variation rather than a design issue.'],
  ['cr', 'raise a concern', '우려를 제기하다', "We'd like to raise a concern about how the units were installed."],
  ['cr', 'share our findings', '우리 측 분석 결과를 공유하다', "We'll share our findings with CR by Friday."],
  ['cr', 'a fair comparison', '공정한 비교', "I'm not sure it's a fair comparison, since the models were set up differently."],
  ['cr', 'move the needle', '의미 있는 변화를 만들다', "A small firmware change won't move the needle on the overall score."],
  ['cr', 'head-to-head', '1:1 직접 비교', 'We ran a head-to-head test against the competitor model.'],
  ['cr', 'benchmark against', '~을 기준으로 비교 평가하다', 'We benchmark against the top three brands every quarter.'],
  ['cr', 'flag an issue', '문제를 지적(표시)하다', 'CR flagged an issue with the door seal.'],
  ['cr', 'take it at face value', '곧이곧대로 받아들이다', "We shouldn't take it at face value until we see the raw data."],

  // 규제·인증
  ['reg', 'regulatory requirement', '규제 요구사항', 'Is this a regulatory requirement or just a recommendation?'],
  ['reg', 'comply with', '~을 준수하다', 'All models must comply with the new DOE efficiency standard.'],
  ['reg', 'stay compliant', '규정 준수 상태를 유지하다', 'We need to update the label to stay compliant.'],
  ['reg', 'certification body', '인증 기관', 'The certification body asked for additional test data.'],
  ['reg', 'submit the paperwork', '서류를 제출하다', "We'll submit the paperwork to UL next week."],
  ['reg', 'grace period', '유예 기간', 'Is there a grace period before the new rule kicks in?'],
  ['reg', 'take effect', '시행되다, 효력이 발생하다', 'The new standard will take effect in January.'],
  ['reg', 'phase in', '단계적으로 도입하다', 'The requirement will be phased in over two years.'],
  ['reg', 'gray area', '애매한 영역', 'Wireless charging is still a gray area in this regulation.'],
  ['reg', 'open to interpretation', '해석의 여지가 있는', "The wording is open to interpretation, so let's ask the agency."],
  ['reg', 'on file', '기록으로 보관된', 'Do we have the original test report on file?'],
  ['reg', 'issue a recall', '리콜을 실시하다', 'They had to issue a recall because of overheating.'],
  ['reg', 'safety hazard', '안전상 위험', 'Is there any evidence of a safety hazard?'],
  ['reg', 'corrective action', '시정 조치', "We'll submit a corrective action plan within 30 days."],
  ['reg', 'objective evidence', '객관적 증거', 'The auditor asked for objective evidence of training.'],
  ['reg', 'walk you through', '차근차근 설명해 드리다', 'Let me walk you through our compliance process.'],
  ['reg', 'keep track of', '추적·관리하다', 'We use a tracker to keep track of all pending certifications.'],
  ['reg', 'due diligence', '사전 검토, 마땅히 해야 할 확인', 'We did our due diligence before launching the model.'],

  // 시험·결과
  ['lab', 'within spec', '규격 이내', 'All readings were within spec.'],
  ['lab', 'out of spec', '규격을 벗어난', 'Two samples were out of spec on power consumption.'],
  ['lab', 'pass on the first try', '한 번에 통과하다', 'The new model passed on the first try.'],
  ['lab', 'inconclusive', '결론이 나지 않은', 'The results are inconclusive, so we need more samples.'],
  ['lab', 'rerun the test', '재시험하다', "Let's rerun the test with a new sample."],
  ['lab', 'test setup', '시험 셋업(구성)', 'Can you check the test setup before we start?'],
  ['lab', 'double-check', '재확인하다', "I'll double-check the numbers before we send them."],
  ['lab', 'get back to you', '(확인 후) 다시 연락드리다', 'Let me check and get back to you by tomorrow.'],
  ['lab', 'margin of error', '오차 범위', 'The difference is within the margin of error.'],
  ['lab', 'outlier', '이상치', 'We excluded one outlier from the average.'],
  ['lab', 'worst-case scenario', '최악의 경우', "In the worst-case scenario, we'll need to retest everything."],
  ['lab', 'raw data', '원 데이터', 'Could you send me the raw data, not just the summary?'],
  ['lab', 'consistent with', '~와 일치하는', "Our results are consistent with last year's data."],
  ['lab', 'up and running', '가동 중인, 정상 작동하는', 'The new chamber is finally up and running.'],
  ['lab', 'bottleneck', '병목', 'The thermal chamber is our biggest bottleneck this month.'],
  ['lab', 'turnaround time', '처리 소요 시간', "What's the turnaround time for a full safety test?"],

  // 불량·원인 분석
  ['rca', 'root cause', '근본 원인', "We haven't found the root cause yet."],
  ['rca', 'narrow it down', '범위를 좁히다', "We've narrowed it down to two possible causes."],
  ['rca', 'rule out', '배제하다', 'We can rule out a software issue.'],
  ['rca', 'a one-off', '일회성 문제', "It looks like a one-off, not a systemic problem."],
  ['rca', 'systemic issue', '구조적(반복되는) 문제', "If it's a systemic issue, we need a design change."],
  ['rca', 'containment action', '확산 방지(봉쇄) 조치', 'What containment action have we taken so far?'],
  ['rca', 'get to the bottom of', '진상을 끝까지 밝히다', "We'll get to the bottom of this by next week."],
  ['rca', 'trace it back to', '원인을 ~까지 거슬러 추적하다', 'We traced it back to a supplier change.'],
  ['rca', 'failure mode', '고장 모드', 'This failure mode only appears at high humidity.'],
  ['rca', 'reproduce the issue', '문제를 재현하다', "We couldn't reproduce the issue in the lab."],
  ['rca', 'intermittent', '간헐적인', 'The noise is intermittent, which makes it hard to catch.'],
  ['rca', 'field failure', '시장(현장) 불량', 'Field failure rates went up after the update.'],
  ['rca', 'lessons learned', '교훈, 개선점 정리', "Let's document the lessons learned from this case."],
  ['rca', 'prevent recurrence', '재발을 방지하다', "What's our plan to prevent recurrence?"],
  ['rca', 'stopgap', '임시방편', 'This is only a stopgap until the new part arrives.'],

  // 회의
  ['mtg', 'circle back', '(나중에) 다시 논의하다', "Let's circle back to this after lunch."],
  ['mtg', 'take this offline', '회의 후 따로 얘기하다', "Can we take this offline? It's getting too detailed."],
  ['mtg', 'piggyback on', '~에 덧붙여 말하다', 'To piggyback on what Sarah said, the data supports that.'],
  ['mtg', 'just to recap', '정리하자면', 'Just to recap, we have three action items.'],
  ['mtg', 'action item', '실행 과제', 'Who owns this action item?'],
  ['mtg', 'on the same page', '같은 이해를 하고 있는', "I want to make sure we're all on the same page."],
  ['mtg', 'key takeaway', '핵심 요점', 'The key takeaway is that we need more samples.'],
  ['mtg', 'for the record', '분명히 말해두자면', 'For the record, we reported this risk in March.'],
  ['mtg', 'table this', '(안건을) 보류하다', "Let's table this until we get the test results."],
  ['mtg', 'a quick sync', '짧은 진행 상황 공유 회의', 'Can we have a quick sync tomorrow morning?'],
  ['mtg', 'jump in', '(대화에) 끼어들다, 거들다', 'Can I jump in here for a second?'],
  ['mtg', 'elaborate on', '~을 자세히 설명하다', "Could you elaborate on that? I'm not sure I follow."],
  ['mtg', "I'm not sure I follow", '잘 이해가 안 돼요', "Sorry, I'm not sure I follow. Could you say that again?"],
  ['mtg', 'push back on', '~에 이의를 제기하다', "I'd like to push back on that timeline a little."],
  ['mtg', "That's a fair point", '일리 있는 말이에요', "That's a fair point, but we also need to consider the cost."],
  ['mtg', "I see where you're coming from", '어떤 입장인지 이해해요', "I see where you're coming from, but the data says otherwise."],
  ['mtg', 'run it by', '~에게 의견을 물어보다', 'Let me run it by my team first.'],

  // 팀 관리
  ['lead', 'touch base', '잠깐 연락해서 확인하다', "Let's touch base on Friday about your progress."],
  ['lead', 'one-on-one', '1:1 면담', "I'd like to set up a one-on-one with each of you."],
  ['lead', 'delegate', '위임하다', "I'm going to delegate the weekly report to Mike."],
  ['lead', 'take ownership of', '책임지고 맡다', 'I want you to take ownership of the CR response.'],
  ['lead', 'bandwidth', '(업무) 여유, 처리 여력', 'Do you have the bandwidth for another project?'],
  ['lead', 'take on', '(일을) 맡다', 'Can you take on the UL submission this month?'],
  ['lead', 'keep me in the loop', '진행 상황을 계속 공유해 줘요', 'Keep me in the loop on any updates from CR.'],
  ['lead', "I've got your back", '내가 뒤를 받쳐줄게요', "Go ahead and push back. I've got your back."],
  ['lead', 'great job on', '~ 정말 잘했어요', 'Great job on the presentation yesterday.'],
  ['lead', 'constructive feedback', '건설적인 피드백', 'I have some constructive feedback on the report.'],
  ['lead', 'set expectations', '기대치를 정하다', "Let's set expectations about the deadline early."],
  ['lead', 'prioritize', '우선순위를 두다', "Let's prioritize the safety issue over the cosmetic one."],
  ['lead', 'workload', '업무량', "How's your workload this week?"],
  ['lead', 'step up', '나서서 책임을 맡다', 'Thanks for stepping up while I was away.'],
  ['lead', 'burn out', '번아웃되다, 지쳐버리다', "Take a day off. I don't want you to burn out."],
  ['lead', 'make a call', '결정을 내리다', 'We need to make a call by tomorrow.'],

  // 이메일·메신저
  ['mail', 'per our discussion', '논의한 대로', "Per our discussion, I've attached the revised report."],
  ['mail', 'please find attached', '첨부 파일을 확인해 주세요', 'Please find attached the latest test data.'],
  ['mail', 'just following up on', '~ 관련해 다시 여쭙니다', 'Just following up on my email from last week.'],
  ['mail', 'loop in', '(대화·메일에) 포함시키다', "I'm looping in Jason from the regulatory team."],
  ['mail', 'at your earliest convenience', '편하실 때 가급적 빨리', 'Please review it at your earliest convenience.'],
  ['mail', "I'll keep you posted", '계속 소식 전할게요', "I'll keep you posted on the retest results."],
  ['mail', 'sorry for the late reply', '답장이 늦어 죄송합니다', 'Sorry for the late reply. I was out sick.'],
  ['mail', 'out of the office', '부재 중', "I'll be out of the office until Monday."],
  ['mail', 'as of today', '오늘 기준으로', 'As of today, all samples have been shipped.'],
  ['mail', 'for your reference', '참고로 (드립니다)', "I've attached last year's report for your reference."],
  ['mail', 'let me know if you have any questions', '궁금한 점 있으면 알려주세요', 'Here is the summary. Let me know if you have any questions.'],
  ['mail', 'a gentle reminder', '정중한 리마인드', 'This is a gentle reminder that the report is due Friday.'],
  ['mail', 'ASAP', '가능한 한 빨리', 'We need the replacement samples ASAP.'],
  ['mail', 'by EOD', '오늘 퇴근 전까지', 'Can you send it to me by EOD?'],

  // 본사 보고
  ['hq', 'time difference', '시차', "Because of the time difference, let's meet at 8 p.m. our time."],
  ['hq', 'first thing in the morning', '내일 아침 일찍', "I'll call HQ first thing in the morning."],
  ['hq', 'escalate', '상부에 보고하다, 격상하다', 'We should escalate this to headquarters.'],
  ['hq', 'sign off on', '최종 승인하다', 'HQ needs to sign off on the response before we send it.'],
  ['hq', 'heads-up', '미리 알려줌, 사전 공지', "Let's give HQ a heads-up before CR publishes the ratings."],
  ['hq', 'the big picture', '큰 그림, 전체 상황', 'HQ wants to see the big picture, not every detail.'],
  ['hq', 'in a nutshell', '간단히 말하면', 'In a nutshell, the rating dropped because of noise.'],
  ['hq', 'the bottom line', '결론, 요점', 'The bottom line is that we need a design change.'],
  ['hq', 'tight deadline', '빠듯한 마감', "We're working on a tight deadline."],
  ['hq', 'tight turnaround', '촉박한 일정(처리 기간)', "That's a tight turnaround, but we'll try."],
  ['hq', 'ballpark figure', '대략적인 수치', 'Can you give me a ballpark figure for the cost?'],
  ['hq', 'on my radar', '내가 챙기고 있는', 'The UL renewal is on my radar.'],
  ['hq', 'put on hold', '보류하다', 'The project has been put on hold.'],
  ['hq', 'fall through the cracks', '(관리 소홀로) 누락되다', "Let's make sure nothing falls through the cracks."],
  ['hq', 'ahead of schedule', '예정보다 빨리', "We're slightly ahead of schedule."],
  ['hq', 'behind schedule', '일정보다 늦은', 'The certification is two weeks behind schedule.'],

  // 스몰토크
  ['talk', 'How was your weekend?', '주말 잘 보냈어요?', 'Morning! How was your weekend?'],
  ['talk', 'grab lunch', '점심 먹다 (가볍게)', 'Do you want to grab lunch today?'],
  ['talk', "I'm swamped", '정신없이 바빠요', "Sorry, I'm swamped this week."],
  ['talk', 'hang in there', '조금만 버텨요', "Hang in there. It's almost Friday."],
  ['talk', 'long time no see', '오랜만이에요', 'Long time no see! How have you been?'],
  ['talk', 'How have you been?', '그동안 어떻게 지냈어요?', 'Hey, how have you been?'],
  ['talk', 'catch up', '(밀린) 근황을 나누다', "Let's grab coffee and catch up."],
  ['talk', 'What do you do for fun?', '쉴 때 뭐 하세요?', 'So, what do you do for fun?'],
  ['talk', "I'm into", '~에 빠져 있어요', "I'm into hiking these days."],
  ['talk', 'same here', '저도 그래요', "I'm so tired today. – Same here."],
  ['talk', 'no worries', '괜찮아요, 신경 쓰지 마요', 'No worries, it happens.'],
  ['talk', 'take your time', '천천히 하세요', "Take your time; there's no rush."],
  ['talk', 'small world', '세상 참 좁네요', 'You know Mike too? Small world!'],
  ['talk', 'that makes sense', '이해가 되네요', 'Oh, that makes sense now.'],
  ['talk', "I didn't catch that", '잘 못 알아들었어요', "Sorry, I didn't catch that. Could you repeat it?"],
  ['talk', 'Could you say that again?', '다시 한번 말씀해 주시겠어요?', 'Sorry, could you say that again?'],
  ['talk', 'rain check', '다음 기회로 미루기', 'Can I take a rain check on dinner?'],

  // 미국 생활
  ['life', 'E-ZPass', '자동 통행료 결제기', 'Make sure your E-ZPass is in the car before we hit the Turnpike.'],
  ['life', 'copay', '(병원) 본인 부담금', "What's the copay for a specialist visit?"],
  ['life', 'make an appointment', '예약하다', "I'd like to make an appointment for a checkup."],
  ['life', 'in-network', '(보험) 네트워크 내 병원', 'Is this doctor in-network for my insurance?'],
  ['life', 'deductible', '(보험) 자기부담 공제액', "I haven't met my deductible yet."],
  ['life', 'for here or to go', '드시고 가세요, 포장하세요?', 'For here or to go? – To go, please.'],
  ['life', 'Can I get the check?', '계산서 주세요', 'Excuse me, can I get the check, please?'],
  ['life', 'split the bill', '나눠서 계산하다', "Let's split the bill."],
  ['life', 'sign a lease', '임대 계약을 하다', 'We need to sign a lease by the end of the month.'],
  ['life', 'pick up', '(사람을) 데리러 가다', 'I have to pick up my kids at three.'],
  ['life', 'parent-teacher conference', '학부모 상담', 'I have a parent-teacher conference on Thursday.'],
  ['life', 'go to the DMV', '차량국에 가다 (면허·등록)', 'I need to go to the DMV to renew my registration.'],
  ['life', 'property tax', '재산세', 'Property taxes around here are really high.'],
  ['life', 'snow day', '폭설로 인한 휴교일', "Schools are closed today. It's a snow day."],
  ['life', 'down the shore', '(미국 동부식) 해변에 놀러 가다', "We're going down the shore this weekend."],
];

// 기존 QA Lab 상황팩 카테고리의 학습 단계
const QA_PHASE = { mtg: 4, lead: 4, cr: 5, reg: 5, lab: 5, rca: 5, hq: 6, mail: 6, talk: 8, life: 8 };

export const CATS = {};
export const CAT_PHASE = {};
for (const [k, v] of Object.entries(EXPAT_CATS)) { CATS[k] = v.label; CAT_PHASE[k] = v.phase; }
for (const [k, v] of Object.entries(QA_CATS)) { CATS[k] = v; CAT_PHASE[k] = QA_PHASE[k]; }
Object.assign(CATS, VOC_CATS);

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function build(rows) {
  const seqByCat = {};
  return rows.map(([cat, text, meaning, example = '', wrong = '', note = '']) => {
    const seq = (seqByCat[cat] = (seqByCat[cat] ?? -1) + 1);
    return {
      id: 'qa:' + slug(text), deck: 'qa', kind: wrong ? 'correction' : 'phrase',
      cat, text, meaning, example, wrong, note, pattern: PATTERNS[text] || null, phase: CAT_PHASE[cat], seq,
    };
  });
}

// 같은 표현이 두 팩에 있으면 Expat 팩 쪽을 사용 (id가 같아 학습 기록은 유지됨)
const seen = new Set();
const catOrder = Object.keys(CATS).filter((k) => CAT_PHASE[k]);
const EXPR = [...build(EXPAT_RAW), ...build(RAW)].filter((c) => {
  if (seen.has(c.id)) return false;
  seen.add(c.id);
  return true;
}).map((c) => ({ ...c, key: c.phase * 1e6 + c.seq * 100 + catOrder.indexOf(c.cat) }));

/** 표현 팩(deck 'qa') + 실전 어휘 팩(deck 'voc') */
export const PACK = [...EXPR, ...VOCAB];

/** 카테고리를 학습 단계별로 묶은 목록 */
export const PHASE_GROUPS = Object.entries(PHASES).map(([n, title]) => ({
  phase: +n, title, cats: catOrder.filter((k) => CAT_PHASE[k] === +n),
}));
