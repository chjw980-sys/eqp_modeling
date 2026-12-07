# Equipment 3D OneView 오프라인 실행 안내

1. ZIP을 풀고 `Equipment-3D-OneView.html`을 데스크톱 Chrome 또는 Edge에서 엽니다. 모델과 프로그램은 HTML에 들어 있습니다. 3D 보기를 위해 브라우저의 WebGL 2 지원이 필요합니다.
2. 설비 라이브러리에서 CG6300, SEMVision G6/G7, VeritySEM 6i 중 하나를 선택합니다. 표시점, 3D 형상 또는 부품 목록에서 모듈을 고르면 부품 정보와 확대, 격리, 단면을 사용할 수 있습니다. SEMVision의 외부 Rack을 선택하면 캐비닛 내부 보기를 열 수 있습니다.
3. **웨이퍼 이송**의 **ETU 이송 → Load Lock → 격리 → ITU 이송**을 차례로 눌러 인계를 봅니다. 아래에 웨이퍼를 받치는 부품과 양쪽 Gate 상태가 표시됩니다. 부품 탐색에서 `External Transfer Unit (ETU)`, `Load Lock Assembly`, `Internal Transfer Unit (ITU)`를 찾아 격리할 수 있습니다. CG6300i 암의 베이스와 링크는 실물 사진을 참고했습니다. 각 설비의 이송 자세와 시간은 설명용이며 **0.5×** 재생을 지원합니다.
4. 오른쪽 상단의 **분해 보기**를 열고 슬라이더로 조립과 최대 분해 사이를 이동합니다. 3D 형상이나 표시점을 눌러 모듈을 선택할 수 있습니다. **웨이퍼 이송**을 함께 열면 이송 모듈이 조립 위치로 돌아오고 점선으로 이동 경로를 표시합니다. 모듈이 벌어지는 방향과 간격은 교육용입니다.

## 파일 구성

| 파일 | 내용 |
|---|---|
| `Equipment-3D-OneView.html` | 인터랙티브 뷰어와 세 설비의 이송 애니메이션 |
| `CG6300-visualization.glb` | CG6300 판매 자료 기준의 정적 모델 |
| `CG6300-FOUP.glb` | CG6300 FOUP 탑재 외관의 정적 모델 |
| `SEMVision-G6-G7.glb` | SEMVision G6/G7 대표 구성의 정적 모델 |
| `VeritySEM-6i.glb` | VeritySEM 6i 300 mm 3포트 구성의 정적 모델 |
| `OFFLINE-README.md` | 오프라인 실행 및 조작 안내 |
| `ONEVIEW-VALIDATION.md` | 모델, 뷰어 조작, 오프라인 실행 검증 결과 |
| `THIRD-PARTY-NOTICES.md`, `SHA256SUMS.txt` | 런타임 라이선스와 파일 무결성 해시 |

사내 반입은 소속 조직의 승인 절차를 따르세요. 설치 치수와 서비스 작업에는 해당 호기의 승인 도면과 정비 문서가 필요합니다.
