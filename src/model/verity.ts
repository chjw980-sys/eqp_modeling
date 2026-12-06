import * as T from 'three';
import { addColumnCollar, addTransferBridge, addTransferFlange, addWaferArm } from './transfer-detail.ts';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Part, EvidenceState } from './parts';

type Point=[number,number,number];
const resale='https://www.macquarie.com/at/en/about/company/commodities-and-global-markets/specialised-and-asset-finance/electronics/inventory/semiconductor-fabrication/sem---critical-dimension--cd--measurement/227884.html';
const cae='https://caeonline.com/buy/scanning-electron-microscopes/amat-applied-materials-veritysem/9206102';
export const veritySources:Record<string,{label:string;url:string}>={
  'V-MOUNT-REF':{label:'SEM 공개 도면 · Stage Support 614 / Base Frame 601 · 비교',url:'https://patents.google.com/patent/WO2023094088A1/en'},
  'V6I-CONFIG':{label:'Intel Resale / Macquarie · 6i #227884 · 구성표 1쪽',url:resale},
  'V6I-FRONT':{label:'Intel Resale / Macquarie · 6i #227884 · 제품 이미지 2',url:resale+'#product-images'},
  'V-CAE-FRONT':{label:'CAE #9206102 · 사진 1–2 · VeritySEM 세대 미표기',url:cae},
  'V-CAE-BAY':{label:'CAE #9206102 · 사진 3–8, 10–12 · 개방 서비스 구획',url:cae},
  'V-ARM-REF':{label:'Milara · Equipe Gen2 300 mm 대기측 로봇 · 공급사 비교',url:'https://milarasmt.com/products/pr/equipe-single-arm-wafer-handling-robot/'},
  'V-BLADE-REF':{label:'JEL · End-Effector 형식 · 공급사 비교',url:'https://www.jel-robot.co.kr/company/pdf/product_e_202503.pdf#page=14'},
  'V-SLIT-REF':{label:'SMC · 300 mm Slit Valve · 공급사 비교',url:'https://www.smcworld.com/webcatalog/en-sg/equipment-for-the-semiconductor-industries/slit-valve-transfer/'},
};
const O:EvidenceState='Observed', M:EvidenceState='Mixed', I:EvidenceState='Concept / Inferred';
function entry(id:string,parent:string|null,label:string,confidence:EvidenceState,note:string,...evidence:string[]):Part {
  return {id,parent,label,confidence,note,evidence};
}
const ports=[{id:'a',x:-.64},{id:'b',x:0},{id:'c',x:.64}];
export const verityParts:Part[]=[
  entry('verity',null,'VeritySEM 6i',M,'Intel Resale에 6i로 표시된 300 mm 구성과 전면 3포트를 기준으로 했습니다. 세대 미표기 CAE 사진은 개방 형상 비교에 사용했습니다.','V6I-CONFIG','V6I-FRONT','V-CAE-FRONT'),
  entry('v-shell','verity','System Enclosure',O,'전면 로딩부를 감싼 높은 흰색 본체와 깊은 측면 외장의 형태를 반영했습니다.','V6I-FRONT'),
  entry('v-face','v-shell','Upper Fascia',O,'전면 상부의 수평 헤더와 포트 위쪽의 평평한 전면 패널을 반영했습니다.','V6I-FRONT','V-CAE-FRONT'),
  entry('v-side','v-shell','Side Access Doors',M,'오른쪽의 좁은 창 도어와 뒤쪽의 넓은 서비스 도어를 분리했습니다. 왼쪽 패널 상세와 정확한 치수는 추정입니다.','V6I-FRONT','V-CAE-FRONT'),
  entry('v-window','v-side','Inspection Window',O,'오른쪽 전방 도어에 세로로 긴 주황색 점검창이 보입니다.','V6I-FRONT'),
  entry('v-rear','v-shell','Rear Service Panels',I,'후면 패널과 통풍부의 배치는 개념입니다.','V-CAE-BAY'),
  entry('v-base','v-shell','Plinth and Leveling Feet',M,'외장의 검은 하부 받침을 반영했습니다. 레벨링 풋 위치와 개수는 추정입니다.','V6I-FRONT'),
  entry('v-tower','v-shell','Signal Beacon',O,'전면 왼쪽 가장자리에 세로형 상태 표시등이 있습니다.','V6I-FRONT','V-CAE-FRONT'),
  entry('v-load','verity','Load Port Assembly',O,'300 mm FOUP 세 개가 전면 각각의 Load Port에 놓입니다.','V6I-FRONT','V-CAE-FRONT'),
  ...ports.flatMap(({id})=>{
    const letter=id.toUpperCase();
    const portId='v-port-'+id;
    return [
      entry(portId,'v-load','Load Port '+letter,M,'독립 지지대와 앞쪽 도킹 트레이. 트레이의 작은 기구는 CAE 실물 비교를 바탕으로 근사했습니다.','V6I-FRONT','V-CAE-FRONT'),
      entry('v-door-'+id,portId,'Docking Door '+letter,M,'포트 뒤의 사각 도킹 플레이트와 상단 상태 표시부를 분리했습니다. 개폐 방식은 미확인입니다.','V6I-FRONT','V-CAE-FRONT'),
      entry('v-foup-'+id,portId,'FOUP '+letter,O,'Intel Resale 구성 이미지의 호박색 캐리어 외형입니다. 내부 랙의 형상과 스펙은 미확인입니다.','V6I-FRONT'),
    ];
  }),
  entry('v-console','verity','Operator Console',M,'판매 구성표에 포함됩니다. 독립 조작대의 형상과 배치는 추정입니다.','V6I-CONFIG'),
  entry('v-monitor','v-console','Display and Keyboard Tray',I,'Operator Console의 모니터와 입력 선반을 설명용으로 표현했습니다.','V6I-CONFIG'),
  entry('v-rack','verity','External Electronics Rack',M,'판매 구성표에 이름이 있는 보조 장치입니다. 독립 캐비닛 위치와 외형은 추정입니다.','V6I-CONFIG'),
  entry('v-rack-bay','v-rack','Electronics Rack Bay',I,'전장 모듈과 장착 레일의 설명용 형상입니다. 실제 전장 모듈 구성은 미확인입니다.','V6I-CONFIG'),
  entry('v-transfer','verity','Equipment Front End Module',M,'판매 구성표의 EFEM 로봇 1대를 개념 모델로 표현합니다. 작업 범위와 동작 순서는 추정입니다.','V6I-CONFIG'),
  entry('v-robot','v-transfer','Wafer Transfer Robot',I,'6i 구성표에 EFEM 로봇 1대가 명시됩니다. 회전 베이스와 링크는 300 mm 공급사 모델을 참고했습니다. 6i의 로봇 공급사는 미확인입니다.','V6I-CONFIG','V-ARM-REF'),
  entry('v-arm','v-robot','Articulated Transfer Arm',I,'두 고정 길이 링크와 회전 관절을 구현했습니다. 길이, 축 구성과 베이스 위치는 추정입니다.','V-ARM-REF'),
  entry('v-blade','v-robot','Wafer Fork and Wrist',I,'낮은 Wrist, 얇은 두 갈래 Fork와 웨이퍼 밑면 지지 패드를 표현했습니다. 실제 파지방식은 미확인입니다.','V-BLADE-REF'),
  entry('v-wafer','v-transfer','300 mm Wafer',M,'판매 구성표의 300 mm를 적용했습니다. 두께와 경로는 개념입니다.','V6I-CONFIG'),
  entry('v-slit','v-transfer','Chamber Transfer Slot',I,'EFEM과 측정부 사이 슬롯을 플랜지, 체결 볼트, 씰, 하부 구동부로 표현했습니다. 6i의 독립 Load Lock과 밸브 구성은 미확인입니다.','V6I-CONFIG','V-SLIT-REF'),
  entry('v-metrology','verity','CD Metrology Module',M,'CAE 개방 사진의 넓은 금속 하우징과 수직 컬럼을 비교했습니다. 6i 내부 위치와 치수는 추정입니다.','V6I-CONFIG','V-CAE-BAY'),
  entry('v-housing','v-metrology','Measurement Housing',I,'CAE 사진 3과 6의 가로형 하우징과 플랜지를 비교했습니다. 베이스까지 이어지는 받침과 Column Saddle의 상세 치수는 추정입니다.','V-CAE-BAY','V-MOUNT-REF'),
  entry('v-flange','v-housing','Flanged Access Port',I,'금속 하우징 전면의 원형 인터페이스를 개념으로 표현했습니다.','V-CAE-BAY'),
  entry('v-column','v-metrology','Electron Column',I,'CAE 사진 4와 8에서 보이는 단차가 있는 수직 실린더를 참고했습니다. 6i의 내부 컬럼 치수는 미확인입니다.','V6I-CONFIG','V-CAE-BAY'),
  entry('v-stage','v-metrology','Wafer Stage and Chuck',I,'웨이퍼 지지 위치와 이동 가이드를 설명하는 개념 모델입니다.','V6I-CONFIG'),
  entry('v-services','verity','Service Bay',I,'CAE 개방 사진의 계측 하우징 주변 서비스 구획을 참고했습니다.','V-CAE-BAY'),
  entry('v-chain','v-services','Cable Carrier',I,'CAE 사진 4의 다관절 케이블 지지부를 참고한 근사 형상입니다.','V-CAE-BAY'),
  entry('v-lines','v-services','Utilities and Vacuum Lines',I,'CAE 사진 6과 12의 연결부와 굽은 배관을 참고했습니다. 종단과 설치 경로는 추정입니다.','V-CAE-BAY'),
  entry('v-frame','v-services','Service Frame',I,'금속 하우징 주변 지주와 가로 보를 표현했습니다. Cable Carrier의 브래킷과 배선 종단은 6i 실물의 장착점이 확인되면 조정할 수 있습니다.','V-CAE-BAY','V-MOUNT-REF'),
];
export const verityInteriorRoots=['v-transfer','v-metrology','v-services','v-rack-bay'];
export const verityExteriorShellParts=[
  'v-shell','v-face','v-side','v-window','v-rear','v-tower','v-rack',
  ...ports.flatMap(({id})=>['v-door-'+id,'v-foup-'+id]),
];
export const verityHotspots:{id:string;anchor:Point}[]=[
  {id:'v-load',anchor:[-.50,.69,1.80]}, {id:'v-metrology',anchor:[.19,2.18,-.47]},
  {id:'v-window',anchor:[1.13,1.65,.76]}, {id:'v-rack',anchor:[1.94,1.60,-.68]},
];
export const verityStages=['Load Port A','픽업','슬롯 통과','CD 측정','복귀'];
export const verityStageStarts=[0,.15,.35,.54,.69];
const dock:Point=[ports[0].x,1.065,1.48];
const handoff:Point=[ports[0].x,1.065,.76];
const slot:Point=[-.24,1.065,.09];
const measurement:Point=[.16,1.065,-.51];
const path=[dock,handoff,slot,measurement,measurement,slot,handoff,dock];
const times=[0,.15,.35,.54,.69,.82,.92,1];
export function verityTransferPose(progress:number) {
  const t=T.MathUtils.clamp(progress,0,1);
  const k=times.findIndex(x=>x>=t);
  if(k<=0)return new T.Vector3(...path[0]);
  return new T.Vector3(...path[k-1]).lerp(new T.Vector3(...path[k]),T.MathUtils.smoothstep(t,times[k-1],times[k]));
}

