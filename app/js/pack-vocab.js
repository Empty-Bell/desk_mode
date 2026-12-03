// 실전 어휘 팩 — 미국 생활 · 규제/컴플라이언스 · 시험/품질 · 핵심 동사/형용사
// 줄 형식:  단어 | 한글 뜻 | 자주 쓰는 표현(콜로케이션)
// 약어 줄:  약어 | 한글 설명 | 전체 이름
// 혼동 줄:  A | B | 차이(A 뜻 / B 뜻)

/** 학습 비중 그룹 (추천 비율대로 새 단어가 섞여 나옴) */
export const VOC_GROUPS = [
  { id: 1, title: 'Part 1 · 미국 생활 어휘', share: 0.3, cats: ['v-home', 'v-med', 'v-sch', 'v-shop', 'v-car', 'v-bank'] },
  { id: 2, title: 'Part 2 · 규제·컴플라이언스 어휘', share: 0.3, cats: ['v-law', 'v-org', 'v-doc', 'v-aud', 'v-env', 'v-acr'] },
  { id: 3, title: 'Part 2 · 시험·품질 어휘', share: 0.2, cats: ['v-test', 'v-risk'] },
  { id: 4, title: 'Part 3·4 · 핵심 동사·형용사·혼동 용어', share: 0.2, cats: ['v-verb', 'v-adj', 'v-conf'] },
];

export const VOC_CATS = {
  'v-home': '🏠 집·주택 관리',
  'v-med': '🏥 병원·의료·보험',
  'v-sch': '🎒 학교·자녀',
  'v-shop': '🛒 쇼핑·식당·소비자',
  'v-car': '🚗 운전·자동차',
  'v-bank': '🏦 은행·금융·행정',
  'v-law': '⚖️ 규제·법률 체계',
  'v-org': '🏛️ 규제기관·이해관계자',
  'v-doc': '📄 제품 컴플라이언스·기술문서',
  'v-test': '🧪 시험·인증·품질 평가',
  'v-risk': '⚠️ 결함·위험·시정조치',
  'v-aud': '🔍 감사·보고·리콜',
  'v-env': '🌱 환경·화학·에너지 규제',
  'v-acr': '🔤 규제 약어·표준',
  'v-verb': '🏃 핵심 동사',
  'v-adj': '🎨 핵심 형용사·부사',
  'v-conf': '⚔️ 헷갈리는 규제·품질 용어',
};

