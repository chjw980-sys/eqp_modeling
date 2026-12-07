export type EvidenceState = 'Observed' | 'Concept / Inferred' | 'Mixed';
import type { Spec } from './model-pack.ts';

export type Part = { id: string; parent: string | null; label: string; confidence: EvidenceState; note: string; specs?: Spec[] };
const root = 'cg6300';
const entry = (id: string, parent: string | null, label: string, confidence: EvidenceState, note: string): Part =>
  ({ id, parent, label, confidence, note });

export const parts: Part[] = [
  entry(root, null, 'Hitachi CG6300', 'Mixed', '공개 CG6300 i 판매 구성의 외관과 동계열 내부 사진을 기준으로 만든 시각화입니다. 웨이퍼 지름을 제외한 외형 치수는 시각 추정입니다.'),
  entry('enclosure', root, 'Main Enclosure', 'Observed', '회색 외피, 베이스 프레임과 파란색 계열 하단 프레임의 관찰된 비율을 반영했습니다.'),
  entry('side-panels', 'enclosure', 'Side Access Panels', 'Observed', '측면의 도어 세 개와 매입 손잡이 배열을 관찰했습니다. 반대편의 일부 세부는 대칭 근사입니다.'),
  entry('transfer-side-cover', 'enclosure', 'Transfer Side Cover and Window', 'Mixed', '판매 측면 사진의 반사 외장, 작은 창과 하부 개구부를 분리해 그렸습니다. 안쪽 기능과 반대편의 동일 구성은 미확인입니다.'),
  entry('front-mesh', 'enclosure', 'Upper Mesh Panels', 'Observed', '판매 사진에서 확인한 두 개의 상단 망 영역입니다. 제조사 사진의 매끈한 외피와 다릅니다.'),
  entry('upper-fascia', 'enclosure', 'Smooth Upper Fascia', 'Observed', '제조사 탑재 구성에 보이는 매끈한 전면 상부 패널입니다. 내부 형상, 옵션명과 교환 가능성은 미확인입니다.'),
  entry('roof-beacon', 'enclosure', 'Roof Warning Beacon', 'Mixed', 'SL Semi 설치 사진의 지붕 가장자리에 보이는 돔형 표시등입니다. 렌즈의 세부 형상과 동작은 추정입니다.'),
  entry('load-port-base','enclosure','Front Base Sill','Observed','SL Semi 설치 정면에서 Port 전방을 가로지르는 기초 레일과 양 끝의 회귀 단면을 확인했습니다.'),
  entry('service-panel', 'enclosure', 'End Service Panels', 'Mixed', '큰 도어 이중 손잡이와 돌출 커버의 외관을 반영했습니다. 장비 좌표에 대한 배치는 추정입니다.'),
  entry('load-port-assembly', root, 'Load Port Assembly', 'Observed', '전면 Port 3열. 각 열의 Door Plate, Status Strip, Docking Tray, Lower Pedestal을 개별 선택할 수 있습니다.'),
  ...['A', 'B', 'C'].flatMap((letter) => {
    const id = `load-port-${letter.toLowerCase()}`;
    return [
      entry(id, 'load-port-assembly', `Load Port ${letter}`, 'Observed', '위치와 기본 외관을 사진에서 확인했습니다. 개별 축과 동작 순서는 미확인입니다.'),
      entry(id+'-door', id, 'Docking Door Plate', 'Observed', '회색 평판, 테두리, 두 개의 원형 형상. 내부 개폐축과 정확한 치수는 미확인입니다.'),
      entry(id+'-tray', id, 'Docking Tray', 'Observed', '전방으로 돌출된 흰색 받침과 상면 도킹 형상입니다.'),
      entry(id+'-status', id, 'Status Strip', 'Observed', '가로로 배치된 표시부입니다. 표시 색과 동작 규칙은 재현하지 않습니다.'),
      entry(id+'-pedestal', id, 'Lower Pedestal', 'Observed', '흰색 하단 하우징과 하부 슬롯입니다.'),
      entry('foup-'+letter.toLowerCase(),id,'FOUP '+letter,'Mixed','제조사 사진 속 짙은 색 운반 용기를 탑재 상태로 표현했습니다. 하부 받침, 외형과 위치는 관찰값이며 측면 리브·상부 파지부 상세와 치수는 근사입니다.'),
    ];
  }),
  entry('signal-tower', root, 'Signal Tower', 'Observed', '전면 측면에 보이는 설치 상태의 표시등과 버튼 외형입니다.'),
  entry('operator-console', root, 'Operator Console', 'Observed', 'Hitachi 사진에 보이는 이동식 Console입니다. 판매 개별 구성의 기본 포함 여부는 미확인입니다.'),
  entry('wafer-handling', root, 'Wafer Transfer System', 'Mixed', '대기측 EFEM, Load Lock, 진공측 이송 암을 연결하는 구조입니다. 세부 배치와 치수는 추정입니다.'),
  entry('efem', 'wafer-handling', 'Equipment Front End Module (EFEM)', 'Concept / Inferred', 'FOUP와 Load Lock 사이 대기측 로봇을 담는 모듈입니다. 프레임, 측면 커버와 Fan Filter Unit을 개념으로 표현했습니다.'),
  entry('handling-deck', 'efem', 'Transfer Deck', 'Concept / Inferred', '로봇 장착 플랜지가 체결되는 데크와 베이스까지 이어진 기둥·가로 보입니다. 치수와 체결점은 추정입니다.'),
  entry('load-lock', 'wafer-handling', 'Load Lock Assembly', 'Concept / Inferred', '대기측 Robot과 진공측 이송부가 웨이퍼를 인계하는 개념 모델입니다. CG6300 실물의 개수·배치·규격은 미확인입니다.'),
  entry('load-lock-body', 'load-lock', 'Load Lock Chamber', 'Concept / Inferred', '볼트와 씰이 있는 하우징, 점검창, Vacuum Port를 개념 단면으로 표현했습니다.'),
  entry('load-lock-inlet', 'load-lock', 'Atmosphere-side Gate', 'Concept / Inferred', '300 mm 웨이퍼용 Slit Valve를 참고한 플랜지, 씰과 하강식 게이트입니다. 대기측 인계 시에 열립니다.'),
  entry('load-lock-outlet', 'load-lock', 'Vacuum-side Gate', 'Concept / Inferred', '계측부 방향 슬롯을 개념 구동합니다. 대기측 게이트가 닫힌 뒤 열립니다.'),
  entry('load-lock-lift', 'load-lock', 'Load Lock Wafer Support', 'Concept / Inferred', '두 이송 암 사이에서 웨이퍼를 받치는 세 지지점입니다.'),
  entry('process-bay', root, 'Process Bay', 'Mixed', '프레임에 원통형 하우징과 플랜지, 케이블을 배치했습니다. 설치 좌표는 근사입니다.'),
  entry('metrology-frame', 'process-bay', 'Metrology Frame and Baseplate', 'Mixed', '개방 사진에서 보이는 지지 프레임과 평판 외형을 반영했습니다.'),
  entry('instrument-bridge','process-bay','Instrument Support Bridge','Mixed','개방 계측 구획의 수직 지주와 상부 브래킷을 단순화했습니다. 장착물 기능과 좌표는 추정입니다.'),
  entry('auxiliary-cylinder','process-bay','Flanged Cylindrical Housing','Mixed','판매 사진에서 보이는 금속 원통과 플랜지의 상대 크기를 근사했습니다. 기능명과 계측부 안의 장착 위치는 미확인입니다.'),
  entry('sem-column', 'process-bay', 'SEM Column', 'Mixed', '수직 컬럼을 챔버에 지지하는 안장과 중앙 개구 플랜지를 보강했습니다. 장착 형식은 추정입니다.'),
  entry('column-stack', 'sem-column', 'Column Barrel and Flanges', 'Mixed', '수직 원통과 겹친 플랜지의 시각 근사입니다. 광학 내부 상세는 미확인입니다.'),
  entry('column-feedthroughs', 'sem-column', 'Column Feedthroughs', 'Mixed', '수직 금속 본체 측면의 돌출 연결부 외형을 분리했습니다. 종단과 기능은 추정입니다.'),
  entry('vacuum-chamber', 'process-bay', 'Vacuum Chamber', 'Mixed', '사진에서 원통형 하우징과 플랜지를 관찰했습니다. 기능별 구획과 접속부는 시각 추정입니다.'),
  entry('chamber-flanges', 'vacuum-chamber', 'Chamber Flanges and Bolts', 'Mixed', '원형 플랜지와 체결 패턴의 외형을 표현했습니다.'),
  entry('chamber-port', 'vacuum-chamber', 'Side Vacuum Port', 'Mixed', '챔버 측면 돌출 형상의 시각 근사입니다.'),
  entry('wafer-stage', 'process-bay', 'Wafer Stage', 'Concept / Inferred', 'Stage 기능을 공개 자료에서 확인했습니다. 재현한 지지면과 위치는 개념입니다.'),
  entry('wafer-chuck', 'wafer-stage', 'Wafer Chuck', 'Concept / Inferred', 'Stage 위의 웨이퍼 지지 원판입니다. 실제 Chuck 형식은 확인되지 않았습니다.'),
  entry('stage-guides', 'wafer-stage', 'Linear Guides and Carriage', 'Concept / Inferred', 'Stage의 지지와 이동을 설명하기 위한 평행 가이드입니다.'),
  entry('vacuum-services', 'process-bay', 'Vacuum and Pneumatic Services', 'Mixed', '공개 사진의 배관·밸브·계기 외형을 기반으로 묶었습니다. 실제 공압·진공 회로는 미확인입니다.'),
  entry('vacuum-pump', 'vacuum-services', 'Pump Body and Bellows', 'Concept / Inferred', '하부 원통과 주름 연결관으로 진공 서비스 경로를 개념 표현했습니다.'),
  entry('valve-manifold', 'vacuum-services', 'Valve Manifold', 'Mixed', '금속 블록과 반복 피팅을 관찰한 형태로 재현했습니다. 각 피팅의 역할은 추정입니다.'),
  entry('vacuum-gauge', 'vacuum-services', 'Vacuum Gauge Assembly', 'Concept / Inferred', '사진에서 원형 계기형 부품이 보이며 기능과 위치는 추정입니다.'),
  entry('service-lines', 'process-bay', 'Hoses and Harnesses', 'Mixed', '사진에서 관찰한 묶음, 굵기 차이, 굽은 형상을 반영했습니다. 종단과 경로는 추정입니다.'),
  entry('rear-cabinet', root, 'External Electrical Cabinet', 'Mixed', '본체 외부의 독립 캐비닛 구획으로 배치했습니다. 사진에서 가시적인 랙과 도어 디테일을 반영했고 설치 이격과 접속 방향은 추정입니다.'),
  entry('cabinet-enclosure', 'rear-cabinet', 'Cabinet Enclosure', 'Mixed', '외부 전장 프레임과 도어, 하부 베이스를 재현했습니다.'),
  entry('cabinet-rack', 'rear-cabinet', 'Power and Control Rack', 'Mixed', '개방 전장 사진의 멀티 셸프와 하우징을 분리했습니다. 개별 모듈의 전기 사양은 미확인입니다.'),
  entry('cabinet-connectors', 'rear-cabinet', 'Connector Panel', 'Observed', '커넥터 개구부가 배열된 금속 플레이트를 사진 기준으로 단순화했습니다.'),
  entry('cabinet-fans', 'rear-cabinet', 'Cabinet Fan Bank', 'Observed', '열린 도어에서 상단 한 쌍, 가운데 세 개, 하단 한 쌍과 사이의 사각 개구부가 보입니다. 외부 캐비닛 안의 장착 방향과 치수는 근사입니다.'),
  entry('cabinet-door-sockets','rear-cabinet','Door Connector Array','Mixed','판매 사진의 하부 팬 옆에 있는 3열 원형 접속부를 재현했습니다. 각 단자의 기능과 배선은 미확인입니다.'),
  entry('rack-card-cage','cabinet-rack','Card Cage and Cable Loom','Mixed','별도 랙 사진 하단의 세로 카드 전면과 반복 케이블 루프를 재현했습니다. 팬 도어와 동일 캐비닛 사양인지는 미확인입니다.'),
  entry('utility-umbilical', 'rear-cabinet', 'External Cable Bundle', 'Mixed', '본체와 캐비닛 사이의 외부 연결을 개념적으로 표시합니다. 포트 대응은 미확인입니다.'),
  entry('etu', 'efem', 'External Transfer Unit (ETU)', 'Concept / Inferred', 'EFEM 안에서 FOUP와 Load Lock 사이를 담당하는 이송 유닛입니다. 대기측 암과 데크 아래 구동 하우징을 묶었습니다. 명칭과 설치 상세는 모델의 기능 구분입니다.'),
  entry('wafer-transfer-robot', 'etu', 'EFEM Atmospheric Transfer Arm', 'Mixed', 'CG6300i 실물 사진에서 확인한 베이스와 금속 링크 외형을 반영했습니다. 치수, 장착 위치와 이송 동작은 추정입니다.'),
  entry('itu', 'wafer-handling', 'Internal Transfer Unit (ITU)', 'Concept / Inferred', 'Load Lock에서 측정 챔버까지 웨이퍼를 인계하는 유닛입니다. 진공측 암, 가이드와 구동부로 구성된 개념 모델입니다.'),
  entry('vacuum-transfer-arm', 'itu', 'Vacuum Transfer Arm', 'Concept / Inferred', 'ITU에서 웨이퍼를 받치는 낮은 Fork와 전진부입니다. 형상·좌표는 추정입니다.'),
  entry('robot-base', 'wafer-transfer-robot', 'Robot Base', 'Mixed', 'CG6300i 사진의 큰 원통형 하우징과 상단 플랜지를 반영했습니다. 데크 체결점과 치수는 추정입니다.'),
  entry('robot-links', 'wafer-transfer-robot', 'Articulated Links', 'Mixed', 'CG6300i 사진에서 겹쳐 보이는 넓은 금속 링크와 둥근 관절부를 반영했습니다. 링크 길이, 축 수와 동작 범위는 미확인입니다.'),
  entry('end-effector', 'wafer-transfer-robot', 'Wafer End Effector', 'Concept / Inferred', '회전 Wrist와 얇은 지지 Fork를 구현했습니다. Fork의 형식과 파지는 공급사 비교 자료를 참고한 추정입니다.'),
  entry('wafer', 'wafer-handling', '300 mm Wafer', 'Mixed', '공개 사양의 지름과 V-Notch를 반영했습니다. 초기 위치와 이동 경로는 개념입니다.'),
];

export const partById = new Map(parts.map((part) => [part.id, part]));
