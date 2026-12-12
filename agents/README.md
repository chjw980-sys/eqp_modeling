# Equipment 3D OneView 에이전트

**에이전트는 목표와 작업 범위를 받아 자료를 읽고, 필요한 도구를 사용해 결과를 만들고, 확인한 내용을 보고하는 AI 작업 담당자입니다.** OneView 개발에서는 주 에이전트가 목표와 검증 기준을 정하고, 세 보조 에이전트에게 설비 모델과 뷰어 작업을 맡겼습니다.

**다운로드 후 시작하려면** [OneView 재현 가이드](REPRODUCE.md)를 먼저 엽니다. 기준 커밋의 뷰어와 GLB를 빌드·비교하거나, 역할별 요청 예시와 검증 기준을 이용해 개선 작업을 다시 수행할 수 있습니다.

발표에서는 **“SEMVision 모델에서 본체 안에 있던 전장 랙을 밖으로 옮겨줘”**라는 요청부터 보여 줄 수 있습니다. 모델링 에이전트가 공개 자료를 조사해 랙을 독립 부품으로 구현했고, 뷰어에서 그 부품을 선택하고 내부를 열 수 있게 연결했습니다. [요청부터 검증까지 실제 사례](WORKFLOW.md#실제-사례-전장-랙-분리)

**비전 역할**을 설명할 때는 CG6300i 사진집 PDF 109–110쪽을 보여 줄 수 있습니다. PDF 페이지를 이미지로 열어 두 촬영 각도를 대조하고, 어떤 모양을 3D에 반영할지 근거를 남긴 사례입니다. 이 시각 분석은 CG6300 조사·모델링 과정에서 수행됐으며, 별도 Vision 보조 에이전트의 실행 기록은 확인되지 않았습니다. [PDF 분석 발표 예시](WORKFLOW.md#실제-사례-pdf-사진으로-wafer-arm-읽기)

## 실제로 나눈 일

| 보조 에이전트 | 받은 일과 남긴 결과 | 다시 쓰기 |
| --- | --- | --- |
| **CG6300 상세 모델링** | 제조사·판매 사진을 비교해 FOUP 장착 외관과 판매 구성의 차이, 측면 도어와 전장 캐비닛 세부를 모델과 근거 문서에 반영했습니다. 캐비닛 방향, 실제 치수 등 사진으로 확정하기 어려운 항목도 기록했습니다. 초기 VeritySEM II 모델 작업에도 참여했습니다. | [cg6300-detail.md](opencode/cg6300-detail.md) · [CG6300 근거 문서](../docs/CG6300-P1.md) |
| **SEMVision 모델링** | SEMVision G6/G7 공통 뷰어 모델과 개념 웨이퍼 이송을 구현했습니다. 전장 랙을 본체 밖으로 분리하고 외부 케이블과 독립 조작대를 구성했습니다. G6/G7 실물에서 직접 확인하기 어려운 랙 내부는 G2/G3 자료를 참고한 추정으로 기록했습니다. | [semvision-modeling.md](opencode/semvision-modeling.md) · [SEMVision 근거 문서](../docs/SEMVISION-P1.md) |
| **3D 뷰어 UI** | 두 설비를 전환하는 데스크톱 화면, 부품 트리와 검색, 선택 부품 확대·격리·단면을 구현했습니다. 화면 크기별로 설비 전환과 이송, CG6300 외관 구성 선택을 확인했습니다. | [oneview-workspace-ui.md](opencode/oneview-workspace-ui.md) · [뷰어 코드](../src/OneView.tsx) |

주 에이전트는 역할별 작업을 기존 모델 및 뷰어와 통합하고, 테스트와 오프라인 패키징 결과를 확인했습니다. 커밋은 통합 결과를 보여 줍니다. 역할별 작업 범위는 당시 Codex 작업 기록을 요약했습니다. [SEMVision 추가와 뷰어 통합 커밋](https://github.com/chjw980-sys/eqp_modeling/commit/c556f695b3aabb89095541f2b660f237ea01fc5e) · [SEMVision 랙과 VeritySEM II 통합 커밋](https://github.com/chjw980-sys/eqp_modeling/commit/3d09cc59ad9e0cef6ef888ce92142d7ef69d85ec) · [통합 검증 기록](../docs/ONEVIEW-VALIDATION.md)

## 기존 공개 문서에서 보완한 내용

| 기존 자료 | 이 폴더에서 추가한 내용 |
| --- | --- |
| [OneView V7의 R9 Multi-Agent 설계](../Equipment_3D_OneView_V7.md#r9-multi-agent-시스템-첫-실제-모델-웹-탑재-이후-시험)에는 계획·사진 분석·형상 설계·모델링·검토의 다섯 역할이 있습니다. | 실제 Codex 작업 사례를 맡은 범위, 반환한 결과, 통합 근거로 설명합니다. 이 사례의 세 보조 에이전트는 여러 설계 역할을 작업별로 묶었습니다. |
| [OpenDot의 Skill Sharing 계획](https://github.com/chjw980-sys/opendot/blob/4cc7af97fd367abdc45ba76bd2569d8e3ee6637e/docs/v2/prompts/08-skills.md)은 공유 파일과 검토 요건을 다룹니다. | OneView에 사용한 역할을 별도 Markdown 정의로 제공합니다. 파일은 공개 소스와 검증 결과를 바탕으로 재작성한 OpenCode용 예제입니다. |

당시 실행은 Codex에서 확인했습니다. 이 폴더의 예제는 공개 OpenCode의 Markdown 형식에 맞췄으며, 사내 Codemate에서 등록·위임되는지는 해당 설치본에서 확인이 필요합니다. 작업 시간·토큰 절감은 비교 실측 자료가 없어 산정하지 않았습니다. [OpenCode 에이전트 정의](https://opencode.ai/docs/agents/)

## 가져다 쓰기

GitHub에서 소스 ZIP으로 받았다면 압축을 풀고 `package.json`이 있는 폴더에서 시작합니다. 문서를 포함한 이 버전을 그대로 빌드하려면 `npm ci`부터 실행합니다. 과거 버전과 작업 파일을 대조하려면 [재현 가이드의 Git 명령](REPRODUCE.md)을 사용합니다.

역할 네 개를 한 번에 등록하려면 최신 소스의 프로젝트 루트에서 PowerShell로 실행합니다.

```powershell
New-Item -ItemType Directory -Force -Path .opencode/agents | Out-Null
Copy-Item -Path ./agents/opencode/*.md -Destination ./.opencode/agents/
```

OpenCode에서 프로젝트를 열고 `@cg6300-detail`, `@semvision-modeling`, `@oneview-workspace-ui`, `@oneview-pdf-vision`을 입력해 목록에 보이는지 확인합니다. 마지막 파일은 [PDF 시각 분석 역할](opencode/oneview-pdf-vision.md)입니다. 다른 개발 도구에서는 Markdown 본문을 역할 지시로 붙여넣을 수 있습니다.

주 에이전트의 시작 프롬프트와 발표용 문장은 [운영과 발표 예시](WORKFLOW.md)에 있습니다.
