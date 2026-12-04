export type EvidenceState = 'Observed' | 'Concept / Inferred' | 'Mixed';
export type Part = { id: string; parent: string | null; label: string; confidence: EvidenceState; note: string; evidence: string[] };
const root = 'cg6300';
const entry = (id: string, parent: string | null, label: string, confidence: EvidenceState, note: string, ...evidence: string[]): Part =>
  ({ id, parent, label, confidence, note, evidence });

export const parts: Part[] = [
  entry(root, null, 'Hitachi CG6300', 'Mixed', '공개 CG6300 i 판매 구성의 외관과 동계열 내부 사진을 기준으로 만든 시각화입니다. 웨이퍼 지름을 제외한 외형 치수는 시각 추정입니다.', 'S-F', 'L-ID'),
  entry('enclosure', root, 'Main Enclosure', 'Observed', '회색 외피, 베이스 프레임과 파란색 계열 하단 프레임의 관찰된 비율을 반영했습니다.', 'S-Q', 'S-S'),
  entry('side-panels', 'enclosure', 'Side Access Panels', 'Observed', '측면 3열 도어와 매입 손잡이를 관찰했습니다. 반대편의 일부 세부는 대칭 근사입니다.', 'S-S'),
  entry('front-mesh', 'enclosure', 'Upper Mesh Panels', 'Observed', '판매 사진에서 확인한 두 개의 상단 망 영역입니다. 제조사 사진의 매끈한 외피와 다릅니다.', 'S-F', 'L-F'),
  entry('service-panel', 'enclosure', 'End Service Panels', 'Mixed', '큰 도어 이중 손잡이와 돌출 커버의 외관을 반영했습니다. 장비 좌표에 대한 배치는 추정입니다.', 'S-R'),
  entry('load-port-assembly', root, 'Load Port Assembly', 'Observed', '전면 Port 3열. 각 열의 Door Plate, Status Strip, Docking Tray, Lower Pedestal을 개별 선택할 수 있습니다.', 'H-F', 'S-F', 'L-F'),
  ...['A', 'B', 'C'].flatMap((letter) => {
    const id = `load-port-${letter.toLowerCase()}`;
    return [
      entry(id, 'load-port-assembly', `Load Port ${letter}`, 'Observed', '위치와 기본 외관을 사진에서 확인했습니다. 개별 축과 동작 순서는 미확인입니다.', 'S-F', 'L-F'),
      entry(id+'-door', id, 'Docking Door Plate', 'Observed', '회색 평판, 테두리, 두 개의 원형 형상. 내부 개폐축과 정확한 치수는 미확인입니다.', 'S-F', 'L-F'),
      entry(id+'-tray', id, 'Docking Tray', 'Observed', '전방으로 돌출된 흰색 받침과 상면 도킹 형상입니다.', 'S-F', 'S-Q', 'L-F'),
      entry(id+'-status', id, 'Status Strip', 'Observed', '가로로 배치된 표시부입니다. 표시 색과 동작 규칙은 재현하지 않습니다.', 'S-F', 'L-F'),
      entry(id+'-pedestal', id, 'Lower Pedestal', 'Observed', '흰색 하단 하우징과 하부 슬롯입니다.', 'S-F', 'L-F'),
    ];
  }),
  entry('signal-tower', root, 'Signal Tower', 'Observed', '전면 측면에 보이는 설치 상태의 표시등과 버튼 외형입니다.', 'S-F', 'L-F'),
  entry('operator-console', root, 'Operator Console', 'Observed', 'Hitachi 사진에 보이는 이동식 Console입니다. 판매 개별 구성의 기본 포함 여부는 미확인입니다.', 'H-F'),
  entry('process-bay', root, 'Process Bay', 'Mixed', '열린 HT044의 프레임, 원통, 플랜지, 케이블의 관찰된 관계를 모델링했습니다. 설치 좌표는 근사입니다.', 'L-S', 'L-P'),
  entry('sem-column', 'process-bay', 'SEM Column', 'Mixed', '제조사가 컬럼 기능을 공개했습니다. 수직 금속 본체를 외형 후보로 사용했습니다.', 'HHT-01', 'L-P'),
  entry('vacuum-chamber', 'process-bay', 'Vacuum Chamber', 'Mixed', '사진에서 원통형 하우징과 플랜지를 관찰했습니다. 기능별 구획과 접속부는 시각 추정입니다.', 'L-P'),
  entry('wafer-stage', 'process-bay', 'Wafer Stage', 'Concept / Inferred', 'Stage 기능을 공개 자료에서 확인했습니다. 재현한 지지면과 위치는 개념입니다.', 'HHT-01', 'L-P'),
  entry('service-lines', 'process-bay', 'Hoses and Harnesses', 'Mixed', '사진에서 관찰한 색과 묶음의 인상을 반영했습니다. 종단과 경로는 추정입니다.', 'L-P'),
  entry('rear-cabinet', root, 'Electrical Cabinet', 'Mixed', '판매 자료에서 전장 모듈과 프레임이 보이며, 모델에서의 구획과 모듈 대응 관계는 근사입니다.', 'S-R', 'L-E'),
  entry('wafer-transfer-robot', root, 'Wafer Transfer Robot', 'Concept / Inferred', '수직 베이스와 겹친 링크의 후보 사진을 바탕으로 구성한 설명용 구동부입니다.', 'L-A'),
  entry('wafer', 'wafer-transfer-robot', '300 mm Wafer', 'Mixed', '공개 사양의 지름과 V-Notch를 반영했습니다. 초기 위치와 이동 경로는 개념입니다.', 'HHT-01'),
];

