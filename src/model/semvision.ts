import * as T from 'three';
import { addColumnCollar, addLoadLockDetails, addTransferBridge, addWaferArm, createHandoffPath, gateDistance } from './transfer-detail.ts';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { EvidenceState, Part } from './parts';

const family = 'semvision';
type Point = [number, number, number];
const g7 = 'https://www.appliedmaterials.com/eu/en/product-library/g7-semvision-defect-analysis.html';
const g6 = 'https://ir.appliedmaterials.com/news-releases/news-release-details/applied-materials-next-generation-defect-review-and';
export const semvisionSources: Record<string, { label: string; url: string }> = {
  'SV-MOUNT-REF': {label:'SEM 공개 도면 · Stage Support 614 / Base Frame 601 · 비교',url:'https://patents.google.com/patent/WO2023094088A1/en'},
  'SV-CX-SHUTTLE': {label:'Semiconductor Spares · AA-3499 · cX 내부 이송 장치 · 사진 1–4',url:'https://semiconductorspares.com/products/amat-applied-materials-load-lock-internal-transfer-unit-semvision-cx-300mm-used'},
  'SV-CX-DRIVE': {label:'Semiconductor Spares · A-6517 · cX 구동부 · 사진 1–3',url:'https://semiconductorspares.com/products/amat-applied-materials-300mm-wafer-handling-arm-amat-semvision-cx-used-working'},
  'SV-SLIT-REF': {label:'SMC · 300 mm Slit Valve · 공급사 비교',url:'https://www.smcworld.com/webcatalog/en-sg/equipment-for-the-semiconductor-industries/slit-valve-transfer/'},
  'SV-ARM-REF': {label:'Milara · Equipe Gen2 300 mm 대기측 로봇 · 공급사 비교',url:'https://milarasmt.com/products/pr/equipe-single-arm-wafer-handling-robot/'},
  'SV-G6': {label:'Applied Materials · G6 발표 / 검출 기능',url:g6},
  'SV-G6-F': {label:'Applied Materials · 2013 Q4 발표 p.1 설치 사진',url:'https://ir.appliedmaterials.com/static-files/a1da60c2-ab21-4224-b3d3-ff5c084633a7#page=1'},
  'SV-2P': {label:'Applied Materials · 2018 G7 출시 자료 / 두 포트 전면 사시',url:'https://www.appliedmaterials.com/cn/zh_cn/news-and-media/press-releases/semvision-g7-cn.html'},
  'SV-G7': {label:'Applied Materials · G7 제품 갤러리와 리뷰 기능',url:g7},
  'SV-R': {label:'GTI · G6 항목, G4/G6 공용 제품 이미지',url:'https://gt3i.com/defect-review/'},
  'SV-W': {label:'US11541354B2 · Evaluation 1, G6 사용 사례',url:'https://patents.google.com/patent/US11541354B2/en'},
  'SV-G2-R': {label:'GlobalFoundries · SEMVision G2 매물 271382 / 보조 Electronic Rack 명시',url:'https://www.globalfoundriesusedequipment.com/items/271382/applied%2Bmaterials%2Bsouth%2Beast%2Basia%2Bpte.%2Bltd.w%2Bg2%2C%2B300%2Bmm%2C%2B2011'},
  'SV-G3-R': {label:'Bridge Tronic · SEMVision G3 매물 74346 / 사진 33–38 외부 랙 참고',url:'https://www.bridgetronic.com/products/74346'},
  'SV-G6-450': {label:'CAE · G6 450 매물 9200232 / 설치 정면 사진',url:'https://caeonline.com/buy/scanning-electron-microscopes/amat-applied-materials-g6-450/9200232'},
};
const observed: EvidenceState = 'Observed';
const mixed: EvidenceState = 'Mixed';
const concept: EvidenceState = 'Concept / Inferred';
function part(id:string, parent:string|null, label:string, confidence:EvidenceState, note:string, ...evidence:string[]): Part {
  return {id,parent,label,confidence,note,evidence};
}
const ports = ['A','B'] as const;
export const semvisionParts: Part[] = [
  part(family,null,'SEMVision G6/G7',mixed,'두 포트 외관을 기준으로 한 제품군 공통 모델입니다. G7에는 세 포트 구성도 있습니다. 외부 전장 랙은 별도 설치물로 표현했으며 정확한 위치와 내부 구동은 추정입니다.','SV-2P','SV-G7','SV-G6-F','SV-G3-R'),
  part('sv-enclosure',family,'System Enclosure',observed,'전면의 높은 타워와 낮은 후방 본체 외함이 이루는 단차를 반영했습니다. 전체 치수와 보이지 않는 면은 추정입니다.','SV-2P','SV-G6-F','SV-G7'),
  part('sv-fascia','sv-enclosure','Front Fascia',observed,'상부의 수평 밴드, 좌우 패널과 중앙의 세로 홈이 기준 사진에서 보입니다.','SV-2P'),
  part('sv-side','sv-enclosure','Side Access Doors',mixed,'측면의 큰 분할 도어, 매입 손잡이, 하단 베이스 스커트를 단순화했습니다. 건너편과 후면의 도어 분할은 추정했습니다.','SV-2P','SV-R','SV-G7'),
  part('sv-service-door','sv-enclosure','Service Access Panel',observed,'전면 타워 측면에 점검창과 힌지, 상부 통풍구가 보입니다.','SV-2P'),
  part('sv-window','sv-service-door','Inspection Window',observed,'서비스 도어 위쪽의 어두운 모서리 둥근 창입니다.','SV-2P'),
  part('sv-signal','sv-enclosure','Signal Tower and Stop Buttons',observed,'전면 중앙 홈에 장착된 적층 표시등, 정면 및 측면 정지 버튼을 반영했습니다.','SV-2P'),
  part('sv-base','sv-enclosure','Base and Leveling Feet',mixed,'후면 캐비닛 하부에 바닥 간격과 받침이 보입니다. 보이지 않는 받침 위치는 추정했습니다.','SV-2P'),
  part('sv-workstation',family,'Operator Workstation Cabinet',observed,'G6 공식 설치 사진에서 본체 앞쪽의 별도 콘솔 캐비닛, 측면의 두 통풍구와 전면 서랍을 확인했습니다. G7 공통 제공 여부 및 설치 거리는 미확인입니다.','SV-G6-F'),
  part('sv-displays','sv-workstation','Dual Operator Displays',observed,'G6 콘솔 상단에 나란히 놓인 두 모니터입니다. 화면 내용과 제품 표식은 생략했습니다.','SV-G6-F'),
  part('sv-keyboard','sv-workstation','Keyboard Tray',observed,'G6 사진에서 콘솔 전면으로 나온 키보드 선반입니다. 이동 거리와 레일 규격은 미확인입니다.','SV-G6-F'),
  part('sv-load-ports',family,'Load Port Assembly',observed,'선택한 두 포트 구성에는 독립된 받침과 두 캐리어가 있습니다. 3 FOUP 제품 사진은 별도 구성입니다.','SV-2P','SV-R','SV-G7','SV-G6-450'),
  ...ports.flatMap((letter)=>{
    const id='sv-port-'+letter.toLowerCase();
    return [
      part(id,'sv-load-ports','Load Port '+letter,observed,'독립 기둥과 도킹 면으로 구성된 전면 포트입니다.','SV-2P','SV-R'),
      part(id+'-tray',id,'Docking Platform',observed,'모서리를 둥글게 처리한 돌출 선반과 전면 삽입부를 반영했습니다.','SV-2P'),
      part(id+'-door',id,'Docking Door and Status Strip',mixed,'매물·리퍼비시 이미지에서 노출된 포트 면과 가로 표시부를 관찰했습니다. 도어의 구동축과 하강 거리는 추정했습니다.','SV-R','SV-2P'),
      part(id+'-carrier',id,'FOUP and Slot Guides',mixed,'사진의 투명 캐리어와 내부 슬롯 배열을 근사했습니다. 슬롯 수와 캐리어 공급사 규격은 확인되지 않았습니다.','SV-2P','SV-R'),
    ];
  }),
  part('sv-transfer',family,'Wafer Handling Module',concept,'베이스에 연결된 EFEM 데크와 Load Lock에서 리뷰 챔버로 이어지는 플랜지 통로입니다. 치수와 내부 경로는 추정입니다.','SV-G6','SV-CX-SHUTTLE','SV-MOUNT-REF'),
  part('sv-lock','sv-transfer','Load Lock Assembly',concept,'cX의 내부 이송 장치 사진을 참고해 잘라 연 챔버, 씰, Vacuum Port와 내부 구동부를 배치했습니다. G6/G7의 챔버와 방향은 미확인입니다.','SV-CX-SHUTTLE','SV-SLIT-REF'),
  part('sv-lock-gates','sv-lock','Slit Gates and Actuators',concept,'독립된 두 게이트의 개념 구조입니다. 제조사 제어 시퀀스는 미확인입니다.','SV-SLIT-REF'),
  part('sv-lock-inlet','sv-lock-gates','Atmosphere-side Gate',concept,'대기측 슬롯, 하강식 게이트와 구동부입니다.','SV-SLIT-REF'),
  part('sv-lock-outlet','sv-lock-gates','Vacuum-side Gate',concept,'리뷰 챔버 쪽 슬롯, 씰과 하강식 게이트입니다.','SV-SLIT-REF'),
  part('sv-lock-shuttle','sv-lock','Internal Transfer Shuttle',concept,'cX 사진의 원통형 구동부, 벨로즈, 가이드와 장착 플랜지를 참고했습니다. G6/G7의 채택 여부와 설치 방향은 미확인입니다.','SV-CX-SHUTTLE','SV-CX-DRIVE'),
  part('sv-robot','sv-transfer','Atmospheric Transfer Robot',concept,'300 mm 공급사 로봇을 참고한 원통형 베이스, 길이가 고정된 2절 링크와 Wrist입니다. G6/G7의 제조사, 축과 도달 범위는 미확인입니다.','SV-ARM-REF'),
  part('sv-blade','sv-robot','Fork End Effector',concept,'두 갈래 지지부와 웨이퍼 밑면 Support Pads입니다. 실제 파지 형식은 미확인입니다.','SV-ARM-REF'),
  part('sv-wafer','sv-transfer','300 mm Wafer',mixed,'G6로 약 300 mm 웨이퍼를 검사한 사용 사례가 있습니다. 현재 모델의 노치 방향, 두께와 이송 궤적은 추정입니다.','SV-W'),
  part('sv-review',family,'Defect Review Module',mixed,'제조사가 발표한 전자빔 결함 리뷰 기능을 나타냅니다. 내부 조립 형태와 좌표는 개념입니다.','SV-G6','SV-G7'),
  part('sv-column','sv-review','Electron Optical Column',mixed,'전자빔 리뷰 기능과 전자광학계의 개념적 관계를 표시했습니다. 전체 단면, 코일 수 및 하우징 치수는 미확인입니다.','SV-G6','SV-G7'),
  part('sv-detector','sv-review','Electron Detector Assembly',mixed,'공개된 후방산란 전자 검출 기능을 표현했습니다. 측면 분기와 배선의 수 및 배치는 개념입니다.','SV-G6','SV-G7'),
  part('sv-chamber','sv-review','Review Chamber',concept,'Stage를 감싸는 절개형 시각화입니다. 실제 챔버 덮개와 포트 위치는 미확인입니다.','SV-G6','SV-G7'),
  part('sv-stage','sv-review','Wafer Review Stage',concept,'웨이퍼 아래에 지지 디스크, 가이드 및 캐리지를 표현했습니다. 축 구조와 스트로크는 미확인입니다.','SV-W','SV-G7'),
  part('sv-services',family,'Service Module',concept,'본체 내부의 설명용 지지 프레임과 진공 계통입니다. 실제 형상과 연결은 미확인입니다.','SV-2P','SV-G7'),
  part('sv-frame','sv-services','Support Frame',concept,'하부 베이스에 연결된 기둥과 챔버 지지판, 방진 받침을 개념으로 배치했습니다. G6/G7 실제 지지점은 미확인입니다.','SV-2P','SV-MOUNT-REF'),
  part('sv-vacuum','sv-services','Vacuum Lines and Pump',concept,'주름 배관, 펌프와 플랜지의 개념입니다. 실제 계통도와 연결 규격은 미확인입니다.','SV-G7'),
  part('sv-rack',family,'External Electronics Rack',concept,'본체와 분리한 전장 랙입니다. G2 매물의 보조 랙 표기와 G3 랙 사진을 참고했습니다. G6/G7의 랙 방향, 이격 거리, 베이 수는 공개 근거로 특정할 수 없습니다.','SV-G2-R','SV-G3-R'),
  part('sv-rack-doors','sv-rack','Rack Doors and Side Panels',concept,'G3 랙 사진 33·34에 보이는 양쪽 문짝과 네 개의 매입 손잡이를 참고했습니다. G6/G7 도어의 상세 형상은 미확인입니다.','SV-G3-R'),
  part('sv-rack-frame','sv-rack','Rack Frame and Casters',concept,'본체 베이스와 분리된 수직 프레임, 하부 프레임, 바퀴를 표현했습니다. G3 사진 34·38은 형태 참고 자료입니다.','SV-G3-R'),
  part('sv-rack-bays','sv-rack','Control and Power Bays',concept,'G3 사진 34–38에서 보이는 두 베이, 높이가 다른 섀시, 카드 슬롯, 서랍과 빈 선반을 반영했습니다. G6/G7의 규격과 설치 순서는 미확인입니다.','SV-G3-R'),
  part('sv-rack-fans','sv-rack','Rack Cooling Fans',concept,'G3 사진 38의 후면 팬 두 개와 보호망 형태를 참고했습니다. G6/G7의 팬 수와 배치는 추정입니다.','SV-G3-R'),
  part('sv-rack-wiring','sv-rack','Rack Wiring Harness',concept,'G3 사진 35·38의 모듈 사이 배선을 참고했습니다. 종단, 커넥터 규격과 실제 전원 계통은 미확인입니다.','SV-G3-R'),
  part('sv-rack-umbilical','sv-rack','Cabinet Interconnect Bundle',concept,'두 구조물 사이의 연결을 설명하는 외부 케이블 묶음입니다. 경로와 양쪽 접속 위치는 추정입니다.','SV-G2-R','SV-G3-R'),
];

