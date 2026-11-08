# StandbyClock

갤럭시(S26 Ultra)용 스탠바이 모드 앱. 충전 중 가로로 세워 두면 화면 보호기로 시계가 켜집니다.

- **플립 시계**: 시/분 카드가 넘어가는 레트로 시계 (AM/PM, 요일·날짜)
- **세계 시계**: 점으로 된 세계 지도 + 도시 시계 3개 + 큰 홈 시계. 지도의 밝은 점은 낮, 어두운 점은 밤이며 실제 태양 위치로 계산해 부드러운 그라데이션으로 표시합니다.
- 인터넷 권한 없음. 모든 데이터(도시 목록, 지도, 태양 위치 계산)는 기기 안에서 처리합니다.

## 사용법

| 동작 | 결과 |
|---|---|
| 좌우 스와이프 | 플립 시계 ↔ 세계 시계 |
| 아래로 스와이프 (화면 높이의 25% 이상) | 종료 |
| 길게 누르기 | 설정 (세계 도시 3곳, 홈 도시, 밝기) |

- 12/24시간제는 시스템 설정을 따릅니다 (설정 > 일반 > 날짜 및 시간 > 24시간 형식).
- 홈 도시(큰 시계, 금색 마커)는 기본값 "자동"이며 폰의 시간대를 따릅니다(한국이면 Seoul).
- 시차는 홈 도시 기준이며 서머타임은 자동 반영됩니다.

## 실행 방법 3가지

1. **화면 보호기 (충전 중 자동 실행)**
   설정 → 디스플레이 → 화면 보호기 → **StandbyClock** 선택 → 시작 시점 **"충전 중"**.
   One UI 버전에 따라 메뉴 위치가 다를 수 있습니다. 설정 앱에서 "화면 보호기"로 검색하거나 앱 설정 화면의 *Open screen saver settings* 버튼을 쓰세요.
2. **퀵 설정 타일**: 알림창을 내려 연필(편집) 버튼 → **Standby clock** 타일을 추가합니다. 누르면 바로 켜집니다.
3. **앱 아이콘**: 런처의 StandbyClock 아이콘. 화면 보호기가 기대대로 켜지지 않을 때의 대안입니다.

## 빌드

요구사항: JDK 17 이상, Android SDK(platform 37, build-tools 37.0.0). Android Studio를 쓰면 자동으로 설치됩니다.

```bash
./gradlew assembleDebug
```

결과물: `app/build/outputs/apk/debug/app-debug.apk`

테스트(JVM 단위 테스트 + Robolectric 화면 렌더링/제스처 테스트):

```bash
./gradlew testDebugUnitTest
```

렌더링된 화면은 `app/build/screenshots/*.png`에 저장됩니다.

## 폰에 설치 (adb)

### 1) 개발자 옵션과 USB 디버깅 켜기
설정 → 휴대전화 정보 → 소프트웨어 정보 → **빌드번호를 7번** 누름 → 설정 → 개발자 옵션 → **USB 디버깅** 켜기.

### 2-a) USB로 연결
USB 케이블로 PC에 연결하고 폰에 뜨는 "USB 디버깅 허용"을 승인합니다.

```bash
adb devices
```

목록에 기기가 `device` 상태로 보이면 연결된 것입니다 (`unauthorized`면 폰의 승인 팝업을 확인하세요).

### 2-b) 무선으로 연결 (같은 Wi-Fi)
개발자 옵션 → **무선 디버깅** 켜기 → "페어링 코드로 기기 페어링"에서 IP:포트와 코드를 확인합니다.

```bash
adb pair 192.168.0.10:37123
```

```bash
adb connect 192.168.0.10:41234
```

(pair 포트와 connect 포트는 서로 다릅니다. connect 포트는 무선 디버깅 화면 상단의 "IP 주소 및 포트"입니다.)

### 3) 설치

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

### 화면 보호기를 adb로 바로 지정 (메뉴를 못 찾을 때)

```bash
adb shell settings put secure screensaver_components com.example.standbyclock/.dream.StandbyDreamService
```

```bash
adb shell settings put secure screensaver_enabled 1
```

```bash
adb shell settings put secure screensaver_activate_on_sleep 1
```

화면 보호기 설정 화면 바로 열기:

```bash
adb shell am start -a android.settings.DREAM_SETTINGS
```

### 장시간 안정성 확인 (1시간 이상)

```bash
adb shell top -n 1 -p $(adb shell pidof com.example.standbyclock)
```

```bash
adb shell dumpsys battery
```

```bash
adb logcat --pid=$(adb shell pidof com.example.standbyclock)
```

