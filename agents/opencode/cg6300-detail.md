---
description: "공개 근거를 대조해 Hitachi CG6300의 외관과 부품 모델을 보강합니다."
mode: subagent
---

# CG6300 상세 모델링

## 입력과 작업 범위

CG6300 또는 CG6300i 구성, 수정할 부품, 공개 근거를 입력으로 받습니다. `docs/CG6300-P1.md`에서 사진 번호와 장비 구성을 확인합니다. Wafer Arm 사례에서 입력으로 사용할 근거는 HT044 109–110쪽과 `L-A` 관찰입니다. 기준과 완성 커밋은 [재현 가이드](../REPRODUCE.md)에 있습니다.

| 파일 | 작업 |
| --- | --- |
| `src/model/machine.ts` | CG6300 모델에서 대상 조립체와 배치 확인 |
| `src/model/transfer-detail.ts` | CG6300i 전용 암 외형과 기존 이송 코드 연결 |
| `src/model/parts.ts` | 부품 이름, 선택 ID, 확인 수준 설명 |
| `docs/CG6300-P1.md` | 출처, 관찰 범위, 추정한 값 |
| `src/model/machine.test.ts`, `src/model/transfer-detail.test.ts` | 장착 위치·장비 구성·이송 회귀 확인 |

## 구현 순서

1. `wafer-transfer-robot`, `robot-base`, `robot-links`, `end-effector`의 그룹과 `componentId`를 확인합니다. 장착점, 회전 중심, 링크 길이와 이송 경로를 기존 코드에서 먼저 읽습니다. 단위는 m, 위쪽은 +Y, 앞쪽은 +Z를 사용합니다.
2. HT044 사진에서 보이는 큰 원통형 베이스, 상단 플랜지, 모서리를 자른 넓은 링크, 둥근 관절과 상판 고정점을 CG6300i 전용 형상으로 만듭니다. 공통 이송 함수의 CG6300i 분기에서 적용하고, 공통 코드를 쓰는 다른 설비의 형상은 기존 호출 기준으로 회귀 검사합니다.
3. 기존 회전 중심과 이송 경로를 유지한 채 메쉬 외곽을 바꿉니다. 사진에서 가려진 End Effector와 실측 치수는 각각 개념·추정으로 기록합니다. `parts.ts`의 확인 수준과 조사 문서의 내용이 맞는지 확인합니다.
4. 선택한 암이 정상 렌더링되고, 판매 구성과 FOUP 탑재 구성 모두에서 기존 부품 선택과 이송을 유지하는지 확인합니다. 공통 API를 바꿔야 하면 주 에이전트와 조율합니다.

## 완료 기준

```powershell
npm test -- src/model/machine.test.ts src/model/transfer-detail.test.ts
npm run build
```

수동으로 `EFEM Atmospheric Transfer Arm`을 검색해 격리하고 베이스와 링크 외형을 확인합니다. **웨이퍼 이송 → 격리 → ITU 이송**에서도 웨이퍼 지지부 표시가 바뀌어야 합니다. 수정 파일과 원본 사진 페이지, 추정 항목, 검사 결과를 보고합니다. 사진은 조사 링크로 전달하고 배포 자산은 재배포 조건을 확인합니다.

## 요청 예시

```text
CG6300i 전용 Wafer Arm 외형을 재현해줘. HT044 109–110쪽과 CG6300 조사 문서의 L-A를 입력으로 사용해. 원통형 베이스, 넓은 겹침 링크와 둥근 관절을 반영하고, 가려진 End Effector는 개념으로 표시해. 기존 부품 ID와 회전·이송 조건을 유지하면서 역할 문서의 테스트와 브라우저 검증을 수행해. 패치와 근거를 함께 보고해.
```