export const semvisionInteriorRoots=['sv-review','sv-transfer','sv-services','sv-rack-bays','sv-rack-fans','sv-rack-wiring'];
export const semvisionExteriorShellParts=['sv-enclosure','sv-fascia','sv-side','sv-service-door','sv-window','sv-signal','sv-base','sv-port-a-carrier','sv-port-b-carrier','sv-rack-doors'];
export const semvisionHotspots: {id:string;anchor:Point}[]=[
  {id:'sv-load-ports',anchor:[-.65,.89,1.41]},
  {id:'sv-transfer',anchor:[-.69,2.10,.89]},
  {id:'sv-review',anchor:[.49,2.14,-.61]},
  {id:'sv-rack',anchor:[2.54,1.21,-.28]},
];

const svHandoff=createHandoffPath([-.44,1.015,1.235],[-.23,1.015,.15],[.27,1.015,-.45]);
export const semvisionTransferPose=svHandoff.pose;

export function createSemvision() {
  const root=new T.Group();
  root.name='SEMVision G6-G7';
  const [shell,fixed,interior,concept]=['Exterior Shell','Exterior Details','Interior Assemblies','Concept Motion'].map((name)=>{
    const layer=new T.Group();layer.name=name;root.add(layer);return layer;
  });
  const material=(color:number,metalness=.08,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const cream=material(0xe4e4e1), pale=material(0xf2f2f0), graphite=material(0x323436),
    lining=material(0x151617), steel=material(0xa2a3a1,.67,.3), alloy=material(0xbdbfbe,.42,.36),
    matte=material(0x888987), waferFinish=material(0x9b9e9e,.73,.19);
  const transparent=material(0xb4b6b7,.16,.2);
  transparent.transparent=true;transparent.opacity=.25;transparent.depthWrite=false;
  const windowMaterial=material(0x222426,.40,.17);
  const unitBox=new T.BoxGeometry(1,1,1);
  function assembly(parent:T.Group,id:string,position:Point=[0,0,0]){
    const node=new T.Group();node.name=id;node.userData.componentId=id;
    node.position.set(...position);parent.add(node);return node;
  }
  function mesh(parent:T.Group,geometry:T.BufferGeometry,position:Point,finish:T.Material){
    const object=new T.Mesh(geometry,finish);
    object.position.set(...position);object.castShadow=finish!==transparent;object.receiveShadow=true;parent.add(object);return object;
  }
  function box(parent:T.Group,size:Point,position:Point,finish:T.Material,radius=0){
    const object=mesh(parent,radius?new RoundedBoxGeometry(...size,2,radius):unitBox,position,finish);
    if(!radius)object.scale.set(...size);
    return object;
  }
  function cylinder(parent:T.Group,radius:number,height:number,position:Point,finish:T.Material,rotation?:Point){
    const object=mesh(parent,new T.CylinderGeometry(radius,radius,height,32),position,finish);
    if(rotation)object.rotation.set(...rotation);return object;
  }
  function tube(parent:T.Group,path:Point[],radius:number,finish:T.Material){
    const curve=new T.CatmullRomCurve3(path.map((p)=>new T.Vector3(...p)));
    return mesh(parent,new T.TubeGeometry(curve,16,radius,8,false),[0,0,0],finish);
  }

  // The taller front tower and recessed rear enclosure follow the two-port promotional view.
  const exterior=assembly(shell,'sv-enclosure');
  const fascia=assembly(exterior,'sv-fascia');
  box(fascia,[1.79,.07,.65],[0,2.375,.675],cream,.014);
  box(fascia,[1.77,.165,.06],[0,2.285,.976],pale,.01);
  box(fascia,[1.42,.123,.014],[.10,2.294,1.012],graphite,.013);
  for(const x of [-.55,.55]){
    box(fascia,[.69,.75,.067],[x,1.84,.949],cream,.009);
    box(fascia,[.69,.021,.011],[x,1.46,.976],graphite);
  }
  box(fascia,[.40,1.98,.048],[0,1.213,.889],cream,.007);
  const doors=assembly(exterior,'sv-side');
  box(doors,[1.745,.053,1.53],[0,2.10,-.411],cream,.010);
  for(const side of [-1,1]){
    for(const z of [-.795,-.031]){
      box(doors,[.045,1.89,.75],[side*.862,1.12,z],cream,.007);
      box(doors,[.015,.088,.025],[side*.889,1.03,z+.31],lining,.003);
      box(doors,[.014,.058,.023],[side*.889,.27,z+.31],graphite,.003);
    }
  }
  for(const x of [-.438,.438]){
    box(doors,[.863,1.89,.046],[x,1.12,-1.166],cream,.007);
    box(doors,[.027,.098,.014],[x+(x<0?.354:-.354),1.10,-1.197],graphite,.003);
  }
  const serviceDoor=assembly(exterior,'sv-service-door');
  for(const side of [-1,1]){
    box(serviceDoor,[.047,2.19,.623],[side*.87,1.245,.672],pale,.007);
    box(serviceDoor,[.016,.68,.597],[side*.905,1.984,.672],cream,.004);
    box(serviceDoor,[.018,.107,.58],[side*.908,1.63,.672],graphite,.008);
    box(serviceDoor,[.018,1.18,.588],[side*.906,.875,.673],cream,.006);
    for(let j=0;j<6;j++)box(serviceDoor,[.009,.014,.31],[side*.92,2.107+j*.023,.670],graphite,.002);
    for(const y of [.35,.81,1.31,2.24])box(serviceDoor,[.025,.056,.019],[side*.919,y,.945],graphite,.002);
    box(serviceDoor,[.021,.082,.031],[side*.923,.97,.434],lining,.003);
  }
  const window=assembly(serviceDoor,'sv-window');
  box(window,[.017,.175,.30],[.925,1.25,.69],graphite,.018);
  box(window,[.018,.151,.275],[.938,1.25,.69],windowMaterial,.012);
  const signal=assembly(exterior,'sv-signal');
  box(signal,[.08,.09,.13],[0,1.88,.956],alloy,.01);
  cylinder(signal,.019,.20,[0,2.012,1.008],steel);
  for(const [i,finish] of [pale,matte,graphite].entries())cylinder(signal,.034,.043,[0,2.102+i*.045,1.008],finish);
  for(const [pos,rotation] of [[[.807,1.52,1.005],[Math.PI/2,0,0]],[[.936,1.5,.70],[0,0,Math.PI/2]]] as [Point,Point][]){
    cylinder(signal,.042,.024,pos,steel,rotation);
    const outer:Point=[...pos];if(pos[0]>.9)outer[0]+=.018;else outer[2]+=.018;
    cylinder(signal,.031,.025,outer,graphite,rotation);
  }
  const base=assembly(fixed,'sv-base');
  box(base,[1.74,.09,2.10],[0,.154,-.10],graphite,.015);
  for(const x of [-.735,.735])for(const z of [-.95,.73]){
    cylinder(base,.067,.039,[x,.04,z],lining);
    cylinder(base,.028,.104,[x,.098,z],steel);
  }
  const station=assembly(fixed,'sv-workstation',[-1.53,0,.94]);
  station.rotation.y=-.20;
  box(station,[.78,.705,.48],[0,.432,0],cream,.012);
  box(station,[.80,.046,.505],[0,.811,0],pale,.009);
  box(station,[.70,.067,.419],[0,.056,0],graphite,.008);
  for(const y of [.618,.717]){
    box(station,[.724,.08,.017],[0,y,.247],pale,.004);
    box(station,[.094,.019,.009],[.063,y+.004,.258],lining,.003);
  }
  for(const y of [.268,.48]){
    box(station,[.009,.181,.234],[.393,y,-.045],matte,.004);
    for(let j=0;j<10;j++)box(station,[.005,.007,.195],[.399,y-.072+j*.016,-.045],graphite);
  }
  const monitors=assembly(station,'sv-displays');
  for(const x of [-.19,.19]){
    box(monitors,[.126,.016,.084],[x,.843,-.042],alloy,.004);
    box(monitors,[.044,.084,.035],[x,.888,-.053],matte,.003);
    box(monitors,[.360,.251,.033],[x,1.034,-.053],matte,.007);
    box(monitors,[.333,.220,.009],[x,1.036,-.033],windowMaterial,.004);
  }
  const keyboard=assembly(station,'sv-keyboard');
  box(keyboard,[.665,.026,.224],[0,.531,.309],pale,.006);
  box(keyboard,[.463,.014,.128],[-.031,.555,.309],matte,.004);
  for(let j=0;j<4;j++)box(keyboard,[.395,.003,.010],[-.031,.564,.271+j*.022],graphite,.001);

  const portBank=assembly(fixed,'sv-load-ports');
  let movingDoor:T.Group|undefined;
  for(const [index,letter] of ports.entries()){
    const x=index===0?-.44:.44;
    const id='sv-port-'+letter.toLowerCase();
    const port=assembly(portBank,id,[x,0,0]);
    box(port,[.49,.097,.341],[0,.100,1.074],graphite,.011);
    box(port,[.584,.745,.37],[0,.515,1.08],pale,.035);
    box(port,[.058,.068,.013],[0,.267,1.269],graphite,.006);
    const tray=assembly(port,id+'-tray');
    box(tray,[.628,.083,.51],[0,.917,1.14],cream,.012);
    box(tray,[.488,.028,.416],[0,.970,1.163],alloy,.007);
    box(tray,[.142,.042,.014],[.178,.922,1.4],graphite,.006);
    const door=assembly(port,id+'-door');
    for(const side of [-1,1])box(door,[.064,.497,.066],[side*.258,1.164,.916],alloy,.006);
    box(door,[.578,.075,.062],[0,1.402,.918],cream,.007);
    box(door,[.366,.026,.006],[0,1.401,.952],matte,.002);
    for(let j=0;j<8;j++)cylinder(door,.007,.009,[-.143+j*.041,1.401,.962],j%3===0?pale:graphite,[Math.PI/2,0,0]);
    const plate=new T.Group();door.add(plate);if(index===0)movingDoor=plate;
    box(plate,[.445,.396,.023],[0,1.177,.909],matte,.012);
    for(const [dx,dy] of [[-.16,.12],[.16,-.12]])cylinder(plate,.023,.012,[dx,1.177+dy,.925],graphite,[Math.PI/2,0,0]);

    const pod=assembly(shell,id+'-carrier',[x,0,1.18]);
    box(pod,[.45,.032,.386],[0,.999,0],matte,.014);
    box(pod,[.454,.328,.355],[0,1.174,0],transparent,.044);
    box(pod,[.408,.023,.329],[0,1.349,0],alloy,.014);
    box(pod,[.119,.01,.095],[0,1.365,0],matte,.005);
    for(const side of [-1,1]){
      box(pod,[.024,.306,.039],[side*.198,1.170,.133],alloy,.003);
      box(pod,[.02,.298,.028],[side*.190,1.172,-.139],matte,.003);
      for(let j=0;j<17;j++)box(pod,[.047,.004,.252],[side*.174,1.041+j*.015,0],steel);
      box(pod,[.015,.113,.073],[side*.22,1.19,0],matte,.003);
    }
  }

  const service=assembly(interior,'sv-services');
  const frame=assembly(service,'sv-frame');
  for(const x of [-.77,.77])for(const z of [-1.02,.71])box(frame,[.047,1.68,.047],[x,.999,z],alloy,.004);
  for(const y of [.33,.71,1.84]){
    for(const x of [-.77,.77])box(frame,[.046,.046,1.77],[x,y,-.157],alloy);
    for(const z of [-1.02,.71])box(frame,[1.56,.046,.046],[0,y,z],alloy);
  }
  box(frame,[1.48,.052,1.75],[0,.691,-.16],alloy,.008);
  // The rack shares no frame or plinth with the main instrument. Its three
  // display layers use the same origin so hiding doors exposes the mounted equipment.
  const rackOrigin:Point=[2.08,0,-.66];
  const rack=assembly(fixed,'sv-rack',rackOrigin);
  const rackFrame=assembly(rack,'sv-rack-frame');
  box(rackFrame,[1.16,.092,.72],[0,.171,0],alloy,.012);
  box(rackFrame,[1.16,.04,.72],[0,1.99,0],cream,.009);
  for(const x of [-.55,0,.55])for(const z of [-.326,.326]){
    box(rackFrame,[.028,1.77,.036],[x,1.094,z],alloy,.003);
  }
  for(const x of [-.46,.46])for(const z of [-.256,.256]){
    cylinder(rackFrame,.041,.055,[x,.052,z],graphite,[0,0,Math.PI/2]);
    for(const dx of [-.032,.032])box(rackFrame,[.008,.063,.046],[x+dx,.081,z],steel);
    box(rackFrame,[.082,.033,.062],[x,.124,z],alloy);
  }
  const rackDoors=assembly(shell,'sv-rack-doors',rackOrigin);
  for(const x of [-.569,.569])box(rackDoors,[.024,1.755,.681],[x,1.087,0],cream,.006);
  box(rackDoors,[1.095,1.748,.023],[0,1.088,-.34],cream,.005);
  for(const side of [-1,1]){
    box(rackDoors,[.553,1.746,.032],[side*.282,1.087,.346],pale,.006);
    for(const y of [.71,1.42]){
      box(rackDoors,[.032,.079,.01],[side*.071,y,.364],lining,.004);
      box(rackDoors,[.014,.054,.011],[side*.071,y,.37],matte,.002);
    }
    for(const y of [.4,1.73])box(rackDoors,[.018,.062,.017],[side*.554,y,.359],steel,.003);
  }
  const bays=assembly(interior,'sv-rack-bays',rackOrigin);
  for(const x of [-.51,-.039,.039,.51]){
    box(bays,[.068,.056,.071],[x,.233,.276],alloy,.004);
    box(bays,[.068,.141,.040],[x,.291,-.298],alloy,.004);
  }
  for(const y of [.341,.751,1.093,1.464,1.801]){
    box(bays,[.52,.030,.061],[-.275,y,.271],steel,.004);
  }
  for(const [y,h] of [[.404,.19],[.654,.236],[.932,.158],[1.195,.26],[1.525,.295],[1.804,.159]]){
    box(bays,[.53,.025,.096],[.278,y-h/2,-.226],steel,.004);
    box(bays,[.53,.025,.066],[.278,y-h/2,.253],steel,.004);
  }
  for(const x of [-.51,-.039,.039,.51]){
    box(bays,[.029,1.69,.028],[x,1.082,.276],steel,.003);
    for(let j=0;j<15;j++)box(bays,[.011,.018,.003],[x,.314+j*.108,.292],graphite);
  }
  // The closed and open photographs of an earlier family member show a
  // double bay with different-height chassis and unused shelf space.
  for(const [y,height,finish] of [
    [.404,.19,alloy],[.654,.236,steel],[.932,.158,alloy],
    [1.195,.26,graphite],[1.525,.295,alloy],[1.804,.159,steel],
  ] as const){
    box(bays,[.415,height,.435],[.274,y,0],finish,.006);
    box(bays,[.454,height-.009,.014],[.274,y,.229],finish,.003);
    for(const x of [.079,.469]){
      cylinder(bays,.011,.014,[x,y,.242],matte,[Math.PI/2,0,0]);
    }
    for(let j=0;j<11;j++)box(bays,[.009,.037,.004],[.159+j*.023,y-height*.27,.238],lining);
  }
  for(const y of [.341,.751,1.093,1.464,1.801]){
    box(bays,[.427,.027,.51],[-.275,y,-.019],alloy,.004);
  }
  box(bays,[.443,.109,.035],[-.275,.79,.226],pale,.006);
  box(bays,[.107,.035,.012],[-.275,.793,.248],lining,.004);
  for(let j=0;j<4;j++){
    const x=-.448+j*.096;
    box(bays,[.073,.188,.222],[x,1.193,.081],j<2?alloy:graphite,.003);
    box(bays,[.012,.108,.025],[x+.02,1.192,.205],steel,.003);
  }
  const fans=assembly(interior,'sv-rack-fans',rackOrigin);
  box(fans,[.55,.042,.124],[-.279,.467,-.260],steel,.006);
  box(fans,[.387,.159,.043],[-.273,.467,-.207],matte,.006);
  for(const x of [-.367,-.183]){
    cylinder(fans,.057,.011,[x,.467,-.179],lining,[Math.PI/2,0,0]);
    for(const radius of [.026,.044,.057]){
      const guard=mesh(fans,new T.TorusGeometry(radius,.002,5,24),[x,.467,-.17],steel);
      guard.castShadow=false;
    }
    for(const angle of [.785,-.785]){
      const spoke=box(fans,[.004,.109,.004],[x,.467,-.166],steel);
      spoke.rotation.z=angle;
    }
  }
  const wiring=assembly(interior,'sv-rack-wiring',rackOrigin);
  for(const [i,y] of [.46,.89,1.275,1.67].entries()){
    const x=.122+i*.072;
    box(wiring,[.058,.036,.022],[x,y,-.23],graphite,.003);
    tube(wiring,[[x,y,-.243],[x,y-.017,-.28],[.462,y-.088,-.298],[.492,.36+i*.035,-.293],[.493,.217,-.254]],.008,graphite);
  }
  const interconnect=assembly(fixed,'sv-rack-umbilical');
  // Endpoint positions are illustrative. Both ends terminate at a visible lower bulkhead.
  box(interconnect,[.025,.094,.19],[.88,.245,-.92],matte,.006);
  box(interconnect,[.024,.095,.19],[1.495,.245,-.92],matte,.006);
  for(const z of [-.978,-.923,-.868]){
    for(const x of [.901,1.475])cylinder(interconnect,.023,.031,[x,.243,z],alloy,[0,0,Math.PI/2]);
    tube(interconnect,[[.903,.243,z],[.965,.19,z],[1.05,.072,z-.024],[1.30,.061,z-.035],[1.416,.142,z],[1.476,.243,z]],.012,graphite);
  }
  const vacuum=assembly(service,'sv-vacuum');
  box(vacuum,[.37,.14,.38],[.35,.293,-.70],matte,.016);
  cylinder(vacuum,.123,.26,[.35,.484,-.67],steel);
  for(let j=0;j<9;j++)cylinder(vacuum,.128,.01,[.35,.38+j*.024,-.67],matte);
  tube(vacuum,[[.35,.60,-.67],[.54,.61,-.67],[.61,.75,-.66],[.61,.88,-.56]],.030,steel);
  box(vacuum,[.428,.054,.412],[.35,.209,-.70],alloy,.010);
  cylinder(vacuum,.050,.12,[.58,.88,-.55],steel,[0,0,Math.PI/2]);
  const review=assembly(interior,'sv-review');
  const chamber=assembly(review,'sv-chamber',[.27,0,-.45]);
  const cradle=new T.Group();cradle.name='Chamber Cradle';chamber.add(cradle);
  for(const x of [-.251,.25])for(const z of [-.20,.20]){
    box(cradle,[.105,.49,.11],[x,.434,z],alloy,.007);
    box(cradle,[.148,.042,.145],[x,.202,z],steel,.005);
    cylinder(cradle,.064,.060,[x,.699,z],matte);
  }
  box(cradle,[.682,.040,.515],[0,.716,0],steel,.008);
  cylinder(chamber,.31,.17,[0,.813,0],matte);
  cylinder(chamber,.332,.033,[0,.899,0],alloy);
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    cylinder(chamber,.014,.017,[Math.cos(a)*.304,.923,Math.sin(a)*.304],steel);
  }
  for(const x of [-.268,.268]){
    box(chamber,[.043,.268,.29],[x,1.071,-.016],alloy,.009);
    box(chamber,[.053,.056,.34],[x,1.224,-.016],matte,.008);
  }
  box(chamber,[.55,.06,.17],[0,1.234,-.118],alloy,.01);
  const stage=assembly(review,'sv-stage',[.27,0,-.45]);
  for(const x of [-.177,.177]){
    box(stage,[.036,.03,.348],[x,.943,0],steel,.003);
    box(stage,[.073,.018,.258],[x,.917,0],alloy,.004);
  }
  box(stage,[.343,.025,.335],[0,.969,0],matte,.006);
  cylinder(stage,.16,.019,[0,.994,0],steel);
  cylinder(stage,.143,.008,[0,1.007,0],graphite);
  const column=assembly(review,'sv-column',[.27,0,-.45]);
  const saddle=new T.Group();saddle.name='Column Saddle';chamber.add(saddle);
  for(const x of [-.267,.267]){
    box(saddle,[.090,.036,.23],[x,1.221,-.012],steel,.006);
    box(saddle,[.055,.132,.125],[x,1.176,0],alloy,.005);
  }
  for(const z of [-.073,.073])box(saddle,[.56,.05,.044],[0,1.187,z],steel,.006);
  addColumnCollar(saddle,.108,.042,.039,1.17);
  for(const [radius,height,y,finish] of [
    [.063,.10,1.192,steel],[.145,.18,1.333,alloy],[.119,.24,1.54,steel],
    [.10,.161,1.733,alloy],[.058,.125,1.875,matte],
  ] as const)cylinder(column,radius,height,[0,y,0],finish);
  for(const y of [1.259,1.425,1.637,1.791])cylinder(column,.154,.025,[0,y,0],matte);
  const detector=assembly(review,'sv-detector',[.27,0,-.45]);
  for(const side of [-1,1]){
    cylinder(detector,.042,.168,[side*.182,1.39,0],alloy,[0,0,Math.PI/2]);
    box(detector,[.087,.095,.105],[side*.270,1.39,0],matte,.009);
    box(detector,[.103,.178,.066],[side*.244,1.311,-.056],alloy,.004);
    tube(detector,[[side*.289,1.39,-.034],[side*.314,1.412,-.132],[side*.30,1.25,-.267],[side*.208,.951,-.241]],.011,graphite);
  }
  const handling=assembly(interior,'sv-transfer');
  box(handling,[1.25,.045,.442],[-.04,.754,.508],alloy,.008);
  const pedestal=new T.Group();pedestal.name='EFEM Pedestal';handling.add(pedestal);
  for(const x of [-.61,.54])for(const z of [.32,.70]){
    box(pedestal,[.051,.561,.061],[x,.455,z],alloy,.005);
    box(pedestal,[.106,.041,.101],[x,.205,z],steel,.004);
  }
  box(pedestal,[1.265,.052,.102],[-.04,.718,.317],steel,.008);
  box(pedestal,[1.265,.052,.107],[-.04,.718,.692],steel,.008);
  const lock=assembly(handling,'sv-lock',[-.23,0,.15]);
  lock.rotation.y=svHandoff.yaw;
  const gates=assembly(lock,'sv-lock-gates');
  const inlet=assembly(gates,'sv-lock-inlet',[0,0,gateDistance]);
  const outlet=assembly(gates,'sv-lock-outlet',[0,0,-gateDistance]);
  const shuttle=assembly(lock,'sv-lock-shuttle');
  const setLoadLock=addLoadLockDetails(lock,inlet,outlet,shuttle,1.015,'semvision');
  box(lock,[.489,.132,.333],[0,.819,.057],alloy,.012);
  addTransferBridge(lock,1.015,-.243,-.487);
  const robot=assembly(concept,'sv-robot');
  const blade=assembly(robot,'sv-blade');
  const setArm=addWaferArm(robot,robot,blade,[.06,.942,.48],.776,'semvision');
  const wafer=assembly(concept,'sv-wafer');
  const waferOutline=new T.Shape();
  waferOutline.absarc(0,0,.15,.024,Math.PI*2-.024,false);
  waferOutline.lineTo(.147,0);
  waferOutline.closePath();
  const waferDisk=mesh(wafer,new T.ExtrudeGeometry(waferOutline,{depth:.003,bevelEnabled:false,curveSegments:64}),[0,-.0015,0],waferFinish);
  waferDisk.rotation.x=-Math.PI/2;
  function setProgress(p:number,reveal=true,demonstrating=true){
    const waferPosition=semvisionTransferPose(p);
    wafer.position.copy(waferPosition);
    wafer.visible=demonstrating;
    setArm(demonstrating?svHandoff.atmosphericTarget(p):new T.Vector3(-.36,1.015,.708));
    setLoadLock(svHandoff.localZ(waferPosition),p,reveal&&demonstrating);
    if(movingDoor){
      const opened=T.MathUtils.smoothstep(p,0,.07)*(1-T.MathUtils.smoothstep(p,.945,1));
      movingDoor.position.y=reveal&&demonstrating?-.43*opened:0;
    }
  }
  setProgress(0);
  return {root,shell,fixed,interior,concept,setProgress};
}
