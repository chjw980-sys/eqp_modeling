# Equipment 3D OneView 오프라인 실행 안내

1. ZIP을 풀고 `Equipment-3D-OneView.html`을 데스크톱 Chrome 또는 Edge에서 엽니다. 모델과 프로그램은 HTML에 들어 있습니다. 3D 보기를 위해 브라우저의 WebGL 2 지원이 필요합니다.
2. 설비 라이브러리에서 CG6300, SEMVision G6/G7, VeritySEM 6i 중 하나를 선택합니다. 표시점, 3D 형상 또는 부품 목록에서 모듈을 고르면 확대, 격리, 단면, 공개 근거를 사용할 수 있습니다. SEMVision의 외부 Rack을 선택하면 캐비닛 내부 보기를 열 수 있습니다.
3. 웨이퍼 이송을 열면 재생하거나 구간별로 이동할 수 있습니다. 로봇 자세, Load Lock 경유 위치, 작동 시간은 설명용 개념 모델입니다.

## 파일 구성

| 파일 | 내용 |
|---|---|
| `Equipment-3D-OneView.html` | 인터랙티브 뷰어와 세 설비의 이송 애니메이션 |
| `CG6300-visualization.glb` | CG6300 판매 자료 기준의 정적 모델 |
| `CG6300-FOUP.glb` | CG6300 FOUP 탑재 외관의 정적 모델 |
| `SEMVision-G6-G7.glb` | SEMVision G6/G7 대표 구성의 정적 모델 |
| `VeritySEM-6i.glb` | VeritySEM 6i 300 mm 3포트 구성의 정적 모델 |
| `CG6300-P1.md`, `SEMVISION-P1.md`, `VERITY-P1.md` | 설비별 사진 관찰 위치, 적용 구성, 출처와 추정 범위 |
| `ONEVIEW-VALIDATION.md` | 모델, 뷰어 조작, 오프라인 실행 검증 결과 |
| `THIRD-PARTY-NOTICES.md`, `SHA256SUMS.txt` | 런타임 라이선스와 파일 무결성 해시 |

재배포 허가를 확인하지 못한 제조사·판매사 사진과 PDF는 출처 링크로 제공합니다. 링크를 열 때는 인터넷이 필요합니다. 사내 반입은 소속 조직의 승인 절차를 따르세요. 설치 치수와 서비스 작업에는 해당 호기의 승인 도면과 정비 문서가 필요합니다.