const WORDS = {
  'v-home': `
Lease agreement | 임대차 계약서 | Sign a lease agreement
Landlord | 집주인 | Contact the landlord
Tenant | 세입자 | Tenant's responsibilities
Security deposit | 보증금 | Pay a security deposit
Rent increase | 임대료 인상 | Annual rent increase
Lease renewal | 임대 계약 갱신 | Renew the lease
Notice | 사전 통지 | Give 30 days' notice
Move-in | 입주 | Move-in date
Move-out | 퇴거 | Move-out inspection
Property manager | 건물·부동산 관리인 | Contact the property manager
Maintenance | 유지보수 | Request maintenance
Repair | 수리 | Schedule a repair
Appliance | 가전제품 | Kitchen appliances
Fixture | 고정 설치물 | Light fixtures
Plumbing | 배관 설비 | Plumbing issue
Leak | 누수 | Water leak
Clogged | 막힌 | Clogged drain
Drain | 배수구 | Unclog the drain
Faucet | 수도꼭지 | Leaking faucet
Water heater | 온수기 | Water heater problem
Thermostat | 온도조절기 | Adjust the thermostat
Insulation | 단열재·단열 | Home insulation
Circuit breaker | 차단기 | Reset the circuit breaker
Power outage | 정전 | Report a power outage
Pest control | 해충 방제 | Schedule pest control
Lawn care | 잔디 관리 | Lawn care service
Trash pickup | 쓰레기 수거 | Trash pickup schedule
Utility bill | 공과금 고지서 | Pay utility bills
Renter's insurance | 세입자 보험 | Purchase renter's insurance
Homeowners association (HOA) | 주택 소유자 협회 | HOA rules and fees
Property damage | 재산 피해 | Report property damage
Wear and tear | 통상적인 사용에 따른 마모 | Normal wear and tear`,

  'v-med': `
Primary care provider | 주치의·일차진료 의료진 | Find a primary care provider
Specialist | 전문의 | See a specialist
Appointment | 예약 | Make an appointment
Walk-in | 예약 없이 방문하는 | Walk-in clinic
Urgent care | 긴급 외래진료센터 | Visit urgent care
Emergency room (ER) | 응급실 | Go to the ER
Referral | 진료 의뢰·전원 | Get a referral
Prescription | 처방전 | Fill a prescription
Refill | 처방약 재조제 | Request a refill
Over-the-counter (OTC) | 처방전 없이 구매 가능한 | OTC medication
Dosage | 복용량 | Recommended dosage
Side effect | 부작용 | Possible side effects
Symptom | 증상 | Develop symptoms
Diagnosis | 진단 | Receive a diagnosis
Treatment | 치료 | Treatment options
Follow-up | 후속 진료·확인 | Follow-up appointment
Screening | 선별검사 | Health screening
Vaccination | 예방접종 | Vaccination record
Immunization | 면역·예방접종 | Immunization requirements
Medical history | 병력 | Review medical history
Allergy | 알레르기 | Drug allergy
Chronic condition | 만성질환 | Manage a chronic condition
Contagious | 전염성 있는 | Highly contagious
Dehydration | 탈수 | Signs of dehydration
Inflammation | 염증 | Reduce inflammation
Prescription drug | 전문의약품 | Prescription drug coverage
Pharmacy | 약국 | Pick up medication at the pharmacy
Deductible | 보험 자기부담금(공제액) | Annual deductible
Copay | 진료 시 정액 본인부담금 | $30 copay
Premium | 보험료 | Monthly premium
Coverage | 보험 보장 범위 | Insurance coverage
In-network | 보험 제휴 의료기관 내 | In-network provider
Out-of-network | 비제휴 의료기관 | Out-of-network charges
Claim | 보험금 청구 | File an insurance claim
Out-of-pocket | 본인 직접 부담의 | Out-of-pocket expenses`,

  'v-sch': `
Enrollment | 등록·입학 절차 | School enrollment
Registration | 등록 | Complete registration
School district | 교육구 | School district boundaries
Attendance | 출석 | Attendance record
Absence | 결석 | Report an absence
Excused absence | 인정 결석 | Excused absence form
Tardy | 지각한 | Tardy student
Pickup | 하교 후 데리러 가기 | School pickup
Drop-off | 등교 시 내려주기 | Morning drop-off
School supplies | 학용품 | Buy school supplies
School nurse | 보건교사·학교 간호사 | Visit the school nurse
Parent-teacher conference | 학부모 상담 | Schedule a parent-teacher conference
Homeroom | 담임반·홈룸 | Homeroom teacher
Grade level | 학년 수준 | Appropriate grade level
Report card | 성적표 | Review a report card
Curriculum | 교육과정 | School curriculum
After-school program | 방과 후 프로그램 | Join an after-school program
Daycare | 어린이집·보육시설 | Daycare center
Tuition | 수업료·학비 | Annual tuition
Field trip | 현장학습 | School field trip
Permission slip | 학부모 동의서 | Sign a permission slip
Emergency contact | 비상 연락처 | Emergency contact information
School district boundary | 교육구 경계 | Check school district boundaries`,

  'v-shop': `
Produce | 신선 농산물 | Fresh produce
Dairy | 유제품 | Dairy products
Frozen food | 냉동식품 | Frozen food section
Aisle | 매장 통로 | Aisle five
Checkout | 계산대·결제 | Self-checkout
Receipt | 영수증 | Keep the receipt
Return | 반품 | Return an item
Exchange | 교환 | Exchange a product
Refund | 환불 | Request a refund
Store credit | 매장 적립금·매장 크레딧 | Issue store credit
Out of stock | 재고 없음 | Currently out of stock
Backorder | 입고 대기 주문 | Place on backorder
Delivery window | 배송 예정 시간대 | Choose a delivery window
Curbside pickup | 매장 앞 차량 픽업 | Free curbside pickup
Warranty | 품질보증 | Limited warranty
Subscription | 정기구독 | Cancel a subscription
Household essentials | 생활 필수품 | Buy household essentials
Leftovers | 남은 음식 | Take home leftovers
Takeout | 포장 음식 | Order takeout
Dine-in | 매장 식사 | Dine-in only
Service charge | 서비스 요금 | Additional service charge
Sales tax | 판매세 | Sales tax included
Tip / Gratuity | 팁 | Leave a tip
Waitlist | 대기자 명단 | Join the waitlist
Cancellation policy | 취소 규정 | Review the cancellation policy`,

  'v-car': `
Driver's license | 운전면허증 | Apply for a driver's license
Vehicle registration | 자동차 등록 | Renew vehicle registration
Vehicle title | 자동차 소유권 증명서 | Transfer the vehicle title
Auto insurance | 자동차 보험 | Auto insurance policy
Collision deductible | 자차 사고 자기부담금 | Lower the collision deductible
Roadside assistance | 긴급출동 서비스 | Roadside assistance coverage
Tow truck | 견인차 | Call a tow truck
Flat tire | 타이어 펑크 | Get a flat tire
Tire pressure | 타이어 공기압 | Check tire pressure
Windshield | 앞유리 | Windshield damage
Wiper blades | 와이퍼 고무 | Replace wiper blades
Vehicle inspection | 자동차 검사 | Annual vehicle inspection
Emissions test | 배기가스 검사 | Emissions test requirement
Toll | 통행료 | Pay a toll
Toll pass | 자동 통행료 결제기 | Get a toll pass
Parking meter | 주차 요금 계량기 | Pay the parking meter
Parking permit | 주차 허가증 | Apply for a parking permit
Traffic citation | 교통 위반 통지서 | Receive a traffic citation
Speeding ticket | 과속 딱지 | Get a speeding ticket
Intersection | 교차로 | At the intersection
Merge | 차선에 합류하다 | Merge into traffic
Yield | 양보하다 | Yield to pedestrians
Detour | 우회로 | Follow the detour
Lane closure | 차선 통제 | Temporary lane closure
Commute | 통근 | Daily commute
Carpool | 카풀 | Carpool with coworkers
Fuel efficiency | 연비 | Improve fuel efficiency
Gas pump | 주유기 | Use the gas pump
Rental car | 렌터카 | Pick up a rental car`,

  'v-bank': `
Checking account | 입출금 계좌 | Open a checking account
Savings account | 저축 계좌 | Savings account balance
Debit card | 직불카드 | Pay with a debit card
Credit card statement | 신용카드 명세서 | Review your credit card statement
Balance | 잔액·잔고 | Outstanding balance
Transaction | 거래 내역 | Recent transaction
Direct deposit | 급여 자동 입금 | Set up direct deposit
Wire transfer | 전신 송금 | Make a wire transfer
Overdraft | 잔액 초과 인출 | Overdraft fee
Late fee | 연체료 | Pay a late fee
Interest rate | 이자율 | Annual interest rate
Tax return | 세금 신고서·신고 | File a tax return
Tax withholding | 세금 원천징수 | Federal tax withholding
Pay stub | 급여 명세서 | Review your pay stub
Gross income | 세전 소득 | Annual gross income
Net income | 세후 소득 | Monthly net income
Reimbursement | 비용 변상·환급 | Expense reimbursement
Proof of address | 주소 증명 서류 | Provide proof of address
Notarized | 공증된 | Notarized document
Certified copy | 인증 사본 | Request a certified copy
Eligibility | 자격 요건 | Check eligibility
Supporting document | 증빙 서류 | Submit supporting documents
Renewal | 갱신 | License renewal
Deadline | 마감 기한 | Submission deadline`,

  'v-law': `
Regulation | 규정·규제 | Applicable regulations
Legislation | 입법·법률 | New legislation
Statute | 제정법 | Federal statute
Law | 법률 | Federal and state laws
Rule | 규칙 | Regulatory rules
Requirement | 요구사항 | Legal requirements
Standard | 표준·규격 | Safety standards
Guideline | 지침 | Regulatory guidelines
Code | 법규·규정집 | Building code
Provision | 법률·규정의 조항 | Specific provisions
Clause | 계약·규정의 조항 | Compliance clause
Article | 법률·규정의 조문 | Article 5
Amendment | 개정안·수정 | Regulatory amendment
Revision | 개정·수정 | Standard revision
Interpretation | 해석 | Regulatory interpretation
Enforcement | 법 집행·규제 집행 | Enforcement action
Jurisdiction | 관할권·관할 범위 | Regulatory jurisdiction
Scope | 적용 범위 | Scope of regulation
Applicable | 적용 가능한·해당되는 | Applicable requirements
Mandatory | 의무적인 | Mandatory requirements
Voluntary | 자발적인·임의의 | Voluntary standard
Exemption | 면제 | Regulatory exemption
Waiver | 특정 의무의 면제·유예 승인 | Request a waiver
Restriction | 제한 | Substance restriction
Prohibition | 금지 | Import prohibition
Threshold | 기준치·임계값 | Maximum threshold
Limit | 한도·제한값 | Emission limits
Effective date | 시행일 | The regulation's effective date
Compliance date | 준수 기한 | Meet the compliance date
Transition period | 경과 기간 | Transition period
Retroactive | 소급 적용되는 | Retroactive application
Repeal | 폐지 | Repeal an outdated rule
Obligation | 법적 의무 | Legal obligations
Liability | 법적 책임·배상 책임 | Product liability
Penalty | 제재·벌칙 | Regulatory penalty
Fine | 벌금 | Administrative fine
Violation | 위반 | Regulatory violation
Non-compliance | 규정 미준수 | Product non-compliance
Compliant | 규정을 준수하는 | Fully compliant product
Non-compliant | 규정에 부합하지 않는 | Non-compliant product`,

  'v-org': `
Regulatory authority | 규제 당국 | Relevant regulatory authority
Regulatory agency | 규제기관 | Government regulatory agency
Regulator | 규제 담당 기관·당국자 | Contact the regulator
Government agency | 정부 기관 | Federal government agency
Manufacturer | 제조업체 | Original manufacturer
Importer | 수입업체 | Responsible importer
Distributor | 유통업체 | Authorized distributor
Retailer | 소매업체 | Major retailers
Supplier | 공급업체 | Component supplier
Vendor | 판매업체·납품업체 | Approved vendor
Subcontractor | 하청업체 | External subcontractor
Authorized representative | 공식 대리인 | Appoint an authorized representative
Responsible party | 법적 책임 주체 | Identify the responsible party
Stakeholder | 이해관계자 | Key stakeholders
Third party | 제3자 | Independent third party
Certification body | 인증기관 | Accredited certification body
Testing laboratory | 시험기관 | Independent testing laboratory
Accreditation body | 인정기관 | Laboratory accreditation body
Inspection body | 검사기관 | Independent inspection body
Customs authority | 세관 당국 | Contact the customs authority
Consumer protection agency | 소비자 보호 기관 | State consumer protection agency
Enforcement body | 집행기관 | Regulatory enforcement body`,

  'v-doc': `
Product compliance | 제품 규정 준수 | Product compliance requirements
Product safety | 제품 안전성 | Ensure product safety
Consumer protection | 소비자 보호 | Consumer protection laws
Conformity | 적합성·일치 | Conformity with standards
Conformity assessment | 적합성 평가 | Conformity assessment procedure
Declaration of conformity | 적합성 선언서 | Issue a declaration of conformity
Certificate of conformity | 적합성 인증서 | Obtain a certificate of conformity
Certification | 인증 | Product certification
Approval | 승인 | Regulatory approval
Authorization | 인가·허가 | Obtain authorization
Product registration | 제품 등록 | Complete product registration
License | 면허·허가 | Operating license
Permit | 허가증·허가 | Import permit
Technical documentation | 기술문서 | Maintain technical documentation
Technical file | 기술파일 | Prepare a technical file
Test report | 시험성적서 | Submit a test report
Certificate | 인증서·증명서 | Safety certificate
User manual | 사용자 설명서 | Update the user manual
Instruction manual | 사용 지침서 | Instruction manual requirements
Labeling | 라벨 표시 | Product labeling requirements
Label | 라벨·표시사항 | Warning label
Marking | 제품 표시·마킹 | Compliance marking
Warning | 경고 | Safety warning
Disclaimer | 면책 문구·고지 | Include a disclaimer
Country of origin | 원산지 | Country of origin marking
Model number | 모델 번호 | Verify the model number
Serial number | 일련번호 | Track the serial number
Batch | 생산 배치 | Production batch
Lot number | 로트 번호 | Identify the lot number
Traceability | 추적 가능성 | Product traceability
Record retention | 기록 보관 | Record retention period
Retention period | 보존 기간 | Required retention period
Disclosure | 공개·공시·고지 | Required disclosure
Submission | 제출 | Regulatory submission
Filing | 서류 제출·신고 | Regulatory filing
Supporting evidence | 뒷받침하는 증거 | Provide supporting evidence
Documentation | 문서화·문서 | Required documentation
Declaration | 선언·신고 | Manufacturer's declaration
Reportable | 보고 의무가 있는 | Reportable incident
Applicable standard | 적용 표준 | Applicable safety standard`,

  'v-test': `
Test method | 시험 방법 | Standardized test method
Test procedure | 시험 절차 | Follow the test procedure
Test protocol | 시험 프로토콜 | Develop a test protocol
Test condition | 시험 조건 | Under specified test conditions
Test specification | 시험 규격·사양 | Meet test specifications
Test equipment | 시험 장비 | Calibrate test equipment
Test instrument | 측정 장비 | Check the test instrument
Test specimen | 시험 시편 | Prepare a test specimen
Sample | 샘플·시료 | Representative sample
Sample size | 표본 크기 | Increase the sample size
Sampling | 샘플링·표본 추출 | Sampling procedure
Sampling plan | 샘플링 계획 | Establish a sampling plan
Representative sample | 대표성 있는 시료 | Use a representative sample
Production sample | 양산 샘플 | Evaluate production samples
Pre-production sample | 양산 전 샘플 | Test pre-production samples
Acceptance criteria | 합격 기준 | Define acceptance criteria
Pass/fail criteria | 합격·불합격 기준 | Establish pass/fail criteria
Test coverage | 시험 커버리지 | Improve test coverage
Test result | 시험 결과 | Review the test results
Test finding | 시험을 통해 발견한 사항 | Document test findings
Calibration | 교정 | Equipment calibration
Verification | 검증·확인 | Design verification
Validation | 유효성 확인·타당성 검증 | Process validation
Measurement | 측정 | Accurate measurement
Measurement accuracy | 측정 정확도 | Improve measurement accuracy
Precision | 정밀도 | Measurement precision
Accuracy | 정확도 | Accuracy of the results
Repeatability | 반복성 | Test repeatability
Reproducibility | 재현성 | Test reproducibility
Measurement uncertainty | 측정 불확도 | Calculate measurement uncertainty
Deviation | 편차·일탈 | Investigate the deviation
Tolerance | 허용 오차 | Within the tolerance range
Reliability | 신뢰성 | Product reliability
Durability | 내구성 | Long-term durability
Performance | 성능 | Product performance
Consistency | 일관성 | Ensure consistency
Accredited laboratory | 인정 시험기관 | Accredited testing laboratory
Laboratory accreditation | 시험소 인정 | Maintain laboratory accreditation
Third-party testing | 제3자 시험 | Independent third-party testing
Benchmark | 비교 기준·벤치마크 | Performance benchmark
Comparative testing | 비교 시험 | Conduct comparative testing
Stress test | 스트레스 시험 | Conduct a stress test
Endurance test | 내구 시험 | Run an endurance test
Environmental test | 환경 시험 | Environmental testing
Safety test | 안전 시험 | Electrical safety test`,

  'v-risk': `
Defect | 결함·불량 | Product defect
Defective product | 결함 제품 | Return a defective product
Malfunction | 오작동 | Product malfunction
Failure | 고장·실패 | Product failure
Failure rate | 고장률 | Reduce the failure rate
Field failure | 시장에서 발생한 고장 | Field failure analysis
Failure analysis | 고장 분석 | Conduct failure analysis
Root cause | 근본 원인 | Identify the root cause
Root cause analysis | 근본 원인 분석 | Perform root cause analysis
Contributing factor | 기여 요인 | Identify contributing factors
Risk | 위험 | Potential risk
Risk assessment | 위험성 평가 | Conduct a risk assessment
Risk mitigation | 위험 완화 | Risk mitigation measures
Hazard | 위해 요인 | Electrical hazard
Hazard analysis | 위해 분석 | Conduct hazard analysis
Severity | 심각도 | Assess the severity
Likelihood | 발생 가능성 | Likelihood of occurrence
Impact | 영향·영향도 | Potential impact
Exposure | 노출 | Chemical exposure
Vulnerability | 취약점 | Identify vulnerabilities
Nonconformity | 부적합 | Report a nonconformity
Finding | 발견 사항·지적 사항 | Audit findings
Corrective action | 시정조치 | Take corrective action
Preventive action | 예방조치 | Implement preventive action
Corrective and preventive action (CAPA) | 시정 및 예방조치 | CAPA process
Containment | 확산 방지·격리 조치 | Immediate containment
Remediation | 문제 시정·개선 | Complete remediation
Mitigation | 완화 조치 | Mitigation plan
Verification of effectiveness | 조치 효과 검증 | Perform verification of effectiveness
Escalation | 상위 보고·에스컬레이션 | Escalation process
Investigation | 조사 | Conduct an investigation
Incident | 사고·사건 | Safety incident
Complaint | 불만·민원 | Customer complaint
Consumer complaint | 소비자 불만 | Handle consumer complaints
Corrective measure | 시정 조치 | Implement corrective measures`,

  'v-aud': `
Regulatory audit | 규제 감사 | Prepare for a regulatory audit
Compliance audit | 규정 준수 감사 | Conduct a compliance audit
Internal audit | 내부 감사 | Internal audit findings
External audit | 외부 감사 | Pass an external audit
Supplier audit | 공급업체 감사 | Conduct a supplier audit
Inspection | 검사·점검 | Regulatory inspection
Site inspection | 현장 점검 | Schedule a site inspection
Audit trail | 감사 추적 기록 | Maintain an audit trail
Audit finding | 감사 지적 사항 | Resolve audit findings
Evidence | 증거 | Provide evidence
Objective evidence | 객관적 증거 | Document objective evidence
Substantiation | 주장에 대한 입증 | Provide substantiation
Gap analysis | 격차 분석 | Conduct a gap analysis
Compliance status | 규제 준수 상태 | Review compliance status
Regulatory inquiry | 규제기관 질의 | Respond to a regulatory inquiry
Request for information (RFI) | 자료 제출·정보 요청 | Respond to an RFI
Regulatory submission | 규제기관 제출 자료 | Prepare a regulatory submission
Regulatory reporting | 규제 보고 | Regulatory reporting obligations
Incident reporting | 사고 보고 | Incident reporting requirements
Notification | 통지·신고 | Submit a notification
Reporting deadline | 보고 기한 | Meet the reporting deadline
Recall | 제품 리콜 (동사: 리콜하다) | Initiate a product recall
Product withdrawal | 시장에서 제품 철수 | Announce a product withdrawal
Market withdrawal | 시장 철수 | Voluntary market withdrawal
Stop-sale | 판매 중단 조치 | Issue a stop-sale instruction
Safety notice | 안전 관련 공지 | Publish a safety notice
Consumer notification | 소비자 통지 | Send a consumer notification
Product replacement | 제품 교체 | Offer product replacement
Product repair | 제품 수리 | Offer free product repair
Full refund | 전액 환불 | Offer a full refund
Remedy | 시정 수단·구제 조치 | Provide an appropriate remedy
Recall effectiveness | 리콜 효과성 | Evaluate recall effectiveness
Enforcement action | 규제 집행 조치 | Face enforcement action
Import detention | 수입 통관 보류 | Subject to import detention
Seizure | 압류 | Product seizure
Settlement | 합의·분쟁 해결 | Reach a settlement
Civil penalty | 민사상 제재금 | Face a civil penalty`,

  'v-env': `
Environmental regulation | 환경 규제 | Environmental regulations
Environmental compliance | 환경 규제 준수 | Ensure environmental compliance
Hazardous substance | 유해물질 | Hazardous substance restrictions
Restricted substance | 제한 물질 | Restricted substances list
Chemical substance | 화학물질 | Chemical substance requirements
Chemical composition | 화학적 구성 | Analyze the chemical composition
Substance threshold | 물질 허용 기준치 | Exceed the substance threshold
Concentration | 농도 | Maximum concentration
Heavy metal | 중금속 | Heavy metal restriction
Lead | 납 | Lead content
Mercury | 수은 | Mercury restriction
Cadmium | 카드뮴 | Cadmium limit
Flame retardant | 난연제 | Restricted flame retardants
Phthalate | 프탈레이트 | Phthalate restrictions
Energy efficiency | 에너지 효율 | Energy efficiency standards
Energy consumption | 에너지 소비량 | Annual energy consumption
Standby power | 대기전력 | Standby power consumption
Power consumption | 소비전력 | Rated power consumption
Energy label | 에너지 라벨 | Energy label requirements
Recycling | 재활용 | Product recycling
Recyclability | 재활용 가능성 | Improve recyclability
E-waste | 전자폐기물 | E-waste management
Waste management | 폐기물 관리 | Waste management requirements
Battery safety | 배터리 안전 | Battery safety requirements
Battery compliance | 배터리 규정 준수 | Battery compliance testing
Repairability | 수리 가능성 | Product repairability
Spare parts | 교체 부품 | Spare parts availability
Right to repair | 수리받을 권리 | Right to repair requirements
Eco-design | 친환경 설계 | Eco-design requirements
Sustainability claim | 지속가능성 관련 주장 | Substantiate sustainability claims
Environmental claim | 환경 관련 표시·주장 | Environmental claims in marketing
Carbon footprint | 탄소발자국 | Product carbon footprint
Packaging requirements | 포장 관련 요구사항 | Meet packaging requirements`,

  'v-verb': `
Arrange | 준비하다·조율하다 | Arrange a meeting
Reschedule | 일정을 변경하다 | Reschedule an appointment
Postpone | 연기하다 | Postpone the inspection
Confirm | 확인하다·확정하다 | Confirm the reservation
Notify | 통지하다 | Notify the customer
Inform | 알리다 | Inform the relevant team
Request | 요청하다 | Request additional information
Require | 요구하다·필요로 하다 | Require additional testing
Provide | 제공하다 | Provide supporting documents
Obtain | 획득하다·취득하다 | Obtain approval
Submit | 제출하다 | Submit the application
Approve | 승인하다 | Approve the request
Reject | 거절하다·불합격 처리하다 | Reject the application
Deny | 거부하다 | Deny the request
Allow | 허용하다 | Allow sufficient time
Prohibit | 금지하다 | Prohibit the use of certain substances
Restrict | 제한하다 | Restrict the use
Comply | 준수하다 | Comply with regulations
Violate | 위반하다 | Violate the requirements
Apply | 적용되다·신청하다 | Apply to this product
Govern | 규율하다·관할하다 | Govern product safety requirements
Mandate | 의무화하다 | Mandate additional testing
Impose | 부과하다·강제하다 | Impose restrictions
Exempt | 면제하다 (형용사: 면제된) | Exempt certain products
Authorize | 권한을 부여하다·인가하다 | Authorize a third party
Certify | 인증하다 | Certify the product
Register | 등록하다 | Register the product
Declare | 선언하다·신고하다 | Declare conformity
Disclose | 공개하다·고지하다 | Disclose relevant information
Demonstrate | 입증하다·보여주다 | Demonstrate compliance
Substantiate | 근거를 들어 입증하다 | Substantiate a claim
Verify | 검증하다·확인하다 | Verify the test results
Validate | 유효성을 확인하다 | Validate the methodology
Assess | 평가하다 | Assess the risk
Evaluate | 평가하다 | Evaluate product performance
Inspect | 검사하다 | Inspect the product
Audit | 감사하다 | Audit the supplier
Monitor | 모니터링하다 | Monitor regulatory changes
Investigate | 조사하다 | Investigate the incident
Identify | 식별하다·파악하다 | Identify the root cause
Determine | 결정하다·판단하다 | Determine the applicability
Establish | 수립하다 | Establish a procedure
Implement | 실행·도입하다 | Implement corrective actions
Maintain | 유지하다·관리하다·유지보수하다 | Maintain compliance
Retain | 보관하다·유지하다 | Retain test records
Preserve | 보존하다 | Preserve the evidence
Mitigate | 완화하다 | Mitigate potential risks
Remediate | 시정·개선하다 | Remediate the issue
Resolve | 해결하다 | Resolve the issue
Address | 다루다·대응하다 | Address the concern
Escalate | 상위 보고하다 | Escalate the issue
Withdraw | 철회하다·철수하다 | Withdraw the product
Reimburse | 비용을 상환하다 | Reimburse the customer
Dispute | 이의를 제기하다 | Dispute the charge
Waive | 면제하다·포기하다 | Waive the fee
Renew | 갱신하다 | Renew the certification
Expire | 만료되다 | The certificate expires
Replace | 교체하다 | Replace the defective component
Install | 설치하다 | Install the software
Unplug | 플러그를 뽑다 | Unplug the device
Reset | 초기화·재설정하다 | Reset the device
Troubleshoot | 문제를 진단하고 해결하다 | Troubleshoot the issue`,

  'v-adj': `
Relevant | 관련 있는 | Relevant information
Required | 필수적인·요구되는 | Required documents
Optional | 선택적인 | Optional coverage
Eligible | 자격이 있는 | Eligible for reimbursement
Ineligible | 자격이 없는 | Ineligible applicants
Consistent | 일관된 | Consistent test results
Inconsistent | 일관되지 않은 | Inconsistent findings
Accurate | 정확한 | Accurate information
Precise | 정밀한 | Precise measurement
Reliable | 신뢰할 수 있는 | Reliable data
Valid | 유효한 | Valid certificate
Invalid | 유효하지 않은 | Invalid document
Effective | 효과적인 | Effective solution
Efficient | 효율적인 | Efficient process
Adequate | 충분한·적절한 | Adequate evidence
Insufficient | 불충분한 | Insufficient information
Reasonable | 합리적인 | Reasonable expectation
Appropriate | 적절한 | Appropriate measures
Significant | 상당한·중요한 | Significant impact
Substantial | 상당한·실질적인 | Substantial improvement
Potential | 잠재적인 | Potential risk
Pending | 보류 중인·처리 대기 중인 | Pending approval
Outstanding | 미해결의·미처리의 | Outstanding issues
Overdue | 기한이 지난 | Overdue payment
Preliminary | 예비의·초기의 | Preliminary results
Final | 최종의 | Final assessment
Interim | 중간의·잠정적인 | Interim report
Temporary | 임시의 | Temporary solution
Permanent | 영구적인 | Permanent correction
External | 외부의 | External assessment
Internal | 내부의 | Internal process
Independent | 독립적인 | Independent evaluation
Objective | 객관적인 | Objective assessment
Subjective | 주관적인 | Subjective assessment
Feasible | 실행 가능한 | Feasible solution
Unavoidable | 불가피한 | Unavoidable delay
Reasonably foreseeable | 합리적으로 예견 가능한 | Reasonably foreseeable misuse
Defective | 결함이 있는 | Defective unit
Faulty | 고장 난·결함이 있는 | Faulty component
Damaged | 손상된 | Damaged packaging
Hazardous | 유해한·위험한 | Hazardous material
Contaminated | 오염된 | Contaminated material
Unauthorized | 승인되지 않은 | Unauthorized modification
Confidential | 기밀의 | Confidential information
Sensitive | 민감한 | Sensitive information
Transparent | 투명한 | Transparent process
Proactive | 선제적인 | Proactive approach
Responsive | 대응이 빠른 | Responsive team
Accountable | 책임을 지는 | Accountable for the outcome
Sustainable | 지속 가능한 | Sustainable solution`,
};

