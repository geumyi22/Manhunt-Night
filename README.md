# Manhunt Night · v1.8.0 Stable

**Minecraft Bedrock Edition** · 정식 경기 2~8명 · 1인 연습 · 2026년 12월 25일

러너 한 명이 도망치고 헌터 최대 일곱 명이 팀을 이뤄 쫓습니다. 클래식에서는 러너가 엔더 드래곤을 잡아야 이깁니다. **생존**에서는 정해진 시간까지 버티면 되고, **스피드런**에서는 시간이 헌터 편입니다.

[**전용 월드 받기**](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_v1.8.0.mcworld)　·　[다른 맵용 애드온](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_v1.8.0.mcaddon)　·　[전체 ZIP](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_v1.8.0_FullFiles.zip)　·　[릴리스 노트](https://github.com/geumyi22/Manhunt-Night/releases/tag/v1.8.0)

## 설치 파일 선택

| 플레이할 곳 | 설치 방법 |
| --- | --- |
| 새 전용 월드 | `.mcworld`를 Minecraft로 열고 새로 생긴 월드에 입장하세요. 두 팩이 들어 있습니다. |
| 다른 시드나 커스텀 맵 | 먼저 월드를 복사하세요. `.mcaddon`을 가져온 뒤 **복사본**에서 행동 팩과 리소스 팩을 모두 켜세요. |

> **월드를 먼저 백업하세요.** 경기 시작, 연습, 참가자 초기화 시 소지품·장비·경험치가 사라집니다. 경기 초기화로 지형이나 드래곤은 복원되지 않습니다. 처음 상태로 돌아가려면 새로 가져온 월드나 백업을 사용하세요.

Bedrock 26.62 기준이며 실험 기능을 켤 필요가 없습니다. RC1과 정식판은 팩 UUID와 버전 번호가 같습니다. 이전 팩을 중복 적용하지 말고 `/mh:menu`에서 **v1.8.0 Stable**을 확인하세요. [설치와 복구](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/INSTALL.md)

## 첫 경기 추천 · 5분 생존

1. 호스트가 로비에서 `/mh:menu` → **경기 모드 · 시간 · 전원 준비**를 열어 **생존 / 5분**을 선택합니다. 시간제 추적 보정은 켜 둡니다.
2. 러너를 지정하거나 무작위로 정합니다. `/mh:brief`로 규칙과 인원을 확인하세요. 전원 준비를 필수로 설정했다면 호스트도 `/mh:ready`를 입력해야 합니다.
3. 호스트가 경기를 시작합니다. 기본 설정에서는 러너 출발 **1분 40초** 후 추적기 제작법이 공개됩니다. **3분 20초**까지 제작을 마치지 못한 헌터 팀에는 추적기가 지급됩니다.

| 모드 | 러너가 이기려면 | 시간 만료 시 |
| --- | --- | --- |
| 클래식 · 기본 | 살아서 엔더 드래곤 처치 | 시간 제한 없음 |
| 생존 | 제한 시간까지 생존하거나 드래곤 처치 | 러너 승리 |
| 스피드런 | 제한 시간 안에 드래곤 처치 | 헌터 승리 |

시간제 경기는 **5~180분** 사이에서 5분 단위로 설정합니다. 러너가 마지막 목숨을 잃으면 모든 모드에서 헌터가 이깁니다. 출발 전 카운트다운과 일시정지 시간은 경기 시간에서 뺍니다.

## 경기 중 자주 쓰는 명령

| 명령 | 기능 |
| --- | --- |
| `/mh:menu` | 경기 관리, 설정, 일시정지와 재개 |
| `/mh:brief` · `/mh:ready` | 규칙과 준비 현황 확인 · 내 준비 상태 전환 |
| `/mh:trackerrecipe` · `/mh:craft` | 팀에 필요한 재료와 내 재료 확인 · 투척 제작 전환 |
| `/mh:hud` | 내 화면에서 팀 목록과 보조 문구 축소 또는 복원 |
| `/mh:history` | 월드의 최근 정식 5경기 요약과 내 역할별 전적 확인 |
| `/mh:unstuck` | 로비 이동 또는 경기 중 카메라와 입력 복구 |

## 검증 범위와 알려진 문제

- **자동 검사**　Stable 소스 회귀 테스트 324건을 통과했습니다. 2인 생존과 8인 스피드런은 QuickJS에서 서버 동작을 모의한 시험입니다.
- **Windows Bedrock 26.71**　격리한 1인 연습 사본에서 지면 출발, 시간 만료 승리, 연습 전적 제외, 메뉴와 설정을 확인했습니다. 시간 만료는 297초로 앞당긴 뒤 300초에 판정했습니다.
- **팩 로딩 경고**　실기 입장 시 경고가 한 번 표시됐습니다. 스크립트와 전용 아이콘은 작동했으나 원인은 확인하지 못했습니다. 메뉴나 아이콘이 보이지 않으면 [설치 안내](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/INSTALL.md)에 따라 팩 적용 상태를 확인하세요.
- 실제 다인전, 재접속 후 정식 전적 유지, 8인 성능과 네트워크 지연은 이번 버전에서 측정하지 않았습니다.

[전체 규칙](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/FEATURES.md) · [변경 기록](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/CHANGELOG.md) · [검증 보고서](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/QA_REPORT.md) · [2인 점검표](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/FRIENDS_TEST.md) · [소스 ZIP](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_Source_v1.8.0.zip) · [빌드 방법](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/BUILD.md)

이전 [v1.7.5 Stable](https://github.com/geumyi22/Manhunt-Night/releases/tag/v1.7.5)과 [2026년 12월 14일 종결 당시 기록](https://github.com/geumyi22/Manhunt-Night/blob/a8583bf460af21c6dd34c3f116f711104eae4cf6/README.md)은 그대로 보존합니다.
