# Equipment 3D OneView 사내 모델 적용

화면·조작 기능은 `eqp_modeling`에서 업데이트합니다. 매뉴얼, 사양 JSON, 교체 GLB, 이송 클립과 사내 배포본은 사내 Git 또는 승인된 사내 작업 경로에 둡니다. 사내에서 공개 뷰어의 최신 변경을 받아 조합한 뒤 오프라인 패키지를 만듭니다.

## 시작하기

1. 회사에서 승인한 환경에 공개 뷰어를 내려받고 Node.js 24와 프로젝트 의존성을 준비합니다.
2. 뷰어 저장소 바깥의 별도 폴더에 `manifest.json`을 작성합니다. 교체할 GLB가 있으면 매니페스트 폴더 내부에 둡니다.
3. 뷰어 저장소에서 아래 명령을 실행합니다. 사내 출력 폴더는 뷰어 저장소와 입력 폴더 바깥의 새 폴더 또는 빈 폴더로 지정합니다.

```powershell
npm test
npm run build
npm run package:offline -- "..\oneview-internal-release" --model-pack "..\oneview-internal-models\manifest.json"
```

출력의 `Equipment-3D-OneView.html`을 데스크톱 Chrome 또는 Edge에서 직접 엽니다. 사내 모델·사양이 HTML에 포함됩니다. ZIP으로 공유할 때는 이 출력 폴더의 파일을 사내에서 압축합니다. `npm run package:offline`은 `--model-pack`이 없으면 공개 모델만 빌드합니다.

## 설비와 공통 부품 ID

| 설비 | 모델 ID | EFEM | ETU | Load Lock | ITU | Wafer |
| --- | --- | --- | --- | --- | --- | --- |
| Hitachi CG6300 | `cg6300` | `efem` | `etu` | `load-lock` | `itu` | `wafer` |
| SEMVision G6/G7 | `semvision` | `sv-efem` | `sv-etu` | `sv-lock` | `sv-itu` | `sv-wafer` |
| VeritySEM 6i | `verity` | `v-transfer` | `v-etu` | `v-lock` | `v-itu` | `v-wafer` |

전체 ID는 `src/model/parts.ts`, `src/model/semvision.ts`, `src/model/verity.ts`에서 확인합니다. 제조사·모델 표시와 뷰어 코드에 연결되는 설비 ID는 유지합니다. 한 설비씩 교체할 수 있습니다.

## 사양만 추가하기

아래는 세 설비를 대상으로 한 가상 예제입니다. `label`, `note`, `confidence`도 부품별로 바꿀 수 있습니다. `source`에는 사내 문서명·개정판·페이지·그림 번호를 적습니다. `confidence`는 `Observed`, `Mixed`, `Concept / Inferred` 중 하나입니다. 확인할 수 없는 값은 비워 두거나 상태를 설명합니다.

```json
{
  "schemaVersion": 1,
  "equipment": {
    "cg6300": { "parts": { "etu": { "specs": [
      { "label": "Stroke", "value": "미확인", "source": "가상 매뉴얼 Rev A, p.1" }
    ] } } },
    "semvision": { "parts": { "sv-etu": { "note": "모델과 구성별 적용 범위를 적습니다." } } },
    "verity": { "parts": { "v-etu": { "note": "6i 구성표의 적용 범위를 적습니다." } } }
  }
}
```

## GLB 교체하기