/** 약어 — 한글 설명이 뜻, 전체 이름은 메모로 */
const ACRONYMS = {
  'v-org': `
CPSC | 소비자 제품 안전 위원회 (미국) | Consumer Product Safety Commission
FCC | 통신·무선·전자파 규제 기관 (미국) | Federal Communications Commission
FTC | 소비자 보호·광고·거래 규제 기관 (미국) | Federal Trade Commission
DOE | 에너지 효율·에너지 규제 담당 부처 (미국 에너지부) | Department of Energy
EPA | 환경·화학물질 규제 기관 (미국 환경보호청) | Environmental Protection Agency
OSHA | 산업안전·보건 규제 기관 (미국) | Occupational Safety and Health Administration
CBP | 수출입·통관·국경 관리 기관 (미국 세관국경보호청) | Customs and Border Protection`,
  'v-acr': `
RoHS | 전기전자제품 유해물질 사용 제한 | Restriction of Hazardous Substances
REACH | EU 화학물질 규제 체계 | Registration, Evaluation, Authorisation and Restriction of Chemicals
WEEE | 전기전자 폐기물 관련 제도 | Waste Electrical and Electronic Equipment
CE | EU 적합성 표시 | Conformité Européenne
IEC | 국제전기기술위원회 | International Electrotechnical Commission
ISO | 국제표준화기구 | International Organization for Standardization
ASTM | 시험 및 재료 관련 표준 개발 기관 | ASTM International
ANSI | 미국 국가표준 관련 기관 | American National Standards Institute
UL | 안전시험·인증 및 표준 관련 조직·체계 | UL Solutions / UL Standards
ETL | 제3자 시험·인증 관련 표시 | Intertek ETL Listed Mark
NRTL | OSHA가 인정하는 시험기관 프로그램 | Nationally Recognized Testing Laboratory
FCC ID | FCC 장비 인증 식별번호 | FCC equipment authorization identification
Energy Star | 에너지 효율 관련 프로그램 | ENERGY STAR program
SDS | 물질안전보건자료 | Safety Data Sheet
SCIP | EU 유해 우려 물질 데이터베이스 | Substances of Concern In articles as such or in complex objects (Products)
CAPA | 시정 및 예방조치 | Corrective and Preventive Action
RFI | 정보·자료 요청 | Request for Information
RFP | 제안 요청서 | Request for Proposal
DoC | 적합성 선언서 | Declaration of Conformity
NRTL Listing | NRTL 시험기관의 인증·등재 | NRTL certification / listing
EMC | 전자파 적합성 | Electromagnetic Compatibility
EMI | 전자파 간섭 | Electromagnetic Interference
ESD | 정전기 방전 | Electrostatic Discharge
RF | 무선 주파수 | Radio Frequency
SAR | 전자파 흡수율 | Specific Absorption Rate`,
};

