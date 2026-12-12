# Equipment 3D OneView

Hitachi CG6300, Applied Materials SEMVision G6/G7 및 VeritySEM 6i의 외관, 내부 모듈, 개념 이송을 보는 데스크톱 오프라인 뷰어입니다. 공개 사진으로 확인한 형상과 추정 구동부의 근거를 각 부품에서 확인할 수 있습니다.

3D 모델링에 참여한 Codex 에이전트의 역할, 결과와 재사용용 정의는 [OneView 에이전트 사례](agents/README.md)에서 볼 수 있습니다.

## 현재 구현

- 전면 Load Port 3열, Enclosure, Service Panel, Operator Console, 내부 Process Bay와 SEM Column
- 원톤 데스크톱 뷰어와 4개 모듈 표시점. 선택 후 확대·격리·단면과 부품 정보를 표시합니다.
- 영어 부품명, 3D 선택과 계층 검색, 외관·내부·와이어프레임
- 본체 외부에 분리한 Electrical Cabinet과 독립 Load Lock Assembly. Load Lock과 이송 경로는 개념 구성입니다.
- 설비별 웨이퍼 이송의 재생, 일시정지, 단계 이동과 복귀
- CG6300의 ETU 베이스와 링크는 CG6300i 실물 사진을 참고했습니다. SEMVision과 VeritySEM 6i의 암 형상은 개념 모델입니다. 대기측 ETU와 챔버 쪽 ITU는 Load Lock에서 웨이퍼를 인계합니다.
- 이송 중에는 현재 웨이퍼 지지부와 양쪽 게이트 상태를 볼 수 있습니다. 격리 단계로 바로 이동하거나 0.5배속으로 살펴볼 수 있습니다.
- 세 설비의 조립·분해 슬라이더, 분해 위치를 따라가는 모듈 표시점과 개념 웨이퍼 이송 경로
- 단일 HTML 오프라인 뷰어와 정적 GLB 내보내기
- CG6300은 판매 설비 외관과 제조사 FOUP 탑재 외관을 제공합니다. SEMVision은 G6/G7을 하나의 설비 항목으로 제공하며 대표 외관의 근거와 구성 차이를 기록합니다.
- SEMVision의 Electronics Rack은 본체 외부에 독립 모듈로 표시합니다. VeritySEM 6i는 Intel Resale의 300 mm 3포트 이미지를 기준으로 하며 CAE의 세대 미표기 실물 사진으로 도킹부와 서비스 구획을 대조했습니다.
- 사진별 적용 범위와 재배포 조건을 확인할 수 있습니다. [CG6300 조사](docs/CG6300-P1.md) · [SEMVision 조사](docs/SEMVISION-P1.md) · [VeritySEM 6i 조사](docs/VERITY-P1.md)
- 데스크톱 조작, GLB 재로딩과 외부 연결 차단 상태의 실행 결과를 기록했습니다. [통합 검증 기록](docs/ONEVIEW-VALIDATION.md)
- 초기 구현 범위와 공개자료 조사 기준을 확인할 수 있습니다. [개발 계획](docs/01-plan/features/equipment-3d-oneview.plan.md) · [공개자료 조사 기준](docs/01-plan/features/equipment-3d-oneview.research.md)

## 실행

**바로 실행**하려면 [오프라인 ZIP](offline/Equipment-3D-OneView-Offline.zip)을 풀고 `Equipment-3D-OneView.html`을 데스크톱 Chrome 또는 Edge에서 여세요. 개발용으로 실행하려면 저장소 폴더에서 아래 명령을 실행합니다.

```bash
npm ci
npm run dev
```

오프라인 반입용 파일을 생성하려면 Node 24 환경에서 다음 명령을 실행합니다.

```bash
npm test
npm run build
npm run package:offline
```

`release/Equipment-3D-OneView.html`은 세 설비, 코드와 스타일이 포함된 단일 파일입니다. 같은 폴더에 구성별 정적 GLB, 실행 안내, 검증 기록, 라이선스, 무결성 해시가 생성됩니다. `dist/`는 로컬 정적 HTTP로 제공할 수 있습니다. [오프라인 실행 안내](docs/OFFLINE-README.md)

## 사내 사양과 모델 적용

CG6300, SEMVision G6/G7, VeritySEM 6i는 같은 뷰어를 사용합니다. 사내에서 각 설비의 사양을 JSON으로 추가하고, 필요하면 같은 부품 ID를 사용하는 GLB와 이송 애니메이션을 교체할 수 있습니다. 기본 빌드는 기존 공개 모델을 사용합니다. [사내 빌드와 OpenCode 작업 안내](docs/INTERNAL-MODEL-PACK.md)

## 보안·라이선스 경계

- 사내 사진, 도면, 치수, 매뉴얼, 실제 구성 데이터는 이 공개 저장소에 넣지 않습니다.
- Hitachi High-Tech 공식 사진과 PDF는 저작권상 저장소에 복제하지 않고 링크와 사실 요약만 제공합니다.
- 실제 회사 반입과 사용은 사내 승인 및 보안 검토가 필요합니다.
- `Equipment_3D_OneView_V6.md`, `Equipment_3D_OneView_V7.md`는 기존 작업 기록으로 보존합니다.
