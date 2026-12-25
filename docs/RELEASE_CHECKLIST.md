# v1.8.0 Stable · 배포 점검

- [x] RC1 자동 검사 324건과 두 건의 모의 경기 결과를 이전 검증으로 분리
- [x] Windows 26.71 시험 사본에서 지면 출발·시간 만료·연습 제외·가상 기록 재조회·메뉴 표시 확인
- [x] 입장 시 팩 관련 경고와 확인 범위를 QA_REPORT.md에 기록
- [x] Stable 표시와 정식 패키지 무결성 점검
- [ ] 실제 여러 기기의 정식 경기는 미실시
- [x] [Stable 소스 CI](https://github.com/geumyi22/Manhunt-Night/actions/runs/51753744383)에서 타입, 324건 회귀, QuickJS 모의 경기 2건과 패키지 검증 통과
- [x] 최초 전달본과 대조할 전용 월드 및 애드온의 SHA-256을 배포 절차에 고정

## 게시 결과 확인

[공개 릴리스](https://github.com/geumyi22/Manhunt-Night/releases/tag/v1.8.0)에서 태그 대상과 Latest 표시, 배포 파일을 확인합니다. 최종 커밋의 [Source QA](https://github.com/geumyi22/Manhunt-Night/actions/workflows/qa.yml)에서 배포 후 재다운로드 검사 결과를 확인할 수 있습니다.