/** 약어별 추가 주의사항 */
const ACR_NOTES = {
  CE: 'CE·UL·ETL·NRTL은 같은 종류의 인증이나 법적 승인이 아님 — 성격과 적용 범위를 따로 이해할 것',
  UL: 'CE·UL·ETL·NRTL은 같은 종류의 인증이나 법적 승인이 아님 — 성격과 적용 범위를 따로 이해할 것',
  ETL: 'CE·UL·ETL·NRTL은 같은 종류의 인증이나 법적 승인이 아님 — 성격과 적용 범위를 따로 이해할 것',
  NRTL: 'CE·UL·ETL·NRTL은 같은 종류의 인증이나 법적 승인이 아님 — 성격과 적용 범위를 따로 이해할 것',
};

/** Part 4 — 헷갈리면 업무상 의미가 크게 달라지는 짝 */
const CONFUSABLES = `
Regulation | Standard | 법적 규제 / 기술적 표준
Requirement | Recommendation | 요구사항 / 권고사항
Mandatory | Voluntary | 의무적인 / 자발적인
Certification | Accreditation | 제품·조직 등에 대한 인증 / 시험기관 등의 인정
Approval | Authorization | 승인 / 공식적인 권한 부여
Verification | Validation | 요구조건 충족 확인 / 의도한 용도에 대한 유효성 확인
Accuracy | Precision | 정확도 / 정밀도
Reliability | Durability | 신뢰성 / 내구성
Defect | Failure | 결함 / 기능 고장
Hazard | Risk | 위해 요인 / 발생 가능성과 심각성을 고려한 위험
Correction | Corrective action | 발견된 문제의 직접 수정 / 원인 제거를 위한 시정조치
Prevention | Mitigation | 발생 예방 / 위험 또는 영향 완화
Recall | Withdrawal | 소비자 제품 회수 / 시장에서의 제품 철수
Audit | Inspection | 체계적인 준수 여부 감사 / 특정 대상의 검사
Report | Notification | 보고 / 통지
Exemption | Waiver | 법규상 면제 / 특정 요건의 면제·유예 승인
Compliance | Conformity | 규제·의무 준수 / 특정 요구사항과의 적합성
Manufacturer | Supplier | 제조업체 / 공급업체
Test report | Certificate | 시험 결과 문서 / 인증·증명 문서
Product safety | Product reliability | 사용상 안전 / 일정 기간 안정적으로 기능하는 능력`;

