# Equipment 3D OneView

Hitachi CG6300의 공개 실물 사진을 바탕으로 외관과 주요 Assembly를 둘러보는 오프라인 뷰어입니다. CG6300 i 판매 구성의 외관을 주 기준으로 삼고, 동계열의 개방 사진으로 내부를 보완했습니다. 관찰된 형상과 추정 구동부를 구분합니다.

## 현재 구현

- 전면 Load Port 3열, Enclosure, Service Panel, Operator Console, 내부 Process Bay와 SEM Column
- 원톤 데스크톱 뷰어와 4개 모듈 표시점. 선택 후 확대·격리·단면과 공개 근거를 표시합니다.
- 영어 부품명, 3D 선택과 계층 검색, 외관·내부·와이어프레임, 원문 링크
- 본체 외부에 분리한 Electrical Cabinet과 독립 Load Lock Assembly. Load Lock과 이송 경로는 개념 구성입니다.
- 300 mm 웨이퍼 개념 애니메이션의 재생, 일시정지, 단계 이동과 복귀
- 단일 HTML 오프라인 뷰어와 정적 GLB 내보내기
- 사진별 적용 범위, 라이선스와 한계를 기록한 [P1 조사 문서](docs/CG6300-P1.md)

## 실행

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

`release/`에 HTML, GLB, 공개 근거, 라이선스, 해시가 생성됩니다. `CG6300-OneView.html`은 코드와 스타일이 포함된 단일 파일입니다. 실행 안내와 검증 범위는 [오프라인 안내](docs/OFFLINE-README.md)와 [검증 기록](docs/CG6300-VALIDATION.md)을 참고하세요. `dist/`는 로컬 정적 HTTP로 제공할 수 있습니다.

## 보안·라이선스 경계

- 사내 사진, 도면, 치수, 매뉴얼, 실제 구성 데이터는 이 공개 저장소에 넣지 않습니다.
- Hitachi High-Tech 공식 사진과 PDF는 저작권상 저장소에 복제하지 않고 링크와 사실 요약만 제공합니다.
- 실제 회사 반입과 사용은 사내 승인 및 보안 검토가 필요합니다.
- `Equipment_3D_OneView_V6.md`, `Equipment_3D_OneView_V7.md`는 기존 작업 기록으로 보존합니다.