- 설비 항목에 `"glb": "models/cg6300.glb"`처럼 팩 내부 상대 경로를 지정합니다. GLB 2.0, 좌표 단위 m, Y 위, +Z 전면을 사용합니다. 이미지와 버퍼는 GLB에 포함합니다. Draco·Meshopt·Basis 압축은 해제합니다.
- GLB 장면의 최상위 또는 한 겹 아래에 `Exterior Shell`, `Exterior Details`, `Interior Assemblies`, `Concept Motion` 네 그룹을 만듭니다. 애니메이션이 없으면 `Concept Motion`은 빈 그룹으로 둡니다.
- 선택할 조립체에는 GLB 노드의 `extras.componentId`에 위 표의 부품 ID를 기록합니다. 예를 들어 Blender에서 Object Custom Property `componentId`를 만들고 glTF 내보내기에서 Custom Properties를 켭니다. 표준 PBR 재질과 Mesh를 사용합니다.
- GLB에 없는 부품은 선택 목록에서 제외됩니다. 표시할 조립체의 상위 계층은 유지됩니다. 새 ID는 매니페스트 `parts`에 `parent`, `label`, `confidence`, `note`를 모두 작성합니다. 기존 부품을 재배치할 때는 GLB 노드와 `parent` 계층을 함께 맞춥니다.
- 외관 표시점은 `"hotspots": [{"id":"etu","anchor":[0,1,0]}]`처럼 월드 좌표로 지정합니다. 분해는 `"explosion": [{"ids":["etu"],"offset":[0.5,0,0],"holdDuringTransfer":true}]`처럼 노드의 부모 좌표 기준 이동량을 지정합니다.
- 교체 GLB는 해당 장비의 한 구성을 표시합니다. CG6300의 두 공개 외관 전환은 기본 공개 모델에서 제공됩니다.

## 웨이퍼 이송 교체하기

교체 GLB에 웨이퍼·암·게이트 움직임을 하나의 이름 있는 애니메이션 클립으로 넣습니다. 웨이퍼에도 위 표의 `componentId`를 붙입니다. JSON `transfer`는 클립 이름, 재생 시간, 단계와 표시 상태를 연결합니다. `at`은 진행률 0–1이며 시간 순으로 적습니다. `frames`의 처음은 0, 끝은 1입니다. `position`과 게이트 개방량은 프레임 사이에서 보간됩니다. 웨이퍼 지지 상태는 해당 프레임에서 변경됩니다. 단계의 끝에서 두 번째 항목을 측정 위치로 두면 분해 보기의 이송 경로가 거기까지 표시됩니다.

```json
{
  "clip": "Wafer Transfer",
  "durationSeconds": 10,
  "stages": [{"label":"도킹 위치","at":0},{"label":"측정 위치","at":0.54},{"label":"복귀","at":0.69}],
  "frames": [
    {"at":0,"position":[0,1,1],"support":"FOUP","atmosphere":0,"vacuum":0},
    {"at":0.54,"position":[0,1,-0.5],"support":"Chamber Stage","atmosphere":0,"vacuum":0},
    {"at":1,"position":[0,1,1],"support":"FOUP","atmosphere":0,"vacuum":0}
  ]
}
```

`support` 값은 `FOUP`, `ETU Arm`, `Load Lock Wafer Support`, `ITU Arm`, `Chamber Stage`입니다. 정적 GLB만 넣으면 뷰어는 해당 설비에서 이송 조작을 숨깁니다. 단계별 실제 인계가 필요하면 애니메이션 클립과 진행률·지지부·게이트 데이터를 같이 확인합니다.

## 사내 OpenCode 요청 예시

> 세 설비의 사내 매뉴얼에서 EFEM, ETU, Load Lock, ITU, Chamber를 조사해 주세요. 설비별 형상, 치수, 장착 위치와 인계 순서에 문서 개정판·페이지·그림 번호를 기록해 주세요. 기존 부품 ID를 유지하고 사내 모델 폴더의 `manifest.json`과 GLB에 반영해 주세요. 실제 근거가 있는 부분부터 적용하고, 불확실한 값은 추정 또는 미확인으로 남겨 주세요. 사내 HTML에서 부품 선택·격리·분해·이송 재생을 확인해 주세요. 공개 뷰어 코드는 사내 Git에서 업데이트하고, 모델 팩과 배포본은 사내 경로에서 관리해 주세요.