/** 어휘 학습용 AI 코치 지침 (결과 화면의 프롬프트 복사에 덧붙임) */
export const VOCAB_COACH_PROMPT = `Vocabulary coaching rules:
- Assess my level before teaching each word. Do not assume I know a word just because I understand its Korean translation.
- Prioritize high-frequency B1-B2 vocabulary and essential B2-C1 professional vocabulary for everyday American life and my professional role.
- For each word: give a concise Korean definition, explain it in simple English, give a natural American English example, show common collocations and prepositions, explain commonly confused words, then ask me to create my own sentence.
- Test both passive recognition and active recall. Mark each word as 1 Unknown, 2 Recognized but difficult to use, 3 Can use with some hesitation, 4 Can use naturally and confidently, and review 1 and 2 first.
- Use spaced repetition and gradually increase the difficulty.`;

const lines = (block) => block.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split('|').map((x) => x.trim()));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const keyOf = (s) => s.toLowerCase().trim();

function buildVocab() {
  const rows = [];
  for (const [cat, block] of Object.entries(WORDS)) {
    for (const [text, meaning, example] of lines(block)) rows.push({ cat, text, meaning, example, note: '' });
  }
  for (const [cat, block] of Object.entries(ACRONYMS)) {
    for (const [text, meaning, full] of lines(block)) {
      rows.push({ cat, text, meaning, example: '', note: full + (ACR_NOTES[text] ? ` · ${ACR_NOTES[text]}` : ''), acronym: true });
    }
  }
  // 혼동 용어: 짝 카드 + 각 단어 카드에 '헷갈림 주의' 메모
  const confNote = {};
  for (const [a, b, diff] of lines(CONFUSABLES)) {
    const [da, db] = diff.split(' / ');
    rows.push({ cat: 'v-conf', text: `${a} vs. ${b}`, meaning: diff, example: '', note: `${a} → ${da} · ${b} → ${db}` });
    confNote[keyOf(a)] = `헷갈림 주의: ${a}(${da}) ↔ ${b}(${db})`;
    confNote[keyOf(b)] = `헷갈림 주의: ${b}(${db}) ↔ ${a}(${da})`;
  }

  const seen = new Set();
  const seq = {};
  const cards = [];
  for (const r of rows) {
    const id = 'voc:' + slug(r.text);
    if (seen.has(id)) continue; // 여러 분류에 나오는 단어는 처음 나온 곳에 한 번만
    seen.add(id);
    const note = [r.note, r.cat !== 'v-conf' ? confNote[keyOf(r.text)] : ''].filter(Boolean).join(' · ');
    cards.push({
      id, deck: 'voc', kind: 'phrase', cat: r.cat, text: r.text, meaning: r.meaning, example: r.example,
      wrong: '', note, pattern: null, acronym: !!r.acronym, seq: (seq[r.cat] = (seq[r.cat] ?? -1) + 1),
    });
  }

  // 추천 비율(30/30/20/20)대로 새 단어가 섞이도록 순서 키를 매긴다
  const out = [];
  for (const g of VOC_GROUPS) {
    const inGroup = cards.filter((c) => g.cats.includes(c.cat))
      .sort((x, y) => x.seq - y.seq || g.cats.indexOf(x.cat) - g.cats.indexOf(y.cat));
    inGroup.forEach((c, n) => out.push({ ...c, phase: g.id, key: (n + 0.5) / g.share + g.id * 1e-3 }));
  }
  return out.sort((a, b) => a.key - b.key);
}

export const VOCAB = buildVocab();
