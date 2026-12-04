import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { EvidenceState, Part } from './parts';

const family = 'semvision';
type Point = [number, number, number];
const g7 = 'https://www.appliedmaterials.com/eu/en/product-library/g7-semvision-defect-analysis.html';
const g6 = 'https://ir.appliedmaterials.com/news-releases/news-release-details/applied-materials-next-generation-defect-review-and';
export const semvisionSources: Record<string, { label: string; url: string }> = {
  'SV-G6': {label:'Applied Materials · G6 발표 / 검출 기능',url:g6},
  'SV-G6-F': {label:'Applied Materials · 2013 Q4 발표 p.1 설치 사진',url:'https://investors.appliedmaterials.com/static-files/a1da60c2-ab21-4224-b3d3-ff5c084633a7#page=1'},
  'SV-2P': {label:'Applied Materials · 2018 G7 출시 자료 / 두 포트 전면 사시',url:'https://www.appliedmaterials.com/cn/zh_cn/news-and-media/press-releases/semvision-g7-cn.html'},
  'SV-G7': {label:'Applied Materials · G7 제품 갤러리와 리뷰 기능',url:g7},
  'SV-R': {label:'GTI · G6 항목, G4/G6 공용 제품 이미지',url:'https://gt3i.com/defect-review/'},
  'SV-W': {label:'US11541354B2 · Evaluation 1, G6 사용 사례',url:'https://patents.google.com/patent/US11541354B2/en'},
};
const observed: EvidenceState = 'Observed';
const mixed: EvidenceState = 'Mixed';
const concept: EvidenceState = 'Concept / Inferred';
function part(id:string, parent:string|null, label:string, confidence:EvidenceState, note:string, ...evidence:string[]): Part {
  return {id,parent,label,confidence,note,evidence};
}
const ports = ['A','B'] as const;
export const semvisionParts: Part[] = [
  part(family,null,'SEMVision G6/G7',mixed,'두 포트 홍보 사진을 외관 기준으로 삼은 제품군 공통 모델입니다. G7 공식 갤러리에는 세 포트 구성도 있습니다. 내부 위치와 움직임은 개념 표현입니다.','SV-2P','SV-G7','SV-G6-F'),
  part('sv-enclosure',family,'System Enclosure',observed,'전면의 높은 타워와 높이가 낮은 후방 캐비닛이 이루는 단차를 반영했습니다. 전체 치수와 보이지 않는 면은 추정입니다.','SV-2P','SV-G6-F'),
  part('sv-fascia','sv-enclosure','Front Fascia',observed,'상부의 수평 밴드, 좌우 패널과 중앙의 세로 홈이 기준 사진에서 보입니다.','SV-2P'),
  part('sv-side','sv-enclosure','Side Access Doors',mixed,'측면의 큰 분할 도어, 매입 손잡이, 하단 베이스 스커트를 단순화했습니다. 건너편과 후면의 도어 분할은 추정했습니다.','SV-2P','SV-R','SV-G7'),
  part('sv-service-door','sv-enclosure','Service Access Panel',observed,'전면 타워 측면에 점검창과 힌지, 상부 통풍구가 보입니다.','SV-2P'),
  part('sv-window','sv-service-door','Inspection Window',observed,'서비스 도어 위쪽의 어두운 모서리 둥근 창입니다.','SV-2P'),
  part('sv-signal','sv-enclosure','Signal Tower and Stop Buttons',observed,'전면 중앙 홈에 장착된 적층 표시등, 정면 및 측면 정지 버튼을 반영했습니다.','SV-2P'),
  part('sv-base','sv-enclosure','Base and Leveling Feet',mixed,'후면 캐비닛 하부에 바닥 간격과 받침이 보입니다. 보이지 않는 받침 위치는 추정했습니다.','SV-2P'),
  part('sv-load-ports',family,'Load Port Assembly',observed,'선택한 두 포트 구성에는 독립된 받침과 두 캐리어가 있습니다. 3 FOUP 제품 사진은 별도 구성입니다.','SV-2P','SV-R','SV-G7'),
  ...ports.flatMap((letter)=>{
    const id='sv-port-'+letter.toLowerCase();
    return [
      part(id,'sv-load-ports','Load Port '+letter,observed,'독립 기둥과 도킹 면으로 구성된 전면 포트입니다.','SV-2P','SV-R'),
      part(id+'-tray',id,'Docking Platform',observed,'모서리를 둥글게 처리한 돌출 선반과 전면 삽입부를 반영했습니다.','SV-2P'),
      part(id+'-door',id,'Docking Door and Status Strip',mixed,'매물·리퍼비시 이미지에서 노출된 포트 면과 가로 표시부를 관찰했습니다. 도어의 구동축과 하강 거리는 추정했습니다.','SV-R','SV-2P'),
      part(id+'-carrier',id,'FOUP and Slot Guides',mixed,'사진의 투명 캐리어와 내부 슬롯 배열을 근사했습니다. 슬롯 수와 캐리어 공급사 규격은 확인되지 않았습니다.','SV-2P','SV-R'),
    ];
  }),
  part('sv-transfer',family,'Wafer Handling Module',concept,'도킹 면과 리뷰 위치를 연결하는 가상 배치입니다. 실제 전달 경로나 처리 시퀀스는 확인되지 않았습니다.','SV-G6','SV-G7'),
  part('sv-lock','sv-transfer','Load Lock Assembly',concept,'대기측과 진공측 경계를 설명하기 위한 개념 하우징입니다. 실제 챔버 수, 형태, 도어 위치는 미확인입니다.','SV-G7'),
  part('sv-lock-gates','sv-lock','Slit Gates and Actuators',concept,'경유 위치 양쪽에 개방 슬롯과 액추에이터를 배치했습니다. 실제 제어 동작은 미확인입니다.','SV-G7'),
  part('sv-robot','sv-transfer','Transfer Robot',concept,'웨이퍼 지지와 전달을 보여주는 회전 베이스와 2절 링크입니다. 실제 축 수와 로봇 제조사는 미확인입니다.','SV-G6'),
  part('sv-blade','sv-robot','Fork End Effector',concept,'개념 이송에 사용되는 두 갈래 지지부입니다.','SV-G6'),
  part('sv-wafer','sv-transfer','300 mm Wafer',mixed,'G6로 약 300 mm 웨이퍼를 검사한 사용 사례가 있습니다. 현재 모델의 노치 방향, 두께와 이송 궤적은 추정입니다.','SV-W'),
  part('sv-review',family,'Defect Review Module',mixed,'제조사가 발표한 전자빔 결함 리뷰 기능을 나타냅니다. 내부 조립 형태와 좌표는 개념입니다.','SV-G6','SV-G7'),
  part('sv-column','sv-review','Electron Optical Column',mixed,'전자빔 리뷰 기능과 전자광학계의 개념적 관계를 표시했습니다. 전체 단면, 코일 수 및 하우징 치수는 미확인입니다.','SV-G6','SV-G7'),
  part('sv-detector','sv-review','Electron Detector Assembly',mixed,'공개된 후방산란 전자 검출 기능을 표현했습니다. 측면 분기와 배선의 수 및 배치는 개념입니다.','SV-G6','SV-G7'),
  part('sv-chamber','sv-review','Review Chamber',concept,'Stage를 감싸는 절개형 시각화입니다. 실제 챔버 덮개와 포트 위치는 미확인입니다.','SV-G6','SV-G7'),
  part('sv-stage','sv-review','Wafer Review Stage',concept,'웨이퍼 아래에 지지 디스크, 가이드 및 캐리지를 표현했습니다. 축 구조와 스트로크는 미확인입니다.','SV-W','SV-G7'),
  part('sv-services',family,'Service Module',concept,'설명용 지지 프레임, 진공 계통과 전장 랙을 함께 배치했습니다. 실기 장착 여부 및 경로는 미확인입니다.','SV-2P','SV-G7'),
  part('sv-frame','sv-services','Support Frame',concept,'금속 가로대와 수직 기둥, 리뷰 데크의 개념 형상입니다.','SV-2P'),
  part('sv-vacuum','sv-services','Vacuum Lines and Pump',concept,'주름 배관, 펌프와 플랜지의 개념입니다. 실제 계통도와 연결 규격은 미확인입니다.','SV-G7'),
  part('sv-rack','sv-services','Electronics Rack',concept,'후면 서비스 구획에 배치한 제어 장치와 케이블의 설명용 형상입니다.','SV-2P'),
];