## 구조

```
app/src/main/java/com/example/standbyclock/
├─ StandbyActivity.kt          앱 아이콘/타일용 Activity (가로 고정, 화면 켜짐 유지, 시스템바 숨김)
├─ dream/StandbyDreamService   화면 보호기 (Compose용 Lifecycle/SavedState 직접 제공)
├─ tile/StandbyTileService     퀵 설정 타일 → Activity 실행
├─ settings/SettingsActivity   도시/홈 도시/밝기 설정 (화면 보호기 설정의 톱니바퀴와 연결)
├─ core/                       분 단위 시계, 배터리, 설정(SharedPreferences)
│  └─ world/                   도시 목록(ZoneId+위경도), 태양 위치 계산, 육지 마스크
└─ ui/
   ├─ StandbyRoot.kt           좌우 페이지, 아래 스와이프 종료, 길게 눌러 설정
   ├─ flip/                    플립 카드(rotationX 애니메이션) + 플립 시계 화면
   ├─ world/                   세계 시계 화면 + 점 지도(Canvas)
   └─ common/                  번인 방지 이동, 배터리 표시, 해/달 아이콘, 세로창 회전
tools/gen_land_mask.py         점 지도 육지 마스크 생성 스크립트
```

### 점 지도 다시 만들기

```bash
python3 tools/gen_land_mask.py
```

Natural Earth 50m 육지 데이터(퍼블릭 도메인)를 내려받아 `app/src/main/assets/land_mask.txt`(2.5° 격자, 144×55, 위도 80°N~57.5°S)를 다시 생성합니다. 이 스크립트는 개발 중에만 네트워크를 쓰고, 앱은 결과 파일만 사용합니다. `--step`, `--threshold` 등의 옵션으로 해상도를 조절할 수 있습니다.

## 발열/배터리 관련 설계

- 시각 갱신은 분 경계에 한 번만 합니다 (초 단위 루프나 매 프레임 갱신 없음).
- 애니메이션은 분이 바뀔 때의 플립(약 0.6초)과 90초마다 4초간의 번인 방지 이동뿐입니다.
- 점 지도는 밝기 단계별로 묶어서 그려(drawPoints 약 12회) 분마다 한 번만 다시 그립니다.
- 배경은 순흑(#000), 기본 창 밝기는 15%입니다(설정에서 2~100%로 조절).

## 알려진 한계

- **"가로로 세웠을 때만" 켜지게 할 수 없음**: 안드로이드 화면 보호기는 충전 중이면 방향과 상관없이 켜집니다. 공개 API로는 방향 조건을 걸 수 없습니다.
- **화면 보호기는 화면 방향을 고정할 수 없음**: 자동 회전이 꺼져 있으면 세로 창으로 뜰 수 있습니다. 이 경우 시작할 때 가속도 센서를 한 번 읽어 내용을 ±90° 돌려 가로로 그립니다. 켜져 있는 동안 폰을 반대로 돌리면 다시 맞추지 않습니다.
- **삼성 One UI 차이**: 화면 보호기 메뉴 위치나 동작이 One UI 버전에 따라 다를 수 있습니다. 안 켜지면 위의 adb 명령이나 퀵 설정 타일/앱 아이콘을 쓰세요.
- **퀵 설정 타일은 화면 보호기가 아니라 Activity를 엽니다**: 일반 앱이 화면 보호기를 바로 시작하는 공개 API가 없습니다.
- **밝기**: 창 밝기로 조절하며, 화면 보호기 중에는 시스템(자동 밝기/절전 모드)이 덮어쓸 수 있습니다.
- **잠금 상태**: Activity는 잠금 화면 위에 표시됩니다. 길게 눌러 여는 설정은 잠금 해제가 필요합니다.
- **지도 해상도**: 2.5° 격자라 작은 섬(하와이 일부, 태평양 섬 등)은 안 보일 수 있습니다. 등장방형 투영입니다.
- **Android 16 이상의 방향 고정 무시 정책**은 큰 화면(최소 폭 600dp 이상)에만 적용되므로 S26 Ultra(폰)에는 영향이 없습니다.
- 개발 환경(클라우드)에는 실기기와 에뮬레이터가 없어서 화면은 Robolectric 렌더링으로만 검증했습니다. 실기기 확인이 필요합니다.
- 알림 표시(스크린샷의 🔔 개수)는 1차 범위에서 제외했습니다.

## 라이선스 참고

- 폰트: Nunito (SIL Open Font License 1.1, `third_party/nunito/OFL.txt`)
- 지도: Natural Earth (퍼블릭 도메인)
