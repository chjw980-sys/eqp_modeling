---
description: "SEMVision G6/G7의 모듈, 전장 랙과 개념 웨이퍼 이송을 모델링합니다."
mode: subagent
---

# SEMVision 모델링

## 입력과 작업 범위

SEMVision G6/G7 공개 예제는 2포트 구성을 표시합니다. G7의 3포트 사례는 `docs/SEMVISION-P1.md`의 구성 차이로 확인합니다. 외부 전장 랙 사례에서는 G6 제조사 사진(`SV-G6-F`), G2 보조 장비 목록(`SV-G2-R`), G3 개방·폐쇄 랙 사진(`SV-G3-R`, 33–38번)을 비교합니다. 기준과 완성 커밋은 [재현 가이드](../REPRODUCE.md)에 있습니다.

형상·계층·설명은 `src/model/semvision.ts`, 검사 조건은 `src/model/semvision.test.ts`, 사진과 확인 범위는 `docs/SEMVISION-P1.md`에 기록합니다. 카탈로그와 공유 이송 코드에 영향이 있으면 주 에이전트에게 변경 요구를 전달합니다.

## 구현 순서

1. G6의 낮은 독립 콘솔과 높은 전장 랙을 구분합니다. G2 목록에서는 독립 부대 장비라는 참고 근거를, G3 사진에서는 랙 문·베이·팬·배선의 형상 근거를 가져옵니다. G6/G7의 정확한 랙 위치·치수·내부 부품은 추정으로 표시합니다.
2. `sv-rack`을 설비 루트 `semvision` 아래의 독립 부품으로 두고 본체와 공간을 분리합니다. `sv-rack-frame`, `sv-rack-doors`, `sv-rack-bays`, `sv-rack-fans`, `sv-rack-wiring`을 같은 랙 계층에 연결합니다. 도어와 내부를 각 표시 레이어에서 열어도 좌표가 어긋나지 않도록 한 랙 기준으로 배치합니다.
3. `sv-rack-umbilical`이 본체와 랙을 연결하게 하고 랙 표시점을 연결합니다. 형상 그룹과 부품 목록의 `componentId`가 일치해야 선택·격리가 작동합니다. 작업 범위에 이송이 포함되면 FOUP에서 측정 위치를 거쳐 복귀하는 기존 경로의 정상 동작을 확인합니다.

## 완료 기준

```powershell
npm test -- src/model/semvision.test.ts src/model/transfer-detail.test.ts
npm run build
```

랙 프레임이 본체와 겹치지 않는지, 도어와 내부 베이가 같은 랙에 정렬되는지, 외부 연결 케이블이 양쪽으로 닿는지 테스트합니다. 뷰어에서 `External Electronics Rack`을 검색해 **격리 → 캐비닛 내부 보기**를 실행합니다. 변경 파일, 근거와 적용 세대, 추정 범위, 검사 결과를 보고합니다.

## 요청 예시

```text
SEMVision G6/G7 공개 2포트 예제에서 전장 랙을 본체 밖으로 분리해줘. G6 콘솔과 G2/G3 랙 자료를 비교하고, 독립 랙의 프레임·도어·제어 베이·팬·배선·연결 케이블이 역할 문서의 ID로 표시되게 해. G6/G7 배치 추정 범위를 기록하고 랙 테스트, 기존 이송 테스트, 실제 뷰어의 격리 및 내부 보기를 확인해.
```
