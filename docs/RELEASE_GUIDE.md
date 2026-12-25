# Manhunt Night v1.8.0 Stable · 파일 구성

| 파일 | 용도 |
|---|---|
| `Manhunt_Night_v1.8.0.mcworld` | 행동 팩과 리소스 팩을 내장한 새 전용 월드 |
| `Manhunt_Night_v1.8.0.mcaddon` | 다른 월드 복사본에 적용할 두 팩 |
| `Manhunt_Night_Source_v1.8.0.zip` | 소스, 테스트, 빌드 도구와 문서 |
| `Manhunt_Night_v1.8.0_FullFiles.zip` | 위 세 파일과 설치 안내, 검증 자료, 파일별 SHA-256 목록 |

전체 ZIP은 별도 `.sha256` 파일과 대조하고, 압축을 푼 뒤에는 `SHA256SUMS.txt`로 개별 파일을 확인하세요. 검증 범위는 `QA_REPORT.md`에 정리되어 있습니다.

이전 RC1과 두 팩의 UUID와 버전 번호 1.8.0이 같습니다. 캐시가 남을 수 있으므로 별도 월드를 열고 `/mh:menu`에 **v1.8.0 Stable**이 표시되는지 확인하세요.

## GitHub 정식판

- [공개 릴리스](https://github.com/geumyi22/Manhunt-Night/releases/tag/v1.8.0) · [릴리스 노트](RELEASE_NOTES_v1.8.0.md) · [소스 빌드](BUILD.md)
- GitHub용 문서와 빌드 설정을 반영해 전체 ZIP과 소스 ZIP은 최초 전달본과 구성이 다릅니다. `.mcworld`와 `.mcaddon`의 기준 SHA-256은 아래와 같습니다.

```text
81bb759ff381636e9c76304e3a1bea7af92671b2fd52431e69d19d4853af6ccc  Manhunt_Night_v1.8.0.mcworld
877116f20f7234268942b1dca58d5402c2070d3c4beecc9cc752bbe81c92dfca  Manhunt_Night_v1.8.0.mcaddon
```