export const semvisionInteriorRoots=['sv-review','sv-transfer','sv-services'];
export const semvisionExteriorShellParts=['sv-enclosure','sv-fascia','sv-side','sv-service-door','sv-window','sv-signal','sv-base','sv-port-a-carrier','sv-port-b-carrier'];
export const semvisionHotspots: {id:string;anchor:Point}[]=[
  {id:'sv-load-ports',anchor:[-.65,.89,1.41]},
  {id:'sv-transfer',anchor:[-.69,2.10,.89]},
  {id:'sv-review',anchor:[.49,2.14,-.61]},
  {id:'sv-enclosure',anchor:[.87,1.08,-.85]},
];

const stageTimes=[0,.15,.23,.35,.43,.54,.69,.78,.87,.94,1];
const waferPositions:Point[]=[
  [-.44,1.015,1.235],[-.44,1.015,.7],[-.44,1.015,.49],[-.23,1.015,.15],
  [-.02,1.015,-.19],[.27,1.015,-.45],[.27,1.015,-.45],[-.02,1.015,-.19],
  [-.23,1.015,.15],[-.44,1.015,.49],[-.44,1.015,1.235],
];
export function semvisionTransferPose(time:number) {
  const t=T.MathUtils.clamp(time,0,1);
  const next=stageTimes.findIndex((step)=>step>=t);
  if(next===0)return new T.Vector3(...waferPositions[0]);
  const fraction=T.MathUtils.smoothstep(t,stageTimes[next-1],stageTimes[next]);
  return new T.Vector3(...waferPositions[next-1]).lerp(new T.Vector3(...waferPositions[next]),fraction);
}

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

  const portBank=assembly(fixed,'sv-load-ports');
  let movingDoor:T.Group|undefined;
  for(const [index,letter] of ports.entries()){
    const x=index===0?-.44:.44;
    const id='sv-port-'+letter.toLowerCase();
    const port=assembly(portBank,id,[x,0,0]);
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
  const rack=assembly(service,'sv-rack',[-.54,0,-.815]);
  for(const x of [-.187,.187])box(rack,[.028,1.28,.353],[x,.99,0],steel,.003);
  for(let i=0;i<5;i++){
    const y=.47+i*.218;
    box(rack,[.35,.18,.325],[0,y,0],alloy,.009);
    box(rack,[.308,.114,.014],[0,y,.169],graphite,.003);
    for(let j=0;j<6;j++)box(rack,[.016,.067,.006],[-.118+j*.034,y,.179],steel);
  }
  const vacuum=assembly(service,'sv-vacuum');
  box(vacuum,[.37,.14,.38],[.35,.293,-.70],matte,.016);
  cylinder(vacuum,.123,.26,[.35,.484,-.67],steel);
  for(let j=0;j<9;j++)cylinder(vacuum,.128,.01,[.35,.38+j*.024,-.67],matte);
  tube(vacuum,[[.35,.60,-.67],[.54,.61,-.67],[.61,.75,-.66],[.61,.88,-.56]],.030,steel);
  const review=assembly(interior,'sv-review');
  const chamber=assembly(review,'sv-chamber',[.27,0,-.45]);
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
  for(const x of [-.177,.177])box(stage,[.036,.03,.348],[x,.943,0],steel,.003);
  box(stage,[.343,.025,.335],[0,.969,0],matte,.006);
  cylinder(stage,.16,.019,[0,.994,0],steel);
  cylinder(stage,.143,.008,[0,1.007,0],graphite);
  const column=assembly(review,'sv-column',[.27,0,-.45]);
  for(const [radius,height,y,finish] of [
    [.063,.10,1.192,steel],[.145,.18,1.333,alloy],[.119,.24,1.54,steel],
    [.10,.161,1.733,alloy],[.058,.125,1.875,matte],
  ] as const)cylinder(column,radius,height,[0,y,0],finish);
  for(const y of [1.259,1.425,1.637,1.791])cylinder(column,.154,.025,[0,y,0],matte);
  const detector=assembly(review,'sv-detector',[.27,0,-.45]);
  for(const side of [-1,1]){
    cylinder(detector,.042,.168,[side*.182,1.39,0],alloy,[0,0,Math.PI/2]);
    box(detector,[.087,.095,.105],[side*.270,1.39,0],matte,.009);
    tube(detector,[[side*.289,1.39,-.034],[side*.314,1.412,-.132],[side*.30,1.25,-.267],[side*.19,1.02,-.32]],.011,graphite);
  }
  const handling=assembly(interior,'sv-transfer');
  box(handling,[1.25,.045,.442],[-.04,.754,.508],alloy,.008);
  const lock=assembly(handling,'sv-lock',[-.23,0,.15]);
  lock.rotation.y=-Math.atan2(.21,.34);
  box(lock,[.445,.084,.342],[0,.903,0],alloy,.016);
  for(const x of [-.20,.20])box(lock,[.043,.153,.33],[x,1.023,0],steel,.008);
  box(lock,[.112,.04,.331],[-.162,1.12,0],alloy,.008);
  for(const x of [-.09,.09])cylinder(lock,.012,.053,[x,.980,0],graphite);
  const gates=assembly(lock,'sv-lock-gates');
  for(const z of [-.206,.206]){
    for(const x of [-.185,.185])box(gates,[.052,.175,.038],[x,1.014,z],matte,.005);
    box(gates,[.420,.039,.038],[0,1.106,z],steel,.005);
    box(gates,[.420,.029,.038],[0,.931,z],steel,.005);
    box(gates,[.116,.06,.051],[-.097,1.156,z],matte,.006);
  }
  const robot=assembly(concept,'sv-robot');
  const shoulder=new T.Vector3(.06,.96,.48);
  cylinder(robot,.113,.15,[shoulder.x,.857,shoulder.z],matte);
  cylinder(robot,.092,.037,[shoulder.x,.949,shoulder.z],alloy);
  const upper=box(robot,[.077,.035,1],[0,0,0],steel,.006);
  const lower=box(robot,[.062,.029,1],[0,0,0],matte,.006);
  const elbowDisk=cylinder(robot,.048,.034,[0,0,0],alloy);
  const blade=assembly(robot,'sv-blade');
  box(blade,[.138,.012,.037],[0,0,-.077],steel,.004);
  for(const x of [-.053,.053])box(blade,[.028,.011,.17],[x,0,.012],steel,.005);
  const wafer=assembly(concept,'sv-wafer');
  const waferOutline=new T.Shape();
  waferOutline.absarc(0,0,.15,.024,Math.PI*2-.024,false);
  waferOutline.lineTo(.147,0);
  waferOutline.closePath();
  const waferDisk=mesh(wafer,new T.ExtrudeGeometry(waferOutline,{depth:.003,bevelEnabled:false,curveSegments:64}),[0,-.0015,0],waferFinish);
  waferDisk.rotation.x=-Math.PI/2;
  function setLink(link:T.Mesh,start:T.Vector3,end:T.Vector3){
    link.position.copy(start).lerp(end,.5);
    link.rotation.y=Math.atan2(end.x-start.x,end.z-start.z);
    link.scale.z=start.distanceTo(end);
  }
  function setProgress(p:number,reveal=true){
    const tip=semvisionTransferPose(p);wafer.position.copy(tip);
    const wrist=tip.clone();wrist.y=shoulder.y;
    const span=wrist.clone().sub(shoulder);
    const elbow=shoulder.clone().lerp(wrist,.5);
    const bend=Math.sqrt(Math.max(0,.54**2-span.lengthSq()/4));
    elbow.addScaledVector(new T.Vector3(span.z,0,-span.x).normalize(),bend);
    setLink(upper,shoulder,elbow);setLink(lower,elbow,wrist);
    elbowDisk.position.copy(elbow);
    blade.position.copy(tip);blade.position.y-=.009;blade.rotation.y=lower.rotation.y;
    if(movingDoor){
      const opened=T.MathUtils.smoothstep(p,0,.07)*(1-T.MathUtils.smoothstep(p,.945,1));
      movingDoor.position.y=reveal?-.43*opened:0;
    }
  }
  setProgress(0);
  return {root,shell,fixed,interior,concept,setProgress};
}