export const partById = new Map(parts.map((part) => [part.id, part]));
export const sourceLinks: Record<string, {label: string; url: string}> = {
  'HHT-01': {label:'Hitachi 공식 사양 · p.1–2',url:'https://www.hitachi-hightech.com/file/global/pdf/about/news/2015/nr20150714.pdf#page=2'},
  'H-F': {label:'Hitachi · FOUP 탑재 전면 사시',url:'https://www.hitachi.co.jp/recruit/newgraduate/jm-navi/hightech/index.html?id=tab1'},
  'S-F': {label:'SL Semi · p.3 우상 정면',url:'https://static1.squarespace.com/static/578aa7a9d482e9c5cd54ab23/t/68f15c38c255f66f01de509e/1760648248445/14075%2BHitachi%2BCG6300.pdf#page=3'},
  'S-Q': {label:'SL Semi · p.3 좌상 사시',url:'https://static1.squarespace.com/static/578aa7a9d482e9c5cd54ab23/t/68f15c38c255f66f01de509e/1760648248445/14075%2BHitachi%2BCG6300.pdf#page=3'},
  'S-S': {label:'SL Semi · p.3 하단 측면',url:'https://static1.squarespace.com/static/578aa7a9d482e9c5cd54ab23/t/68f15c38c255f66f01de509e/1760648248445/14075%2BHitachi%2BCG6300.pdf#page=3'},
  'S-R': {label:'SL Semi · p.4 개방 하부와 서비스 도어',url:'https://static1.squarespace.com/static/578aa7a9d482e9c5cd54ab23/t/68f15c38c255f66f01de509e/1760648248445/14075%2BHitachi%2BCG6300.pdf#page=4'},
  'L-ID': {label:'LIMITEK HT044 · IMG_8899',url:'https://tw.limitekltd.com/product/view?product_category_id=%2A&product_id=70'},
  'L-F': {label:'LIMITEK HT044 · IMG_9778 정면',url:'https://tw.limitekltd.com/product/view?product_category_id=%2A&product_id=70'},
  'L-S': {label:'LIMITEK HT044 · IMG_8535 / 8462 개방 외피',url:'https://tw.limitekltd.com/product/view?product_category_id=%2A&product_id=70'},
  'L-P': {label:'LIMITEK HT044 · IMG_8587 / 8830 내부',url:'https://tw.limitekltd.com/product/view?product_category_id=%2A&product_id=70'},
  'L-E': {label:'LIMITEK HT044 · IMG_8440 / 0106 전장',url:'https://tw.limitekltd.com/product/view?product_category_id=%2A&product_id=70'},
  'L-A': {label:'LIMITEK HT044 · IMG_9774 링크 형상',url:'https://tw.limitekltd.com/product/view?product_category_id=%2A&product_id=70'},
};