export function createVerity(){
  const root=new T.Group();
  root.name='Applied Materials VeritySEM 6i';
  const [shell,fixed,interior,concept]=['Exterior Shell','Exterior Details','Interior Assemblies','Concept Motion'].map(label=>{
    const layer=new T.Group();layer.name=label;root.add(layer);return layer;
  });
  function group(parent:T.Group,id:string,x=0,y=0,z=0){
    const g=new T.Group(); g.name=id;g.userData.componentId=id;g.position.set(x,y,z);parent.add(g);return g;
  }
  function metal(hex:number,m=.12,r=.45){return new T.MeshStandardMaterial({color:hex,metalness:m,roughness:r});}
  const white=metal(0xe5e4df), porcelain=metal(0xf2f1ed), shadow=metal(0x262829), alloy=metal(0xb4b6b3,.62,.34),
    band=metal(0x484d50,.38), header=metal(0x4c687c), amber=metal(0x985a32,.16,.34), silver=metal(0xc4c5c2,.45,.36), glass=metal(0x303436,.36,.15), silicon=metal(0x888a90,.76,.22);
  const cube=new T.BoxGeometry(1,1,1);
  function mesh(g:T.Group,geo:T.BufferGeometry,pos:Point,mat:T.Material){
    const o=new T.Mesh(geo,mat);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
  }
  function box(g:T.Group,size:Point,pos:Point,mat:T.Material,round=0){
    const o=mesh(g,round?new RoundedBoxGeometry(...size,2,round):cube,pos,mat);if(!round)o.scale.set(...size);return o;
  }
  function cyl(g:T.Group,r:number,h:number,pos:Point,mat:T.Material,rot?:Point){
    const o=mesh(g,new T.CylinderGeometry(r,r,h,30),pos,mat);if(rot)o.rotation.set(...rot);return o;
  }
  function hose(g:T.Group,pts:Point[],r:number,mat:T.Material){
    return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),18,r,7,false),[0,0,0],mat);
  }
  const outer=group(shell,'v-shell');
  const base=group(fixed,'v-base');
  box(base,[2.22,.11,2.52],[0,.12,-.19],band,.016);
  for(const x of [-.99,.99])for(const z of [-1.28,.92])cyl(base,.065,.085,[x,.047,z],shadow);
  const fascia=group(outer,'v-face');
  box(fascia,[2.22,.062,2.55],[0,2.50,-.18],white,.015);
  box(fascia,[2.21,1.04,.078],[0,1.98,1.08],white,.011);
  box(fascia,[1.94,.155,.015],[.055,2.07,1.129],header,.009);
  for(const x of [-1.079,1.079])box(fascia,[.056,1.39,.086],[x,.748,1.08],porcelain,.008);
  box(fascia,[2.10,1.24,.065],[0,.70,1.01],white,.010);
  const sides=group(outer,'v-side');
  for(const x of [-1.094,1.094]) {
    const s=Math.sign(x);
    box(sides,[.054,2.34,1.704],[x,1.31,-.58],white,.010);
    box(sides,[.065,2.34,.797],[x,1.31,.679],porcelain,.011);
    box(sides,[.012,.134,.615],[x+s*.038,2.06,.710],header,.005);
    for(const [y,z] of [[1.27,-.51],[.79,.36],[1.11,.36]])box(sides,[.015,.090,.029],[x+s*.039,y,z],band,.003);
  }
  const window=group(sides,'v-window');
  box(window,[.018,.74,.314],[1.136,1.56,.774],band,.006);
  box(window,[.018,.70,.274],[1.147,1.56,.774],amber,.009);
  const rear=group(outer,'v-rear');
  for(const x of [-.551,.551]){
    box(rear,[1.092,2.33,.045],[x,1.31,-1.445],white,.009);
    box(rear,[.036,.121,.015],[x+Math.sign(-x)*.42,1.37,-1.475],band,.004);
  }
  box(rear,[.68,.33,.02],[-.49,.54,-1.474],silver,.006);
  for(let i=0;i<13;i++)box(rear,[.023,.21,.011],[-.75+i*.043,.54,-1.488],band);
  const tower=group(outer,'v-tower',-1.072,2.11,1.13);
  box(tower,[.08,.07,.065],[0,0,.027],band,.006);
  cyl(tower,.014,.18,[0,.112,.064],alloy);
  for(const [i,mat] of [band,silver,amber,band].entries())cyl(tower,.029,.032,[0,.205+i*.035,.064],mat);
  cyl(fascia,.033,.025,[-1.039,1.53,1.145],amber,[Math.PI/2,0,0]);

  const loader=group(fixed,'v-load');
  for(const {id,x} of ports){
    const port=group(loader,'v-port-'+id,x,0,1.12);
    box(port,[.539,.089,.531],[0,.135,.349],band,.020);
    box(port,[.532,.716,.482],[0,.503,.356],porcelain,.027);
    box(port,[.579,.118,.632],[0,.883,.325],white,.027);
    box(port,[.465,.022,.481],[0,.950,.325],silver,.012);
    for(const offset of [-.154,.154])box(port,[.048,.010,.357],[offset,.966,.334],band,.004);
    box(port,[.068,.041,.009],[.196,.889,.651],shadow,.004);
    box(port,[.049,.065,.01],[0,.332,.602],band,.005);

    const door=group(shell,'v-door-'+id,x,0,1.12);
    box(door,[.605,.764,.061],[0,1.203,.010],white,.007);
    box(door,[.472,.494,.016],[0,1.222,.044],band,.006);
    box(door,[.431,.448,.017],[0,1.222,.057],silver,.006);
    for(const offset of [-.105,.105])cyl(door,.021,.012,[offset,1.214,.074],band,[Math.PI/2,0,0]);
    for(let i=0;i<6;i++)box(door,[.022,.012,.008],[-.099+i*.039,1.516,.048],i===1?amber:alloy);

    const foup=group(shell,'v-foup-'+id,x,0,dock[2]);
    box(foup,[.470,.026,.404],[0,.981,0],band,.011);
    box(foup,[.458,.352,.384],[0,1.164,0],amber,.050);
    box(foup,[.414,.307,.024],[0,1.164,-.189],band,.018);
    box(foup,[.224,.227,.018],[0,1.163,.189],metal(0x664433,.24,.30),.017);
    for(const s of [-1,1])box(foup,[.020,.284,.045],[s*.214,1.164,.144],band,.007);
    for(const s of [-1,1])box(foup,[.024,.026,.238],[s*.126,1.345,0],band,.006);
    box(foup,[.299,.027,.084],[0,1.354,-.021],band,.009);
  }

  const rack=group(shell,'v-rack',1.88,0,-.94);
  box(rack,[.61,.11,.64],[0,.12,0],band,.010);
  for(const x of [-.252,.252])for(const z of [-.25,.25])cyl(rack,.031,.074,[x,.038,z],shadow);
  box(rack,[.59,1.76,.615],[0,1.04,0],white,.016);
  box(rack,[.538,1.665,.028],[0,1.05,.32],porcelain,.008);
  box(rack,[.027,.14,.02],[.208,1.09,.339],band,.004);
  for(let i=0;i<9;i++)box(rack,[.329,.011,.008],[0,.382+i*.027,.339],band);
  const rackBay=group(interior,'v-rack-bay',1.88,0,-.94);
  box(rackBay,[.576,.085,.568],[0,.137,0],band,.010);
  for(const x of [-.264,.264])for(const z of [-.261,.261]){
    box(rackBay,[.034,1.74,.030],[x,1.045,z],alloy);
    cyl(rackBay,.032,.090,[x,.051,z],shadow);
  }
  for(const y of [.29,.70,1.11,1.52]){
    box(rackBay,[.553,.037,.545],[0,y,0],band);
    box(rackBay,[.423,.194,.409],[0,y+.118,-.033],silver,.009);
    for(let i=0;i<6;i++)box(rackBay,[.014,.056,.008],[-.115+.034*i,y+.124,.178],shadow);
  }
  const console=group(fixed,'v-console',-1.67,0,.27);
  box(console,[.47,.068,.48],[0,.105,0],band,.008);
  for(const x of [-.178,.178])for(const z of [-.17,.17])cyl(console,.032,.074,[x,.038,z],shadow);
  box(console,[.42,.89,.384],[0,.573,0],white,.013);
  for(let j=0;j<8;j++)box(console,[.21,.014,.011],[0,.36+j*.032,.197],band);
  box(console,[.48,.26,.40],[0,1.144,0],porcelain,.011);
  const controls=group(console,'v-monitor');
  box(controls,[.63,.045,.45],[0,1.015,.24],white,.012);
  box(controls,[.338,.018,.14],[-.055,1.045,.285],alloy,.006);
  box(controls,[.091,.016,.11],[.214,1.043,.277],shadow,.005);
  box(controls,[.071,.16,.064],[0,1.343,0],band,.004);
  box(controls,[.54,.308,.053],[0,1.55,0],band,.008);
  box(controls,[.498,.267,.012],[0,1.55,.033],glass,.004);

  const transfer=group(interior,'v-transfer');
  box(transfer,[1.81,.06,.71],[-.12,.82,.55],alloy,.012);
  const pedestal=new T.Group();pedestal.name='EFEM Pedestal';transfer.add(pedestal);
  for(const x of [-.94,.72])for(const z of [.30,.79]){
    box(pedestal,[.065,.622,.069],[x,.475,z],alloy,.006);
    box(pedestal,[.132,.041,.127],[x,.173,z],silver,.007);
    box(pedestal,[.122,.052,.128],[x,.781,z],band,.006);
  }
  for(const z of [.31,.789])box(pedestal,[1.74,.061,.10],[-.11,.768,z],alloy,.006);
  const opening=group(transfer,'v-slit',...slot);
  opening.rotation.y=-Math.atan2(.40,.60);
  addTransferFlange(opening,0);
  box(opening,[.388,.086,.118],[0,-.153,0],band,.012);
  for(const x of [-.125,.125])cyl(opening,.019,.060,[x,-.078,0],silver);
  box(opening,[.473,.055,.295],[0,-.225,.047],alloy,.007);
  for(const x of [-.209,.209])box(opening,[.048,.168,.112],[x,-.131,.012],alloy,.007);
  addTransferBridge(opening,0,-.024,-.307);
  const metrology=group(interior,'v-metrology',measurement[0],0,measurement[2]);
  const housing=group(metrology,'v-housing');
  const cradle=new T.Group();cradle.name='Chamber Cradle';housing.add(cradle);
  for(const x of [-.46,.46])for(const z of [-.273,.273]){
    box(cradle,[.087,.25,.091],[x,.284,z],alloy,.007);
    box(cradle,[.164,.042,.144],[x,.177,z],silver,.006);
    cyl(cradle,.066,.073,[x,.439,z],band);
  }
  for(const z of [-.273,.273])box(cradle,[1.14,.062,.138],[0,.433,z],alloy,.008);
  box(housing,[1.17,.456,.72],[0,.701,0],alloy,.028);
  box(housing,[1.22,.033,.75],[0,1.017,0],silver,.009);
  const flange=group(housing,'v-flange');
  cyl(flange,.170,.031,[.27,.706,.372],silver,[Math.PI/2,0,0]);
  cyl(flange,.136,.036,[.27,.706,.379],glass,[Math.PI/2,0,0]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(flange,.009,.02,[.27+.151*Math.cos(a),.706+.151*Math.sin(a),.396],band,[Math.PI/2,0,0]);}
  const column=group(metrology,'v-column');
  const saddle=new T.Group();saddle.name='Column Saddle';housing.add(saddle);
  for(const x of [-.28,.28]){
    box(saddle,[.096,.135,.196],[x,1.089,0],alloy,.007);
    box(saddle,[.133,.035,.208],[x,1.158,0],silver,.006);
  }
  for(const z of [-.069,.069])box(saddle,[.62,.044,.052],[0,1.155,z],silver,.007);
  addColumnCollar(saddle,.118,.039,.029,1.17);
  for(const [r,h,y] of [[.058,.13,1.205],[.101,.195,1.353],[.14,.16,1.527],[.117,.174,1.694],[.086,.18,1.859]])cyl(column,r,h,[0,y,0],silver);
  for(const y of [1.267,1.446,1.61,1.783])cyl(column,.143,.021,[0,y,0],band);
  box(column,[.094,.385,.132],[.206,1.53,0],alloy,.006);
  for(const y of [1.43,1.64])box(column,[.143,.043,.106],[.150,y,0],silver,.005);
  const stage=group(metrology,'v-stage');
  for(const x of [-.212,.212])box(stage,[.046,.026,.425],[x,1.041,0],shadow);
  box(stage,[.408,.022,.335],[0,1.048,0],band,.009);
  cyl(stage,.151,.012,[0,1.058,0],silver);
  const services=group(interior,'v-services');
  const frame=group(services,'v-frame');
  for(const x of [-.87,.87])for(const z of [-1,.56])box(frame,[.050,1.76,.053],[x,1.026,z],alloy);
  for(const y of [.37,1.11,1.90])for(const x of [-.87,.87])box(frame,[.055,.041,1.59],[x,y,-.22],band);
  for(const y of [.37,1.90])box(frame,[1.79,.058,.060],[0,y,-1],alloy);
  const chain=group(services,'v-chain');
  box(chain,[.318,.038,.099],[-.746,1.011,-.11],alloy,.004);
  box(chain,[.275,.056,.085],[-.44,1.012,-.83],alloy,.005);
  for(let i=0;i<16;i++){
    const a=i/15*Math.PI;
    const link=box(chain,[.118,.046,.079],[-.62,1.03+.25*Math.sin(a),-.47+.36*Math.cos(a)],shadow,.006);
    link.rotation.x=a-Math.PI/2;
  }
  const harness=group(services,'v-lines');
  box(harness,[.435,.071,.124],[.486,.354,-.72],silver,.008);
  box(harness,[.466,.063,.065],[.535,.352,-.766],band,.005);
  box(harness,[.063,.19,.245],[.86,.376,-.885],alloy,.006);
  for(let i=0;i<7;i++){
    const x=.37+i*.056;
    hose(harness,[[x,.61,-.84],[x+.08,.56,-1],[x+.1,.30,-1.08],[x+.09,.225,-.8],[x-.05,.36,-.72]],.009,i%2?shadow:alloy);
  }
  const robot=group(concept,'v-robot');
  const arm=group(robot,'v-arm');
  const blade=group(robot,'v-blade');
  const setArm=addWaferArm(robot,arm,blade,[-.23,.994,.53],.85,'verity');
  const wafer=group(concept,'v-wafer');
  cyl(wafer,.15,.002,[0,0,0],silicon);
  function setProgress(value:number,_reveal=true,demonstrating=true){
    const pos=verityTransferPose(value);
    wafer.position.copy(pos);
    wafer.visible=demonstrating;
    setArm(demonstrating?pos:new T.Vector3(-.55,1.065,.751));
  }
  setProgress(0);
  return {root,shell,fixed,interior,concept,setProgress};
}
