# Manhunt Night v1.8.0 Stable

**2026년 12월 25일 · Minecraft Bedrock 26.62 기준 · 2~8인 경기 및 1인 연습**

이번 버전부터 친구들과 **5분짜리 생존전**을 열 수 있습니다. 호스트가 `/mh:menu`에서 **경기 모드 · 시간 · 전원 준비**를 열어 설정하세요. 기존 클래식이 기본값입니다.

## 다운로드

| 원하는 구성 | 파일 |
| --- | --- |
| 바로 플레이할 전용 월드 | [Manhunt_Night_v1.8.0.mcworld](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_v1.8.0.mcworld) |
| 다른 맵의 복사본에 적용할 행동 팩과 리소스 팩 | [Manhunt_Night_v1.8.0.mcaddon](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_v1.8.0.mcaddon) |
| 월드, 애드온, 소스, 설치 안내, QA 자료 | [Manhunt_Night_v1.8.0_FullFiles.zip](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_v1.8.0_FullFiles.zip) |
| 개발용 소스, 테스트, 빌드 도구 | [Manhunt_Night_Source_v1.8.0.zip](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_Source_v1.8.0.zip) |

> **기존 월드를 백업하세요.** 전용 월드에는 두 팩이 이미 포함돼 있습니다. 경기 시작·연습·참가자 초기화로 소지품, 장비, 경험치가 사라지며 지형과 드래곤은 복원되지 않습니다. RC1 사용자라면 동일한 팩 UUID와 버전 번호 때문에 캐시가 남을 수 있습니다. 새 월드에서 `/mh:menu`에 **v1.8.0 Stable**이 표시되는지 확인하세요.

## v1.7.5에서 달라진 점

- **생존과 스피드런**　5분부터 180분까지 5분 단위로 설정합니다. 생존에서는 제한 시간까지 버틴 러너가 이기고, 스피드런에서는 그때까지 드래곤을 잡지 못하면 헌터가 이깁니다.
- **짧은 경기의 추적기**　시간제 보정을 켜면 제작법 공개는 늦어도 제한 시간의 ⅓, 자동 지급은 ⅔에 진행됩니다. 5분 경기의 기본 시점은 각각 1분 40초와 3분 20초입니다. 기존에 꺼 둔 기능은 켜지지 않습니다.
- **경기 준비**　`/mh:brief`로 규칙과 인원을 확인하고 `/mh:ready`로 준비 상태를 바꿉니다. 호스트가 전원 준비를 필수로 설정할 수 있습니다. 러너나 규칙이 바뀌면 준비를 다시 받습니다.
- **개인 HUD와 전적**　`/mh:hud`로 보조 문구를 줄이고 `/mh:history`로 최근 정식 5경기의 종료 사유와 내 역할별 승패를 확인합니다. 연습과 중도 초기화는 제외됩니다.
- **제작과 월드 호환성**　팀에 부족한 재료와 개인 소지량을 함께 표시합니다. 외부 맵의 불안정한 발판과 용암 아래 동굴을 피하도록 출발 지점 검사를 보강했습니다. 소집과 경계 복귀 시 실제 시작점을 반영합니다.
- **복구 처리**　미완료 제작 거래, 관전자 소지품, 출발 대기 중 이탈과 저장 실패 처리를 개선했습니다.

## 검증과 알려진 한계

- [Stable 소스 회귀 테스트](https://github.com/geumyi22/Manhunt-Night/actions/runs/51753744383) **324/324** 통과. 2인 생존과 8인 스피드런은 QuickJS 모의 환경에서 확인했습니다. v1.7.5 전용 월드의 DB 파일 4개는 바이트 단위로 보존했습니다.
- Windows Bedrock 26.71에서 별도 1인 사본으로 Y=78 지면 출발, 생존 시간 승리, 연습 전적 제외와 메뉴를 확인했습니다. 시간을 297초로 앞당겨 300초 판정을 관찰했습니다. 전적 재조회에는 가상 기록 1건을 사용했습니다.
- 입장 시 **팩 로딩 경고 1건**이 있었습니다. 등록 정보와 설치 파일 98개가 일치했고 메뉴 아이콘과 스크립트는 작동했습니다. 원인은 미확인입니다.
- 실제 다인 경기, 재접속 후 정식 전적 유지, FPS와 네트워크 성능은 이번 버전에서 확인하지 않았습니다.

[설치 및 복구](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/INSTALL.md) · [검증 보고서](https://github.com/geumyi22/Manhunt-Night/blob/v1.8.0/docs/QA_REPORT.md) · [전체 ZIP SHA-256](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/Manhunt_Night_v1.8.0_FullFiles.zip.sha256) · [파일별 SHA-256](https://github.com/geumyi22/Manhunt-Night/releases/download/v1.8.0/SHA256SUMS.txt) · [전체 변경 내역](https://github.com/geumyi22/Manhunt-Night/compare/v1.7.5...v1.8.0)
