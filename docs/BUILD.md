# v1.8.0 Stable 빌드 방법

정식 배포 시 사용하는 버전은 Node.js 24.24.0입니다. 개발용 패키지는 게임에 들어가지 않습니다. `Manhunt_Night_Source_v1.8.0.zip`을 풀고 프로젝트 루트에서 아래 명령을 실행합니다. 전용 월드 입력은 [기존 v1.7.5 정식판](https://github.com/geumyi22/Manhunt-Night/releases/tag/v1.7.5)의 `Manhunt_Night_v1.7.5.mcworld`입니다. 원본 SHA-256은 `7c402292164b4cfb9033a4f6a43917cd430442006414bc41c13171060e43b5bc`입니다.

```sh
npm ci --ignore-scripts
npm ci --prefix tests/quickjs --ignore-scripts
npm run typecheck
npm test
node tests/quickjs/smoke.mjs
node tools/verify.mjs --source
node tools/build.mjs --base "../Manhunt_Night_v1.7.5.mcworld"
node tools/verify.mjs
```

월드 없이 애드온과 소스만 확인할 때는 마지막 두 명령을 `node tools/build.mjs --addon-only`와 `node tools/verify.mjs --addon-only`로 바꿉니다. 생성물은 `dist/`에 있습니다. 전체 빌드는 `Manhunt_Night_v1.8.0_FullFiles.zip`과 별도 SHA-256 파일까지 만듭니다.

- QuickJS 검사는 실제 BP 모듈을 사용하고 서버와 폼은 모의 객체로 대체합니다. 추가 인수로 월드나 팩에서 추출한 scripts 디렉터리를 지정할 수 있습니다.
- 배포용 소스 ZIP은 이전 실기 사진·원시 로그와 예전 정식판 배포 워크플로를 제외합니다. 해당 기록은 [기존 저장소](https://github.com/geumyi22/Manhunt-Night/tree/v1.7.5)에 남아 있습니다.
- QA_RESULTS.json은 최초 파일 전달 당시의 기록입니다. QA_REPORT.md에는 GitHub 배포용 소스 검증 결과도 있습니다. 수정 후 재빌드할 때는 새 테스트 결과를 기록하세요. 새 빌드는 입력 월드의 DB를 그대로 복사하며 입력에 포함된 팩은 본 프로젝트의 두 팩으로 교체합니다. 작업 중인 개인 월드를 빌드 입력으로 사용하지 마세요.

## GitHub 배포 검증

배포 전에는 `MANHUNT_SOURCE_COMMIT`에 현재 커밋 SHA를 지정합니다. 소스와 전체 ZIP의 무결성을 비교할 때는 같은 문서, 줄바꿈, 빌드 환경을 사용하세요. GitHub 자동 생성 소스 압축 파일과 프로젝트에서 빌드한 소스 ZIP은 구성이 다릅니다. [버전별 릴리스 노트](RELEASE_NOTES_v1.8.0.md)와 [최초 전달본의 게임 파일 해시](RELEASE_GUIDE.md)를 참고하세요.
