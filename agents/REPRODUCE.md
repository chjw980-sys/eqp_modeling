# OneView 재현 가이드

## 1. 공개 결과물 다시 빌드하기

기준 소스는 커밋 `8d3452c13b0562095e5822b544336aa319bd30ee`입니다. Windows PowerShell과 Node.js `24.18.0`, npm `11.16.0`으로 확인했습니다. Git과 Chrome 또는 Edge를 준비합니다. 의존성 설치에는 npm 레지스트리나 사내 캐시가 필요하며, 빌드된 뷰어는 파일로 열 수 있습니다.

```powershell
git clone -c core.autocrlf=false --branch feature/cg6300-oneview-mvp https://github.com/chjw980-sys/eqp_modeling.git
Set-Location eqp_modeling
git switch --detach 8d3452c13b0562095e5822b544336aa319bd30ee
node --version
npm --version
npm ci
npm test
npm run build
npm run package:offline
```

`npm ci`는 저장소의 `package-lock.json`에 기록된 버전을 설치합니다. 줄바꿈을 보존하려면 위 `git clone` 명령을 사용합니다. `release/Equipment-3D-OneView.html`을 브라우저에서 직접 엽니다. 같은 폴더에는 GLB 4개, 안내 문서, 라이선스, `SHA256SUMS.txt`가 생성됩니다. 기존 배포 ZIP은 [기준 커밋의 오프라인 패키지](https://github.com/chjw980-sys/eqp_modeling/blob/8d3452c13b0562095e5822b544336aa319bd30ee/offline/Equipment-3D-OneView-Offline.zip)에서 받을 수 있습니다.

| 산출물 | 검증 기준 |
| --- | --- |
| 단위 테스트 | 35개 통과 |
| CG6300 판매 구성 | `CG6300-visualization.glb` · 973 nodes |
| CG6300 FOUP 구성 | `CG6300-FOUP.glb` · 992 nodes |
| SEMVision G6/G7 | `SEMVision-G6-G7.glb` · 906 nodes |
| VeritySEM 6i | `VeritySEM-6i.glb` · 591 nodes |

깨끗한 Windows 체크아웃에서 위 빌드 절차를 실행해 테스트 35개가 통과했고, 줄바꿈을 보존한 빌드의 파일 9개가 기존 ZIP의 SHA-256과 일치했습니다. Chrome 오프라인 검사에서 세 설비의 ETU·Load Lock·ITU 선택, 격리, 이송과 상태 표시를 확인했습니다. 외부 HTTP(S) 요청과 브라우저 오류는 각각 0건이었습니다.

### 배포본과 파일 비교

빌드가 끝나면 기준 커밋의 ZIP과 새로 빌드한 파일의 SHA-256을 비교할 수 있습니다. 프로젝트 루트에서 실행합니다.

```powershell
$reference = Join-Path ([System.IO.Path]::GetTempPath()) ('oneview-reference-' + [guid]::NewGuid())
Expand-Archive -LiteralPath ./offline/Equipment-3D-OneView-Offline.zip -DestinationPath $reference
$built = @(Get-ChildItem -LiteralPath ./release -File)
$expected = @(Get-ChildItem -LiteralPath $reference -File)
if ($built.Count -ne 9 -or $expected.Count -ne 9) { throw 'Expected 9 files in each package' }
foreach ($file in $built) {
    $original = Join-Path $reference $file.Name
    if (!(Test-Path -LiteralPath $original -PathType Leaf)) { throw "Missing $($file.Name)" }
    if ((Get-FileHash -LiteralPath $file.FullName).Hash -ne (Get-FileHash -LiteralPath $original).Hash) {
        throw "SHA-256 mismatch: $($file.Name)"
    }
    "OK $($file.Name)"
}
```

### 브라우저 확인

1. Windows에서 Chrome이나 Edge로 `release/Equipment-3D-OneView.html`을 직접 엽니다. 개발자 도구의 Network를 Offline으로 설정하고 새로고침합니다.
2. CG6300, SEMVision G6/G7, VeritySEM 6i를 차례로 선택합니다. 각 설비에서 `ETU`, `Load Lock Assembly`, `ITU`를 검색하고 상세 화면의 **격리**가 동작하는지 봅니다.
3. **전체 맞춤 → 웨이퍼 이송**을 열고 **격리** 단계에서 양쪽 게이트가 닫히고 지지부가 `Load Lock Wafer Support`인지 확인합니다. **ITU 이송**에서는 진공측 게이트가 열리고 `ITU Arm`이 표시됩니다. 재생, 일시정지, 초기화까지 확인합니다.
4. CG6300 외관 모드에서 **판매 구성 / FOUP 탑재**를 바꿉니다. SEMVision에서 `External Electronics Rack`을 찾아 **격리 → 캐비닛 내부 보기**로 확인합니다.
5. 개발자 도구에서 외부 HTTP(S) 요청과 Console 오류를 확인합니다. 당시 조작 범위는 [통합 검증 기록](../docs/ONEVIEW-VALIDATION.md)에 있습니다.

## 2. 에이전트 지침으로 구현 과정 따라 하기

| 작업 | 기준으로 삼을 공개 버전 | 역할 지침 |
| --- | --- | --- |
| CG6300i 사진을 읽고 Wafer Arm 외형 갱신 | [변경 전 `0c1f56e`](https://github.com/chjw980-sys/eqp_modeling/tree/0c1f56e3145e5e6ee5b67d1360b512e48da11126) → [완성 `e5c47eb`](https://github.com/chjw980-sys/eqp_modeling/commit/e5c47eb57761ad606ada402a1a9bc884b791a246) | [PDF 시각 분석](opencode/oneview-pdf-vision.md), [CG6300 모델링](opencode/cg6300-detail.md) |
| SEMVision의 랙을 본체 밖으로 분리 | [변경 전 `c556f69`](https://github.com/chjw980-sys/eqp_modeling/tree/c556f695b3aabb89095541f2b660f237ea01fc5e) → [통합 `3d09cc5`](https://github.com/chjw980-sys/eqp_modeling/commit/3d09cc59ad9e0cef6ef888ce92142d7ef69d85ec) | [SEMVision 모델링](opencode/semvision-modeling.md) |
| 설비 전환과 부품 탐색 뷰어 | [변경 전 `6990c5c`](https://github.com/chjw980-sys/eqp_modeling/tree/6990c5c9cf6469bb02ed627ea90e8438abfd1833) → [통합 `c556f69`](https://github.com/chjw980-sys/eqp_modeling/commit/c556f695b3aabb89095541f2b660f237ea01fc5e) | [뷰어 UI](opencode/oneview-workspace-ui.md) |

현재 코드에 작업을 맡기려면 최신 브랜치에서 각 역할의 **요청 예시**를 복사하고 **완료 기준**으로 검사합니다. 과거 구현을 연습할 때는 아래 예시처럼 별도 작업 트리를 만듭니다. 역할 파일은 최신 브랜치의 `agents/`에서 가져오고, 테스트 명령과 지원 기능은 실습 기준 커밋에서 제공하는 범위를 따릅니다. 통합 커밋과 비교할 때는 역할 문서에 적힌 파일 범위로 변경을 좁힙니다.

```powershell
git worktree add -b replay/cg6300 ../oneview-cg6300-replay 0c1f56e3145e5e6ee5b67d1360b512e48da11126
git diff 0c1f56e3145e5e6ee5b67d1360b512e48da11126 e5c47eb57761ad606ada402a1a9bc884b791a246 -- src/model/machine.ts src/model/parts.ts src/model/transfer-detail.ts src/model/transfer-detail.test.ts docs/CG6300-P1.md
```

다시 빌드한 기준 결과와 새로 위임한 작업의 결과는 각각 평가합니다. 커밋과 의존성을 고정하면 공개 결과물을 다시 빌드할 수 있습니다. 새 지시로 실행한 에이전트의 구현은 diff, 부품 ID, 테스트와 브라우저 완료 기준으로 대조합니다. 사내 Codemate의 등록·호출은 설치본에서 확인합니다.
