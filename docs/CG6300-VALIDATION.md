# Hitachi CG6300 · 구현·검증 기록

2026-12-04 · 데스크톱 모듈 뷰어 개정

## 모델 명세

대상은 CG6300 i 공개 판매 구성이다. 우측 손잡이·카메라와 포트 등 특정 이미지를 모방하기 위해 원본 사진을 텍스처로 사용하지 않았다. 지오메트리는 [machine.ts](../src/model/machine.ts), 부품 ID와 근거는 [parts.ts](../src/model/parts.ts)에서 관리한다. 좌표는 m 단위 우수계이며 +Y가 위, +Z가 Load Port 전면이다. 베이스 바닥이 Y=0 기준이다. 장비 전체 실제 치수는 미확인이므로 위치 및 치수를 시각 추정값으로 사용했다.

| 하위 그룹 | 구성과 근거 |
|---|---|
| Exterior Shell | Main Enclosure, 이중 Mesh Panels, 측면 도어와 손잡이, 창이 있는 Transfer Side Cover, Service Panel 및 외부 캐비닛 도어. SL Semi 설치 사진과 LIMITEK 정면 사진 중심. |
| Exterior Details | 3× Load Port, 각 Port의 Door Plate, Status Strip, Docking Tray, Lower Pedestal. 외부 캐비닛은 본체와 떨어진 프레임 및 하부 Cable Bundle로 연결. 베이스와 Signal Tower는 설치 사진, Operator Console은 Hitachi 사진 중심. |
| Interior Assemblies | Process Bay의 Metrology Frame, SEM Column, Vacuum Chamber, Stage, Vacuum Services, Hoses and Harnesses. 별도 Cabinet Rack, Connector Panel, Fan Bank와 Wafer Handling의 Transfer Deck 및 Load Lock Assembly. 개방 사진의 보이는 형상과 함께 교육용 형상과 좌표 추정치를 사용. |
| Concept Motion | Wafer Transfer Robot과 300 mm Wafer. 도킹 → 픽업 → Load Lock → 측정 위치 → 복귀. Port A의 Plate, 링크, 경유 지점과 이동 속도는 설명용. |

## 확인 결과

| 항목 | 결과 |
|---|---|
| TypeScript·Vite 빌드 | 통과. 단일 JS 번들 크기 경고가 있으며 외부 CDN을 사용하지 않는다. |
| 단위 테스트 6개 | 부품 계층과 근거, 3-Port 구조, 모델과 ID 연결, 지름, 왕복 자세, 본체와 외부 Cabinet의 물리 분리, Load Lock 경유 지점을 확인했다. |
| GLB 내보내기 및 재로딩 | 정적 GLB에 57개 선택 ID와 외관·고정 부품·내부·개념 모션의 4개 그룹을 포함한다. 애니메이션은 HTML 뷰어에서 실행한다. |
| 데스크톱 렌더와 조작 | 1440×900 Chromium에서 4개 모듈 표시점, 확대 및 격리, 단면 높이, 부품 검색, 근거, 와이어프레임, 개념 재생·일시정지·단계 이동·초기화를 확인했다. |
| 단일 HTML | 네트워크를 차단한 Chromium에서 단일 `file://` HTML을 열어 렌더와 조작을 확인했다. 외부 HTTP 요청 0건, 콘솔 오류 0건. 실제 반입 PC는 미검증이다. |
| 엔지니어링 검증 | 전체 형상 실측, 물리적 간섭/충돌 전수 검사, 실제 구동축·경로·타이밍, 사내 GPU 성능은 미검증이다. |
| 두 번째 설비 | CG6300만 제공한다. 별도 설비 자산 및 설비 전환 검증은 SEMVision 작업에서 수행한다. |

## 실물 사진과 렌더 비교

- **정면** S-F와 L-F의 Port 3열, Port 상단 Status Strip, 회색 Door Plate의 두 원형 요소, 돌출 Tray, 하부 슬롯, 상단 두 Mesh Panel의 배치를 대조했다. 사진상 밝기와 대비는 조명과 노출에 따라 달라 색상은 근사했다.
- **사시와 측면** S-Q 및 S-S의 베이스 돌출, 액세스 도어 분할, 반사 외장의 작은 창을 비교했다. 반대 측면은 근사했다.
- **후면과 외부 캐비닛** S-R의 돌출 상부와 이중 손잡이 형태, L-E의 랙과 선반, 도어 팬을 모델링했다. 캐비닛은 본체 옆에 간격을 두어 배치했으며 이격 거리·방향·배선 끝점은 추정이다.
- **내부** L-P의 이중 프레임, 수직 금속 본체, 원통 플랜지 및 케이블 묶음을 참고했다. 사진별 설치 상태가 달라 정량 오차는 산정하지 않았다. Load Lock 본체, 두 Gate, Lift Pins와 이송 궤적은 개념 표현이다.

비교 기준 사진과 번호는 [CG6300-P1.md](CG6300-P1.md)에 기록했다. 화면 표현과 부품 선택을 검증했으며, 제조·정비·안전용 모델 검증의 근거로 쓰지 않는다.
