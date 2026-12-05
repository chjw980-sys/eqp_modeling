import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Part, EvidenceState } from './parts';

type Point=[number,number,number];
const walk='https://www.youtube.com/watch?v=S8QiBFQZob4';
const motion='https://www.youtube.com/watch?v=-LIiBP6d5wA';
export const veritySources:Record<string,{label:string;url:string}>={
  'V-OEM':{label:'Applied Materials · VeritySEM CD metrology, 2004 annual filing',url:'https://www.sec.gov/Archives/edgar/data/6951/000095013404019339/f03874e10vk.htm'},
  'V-200':{label:'Moov · VeritySEM 2, 200 mm 판매 구성 · 사진 1',url:'https://moov.co/marketplace/cdsem/amat-applied-materials/applied-materials-amat-veritysem-2/469a2fa3a3254112b174f3ea907182ea'},
  'V-FRONT':{label:'METREX / GTi · 전면과 로딩 데크 · 1:20',url:walk+'&t=80s'},
  'V-SIDE':{label:'METREX / GTi · 측면과 후방 서비스 구획 · 0:24–0:46',url:walk+'&t=24s'},
  'V-CONSOLE':{label:'METREX / GTi · 독립 조작대 · 0:00–0:06',url:walk},
  'V-BAY':{label:'METREX / GTi · 개방 계측부 · 1:34, 2:36–2:44',url:walk+'&t=156s'},
  'V-CABLE':{label:'METREX / GTi · 케이블 체인과 지지 프레임 · 2:24–3:04',url:walk+'&t=144s'},
  'V-TRANSFER':{label:'METREX / GTi · 카세트에서 측정부로 이송 · 0:00–0:42',url:motion+'&t=12s'},
  'V-RETURN':{label:'METREX / GTi · 측정과 복귀 · 0:56–1:12',url:motion+'&t=56s'},
};
const O:EvidenceState='Observed', M:EvidenceState='Mixed', I:EvidenceState='Concept / Inferred';
function entry(id:string,parent:string|null,label:string,confidence:EvidenceState,note:string,...evidence:string[]):Part {
  return {id,parent,label,confidence,note,evidence};
}
const letters=['A','B','C','D'];
export const verityParts:Part[]=[
  entry('verity',null,'VeritySEM II',M,'200 mm 판매 실물과 GTi가 정비한 4자리 로더 형상을 대조했습니다. 두 표본의 공통 외형과 계측·이송 구획을 시각화합니다.','V-200','V-FRONT','V-OEM'),
  entry('v-shell','verity','System Enclosure',O,'높은 전면 타워와 후방 서비스 외피, 전면 계단 형상을 재현했습니다.','V-200','V-SIDE'),
  entry('v-face','v-shell','Upper Fascia',O,'상부 수평 밴드와 돌출된 하부 턱 아래에 로딩부가 놓입니다.','V-200','V-FRONT'),
  entry('v-side','v-shell','Side Access Doors',M,'측면 패널 이음과 손잡이를 반영했습니다. 반대쪽 상세는 근사입니다.','V-SIDE'),
  entry('v-window','v-side','Inspection Window',O,'실물의 오른쪽 앞부분에서 보이는 세로로 긴 어두운 창입니다.','V-200','V-SIDE'),
  entry('v-rear','v-shell','Rear Service Panels',M,'맞물리는 넓은 패널, 하부 서비스 해치의 상대 관계를 반영했습니다. 세부 연결은 추정입니다.','V-SIDE'),
  entry('v-base','v-shell','Plinth and Leveling Feet',M,'하단의 좁은 틈과 받침을 시각화했습니다. 정확한 위치와 개수는 추정입니다.','V-200','V-SIDE'),
  entry('v-tower','v-shell','Signal Beacon',O,'왼쪽 기둥 위의 얇은 표시등과 브래킷입니다.','V-200'),
  entry('v-load','verity','Cassette Loading Station',O,'연속된 어두운 데크 위에 네 개의 로딩 개구부가 나란히 있습니다.','V-200','V-FRONT'),
  entry('v-shelf','v-load','Continuous Loading Deck',O,'전면의 긴 데크와 끝부분 가드, 하부 흰색 전면판을 반영했습니다.','V-200','V-FRONT'),
  ...letters.map(l=>entry('v-port-'+l.toLowerCase(),'v-load','Cassette Position '+l,O,'로딩 개구부, 지지 트레이와 위쪽 표시부를 분리했습니다. 문자 표기는 뷰어의 위치 구분입니다.','V-FRONT','V-200')),
  entry('v-cassette','v-port-a','Open Wafer Cassette',M,'GTi 시연에서 보이는 검은 카세트와 내부의 수평 웨이퍼 슬롯입니다. 슬롯 개수와 피치는 근사입니다.','V-TRANSFER','V-FRONT'),
  entry('v-console','verity','Operator Workstation',O,'본체 앞쪽의 독립 조작대에 모니터와 돌출 키보드 선반이 있습니다. 설치 위치는 이동 가능한 배치 예시입니다.','V-CONSOLE','V-200'),
  entry('v-monitor','v-console','Display and Keyboard Tray',O,'측면 지지면 위 모니터와 평판 키보드, 포인팅 장치를 재현했습니다.','V-CONSOLE'),
  entry('v-transfer','verity','Wafer Handling Module',M,'웨이퍼가 슬롯에서 나와 기둥형 로봇과 측정부 개구부를 거칩니다. 좌표와 타이밍은 개념입니다.','V-TRANSFER','V-RETURN'),
  entry('v-robot','v-transfer','Wafer Transfer Robot',M,'수직 원통형 베이스와 평판형 구동 링크가 영상에 보입니다. 축 길이와 각도는 근사입니다.','V-TRANSFER'),
  entry('v-arm','v-robot','Articulated Transfer Arm',M,'평평하고 둥근 끝단을 가진 링크를 시연 영상에서 관찰했습니다.','V-TRANSFER'),
  entry('v-blade','v-robot','Wafer Blade',M,'카세트 슬롯에서 웨이퍼를 꺼내는 평판 지지부의 개념 형상입니다.','V-TRANSFER'),
  entry('v-wafer','v-transfer','200 mm Wafer',M,'해당 판매 구성의 지름을 적용했습니다. 두께와 표시된 경로는 시각화 값입니다.','V-200','V-TRANSFER'),
  entry('v-slit','v-transfer','Chamber Transfer Slot',M,'시연 영상에서 긴 슬롯을 통해 웨이퍼가 이동합니다. 내부 밸브와 진공 시퀀스는 미확인입니다.','V-TRANSFER','V-RETURN'),
  entry('v-metrology','verity','CD Metrology Module',M,'CD 측정 기능과 개방 장비의 프레임·하우징 외형을 적용했습니다.','V-OEM','V-BAY'),
  entry('v-housing','v-metrology','Measurement Housing',M,'개방 사진에서 보이는 넓은 금속 하우징과 볼트 체결된 원형 인터페이스를 표현했습니다.','V-BAY'),
  entry('v-flange','v-housing','Flanged Access Port',O,'하우징 측면의 둥근 어두운 커버와 테두리 볼트를 반영했습니다. 기능은 미확인입니다.','V-BAY'),
  entry('v-column','v-metrology','Electron Column',I,'CD-SEM의 빔과 측정 위치 관계를 나타낸 단순화 형상입니다. 2세대 컬럼 내부·정밀 외형은 미확인입니다.','V-OEM','V-BAY'),
  entry('v-stage','v-metrology','Wafer Stage and Chuck',I,'측정 위치, 이동 가이드와 지지면을 표현한 개념 모델입니다. 실제 스트로크와 척 구조는 미확인입니다.','V-OEM','V-RETURN'),
  entry('v-services','verity','Service Bay',M,'열린 서비스 구획의 다층 구조와 하부 케이블 묶음을 표현했습니다.','V-SIDE','V-CABLE'),
  entry('v-chain','v-services','Cable Carrier',M,'GTi 개방 사진에서 보이는 반복 링크와 굽은 케이블 체인을 근사했습니다.','V-CABLE'),
  entry('v-lines','v-services','Utility Harnesses',M,'후면 하부 배선과 구획 안의 호스 묶음을 재현했습니다. 종단은 추정입니다.','V-SIDE','V-CABLE'),
  entry('v-frame','v-services','Service Frame',M,'계측부와 서비스 모듈을 받치는 수직 프레임과 단을 구성했습니다.','V-CABLE','V-BAY'),
];
export const verityInteriorRoots=['v-transfer','v-metrology','v-services'];
export const verityExteriorShellParts=['v-shell','v-face','v-side','v-window','v-rear','v-tower','v-cassette'];
export const verityHotspots:{id:string;anchor:Point}[]=[
  {id:'v-load',anchor:[-.38,.88,1.34]}, {id:'v-metrology',anchor:[.47,2.22,-.48]},
  {id:'v-window',anchor:[1.04,1.47,.75]}, {id:'v-console',anchor:[-1.54,1.54,1.22]},
];
export const verityStages=['카세트 위치','픽업','슬롯 통과','CD 측정','복귀'];
export const verityStageStarts=[0,.15,.35,.54,.69];
const path:Point[]=[[-.705,1.00,1.16],[-.705,1.00,.58],[-.24,1.00,.09],[.16,1.00,-.51],[.16,1.00,-.51],[-.24,1.00,.09],[-.705,1.00,.58],[-.705,1.00,1.16]];
const times=[0,.15,.35,.54,.69,.82,.92,1];
export function verityTransferPose(progress:number) {
  const t=T.MathUtils.clamp(progress,0,1);
  const k=times.findIndex(x=>x>=t);
  if(k<=0)return new T.Vector3(...path[0]);
  return new T.Vector3(...path[k-1]).lerp(new T.Vector3(...path[k]),T.MathUtils.smoothstep(t,times[k-1],times[k]));
}

export function createVerity(){
  const root=new T.Group();
  root.name='Applied Materials VeritySEM II';
  const [shell,fixed,interior,concept]=['Exterior Shell','Exterior Details','Interior Assemblies','Concept Motion'].map(label=>{
    const layer=new T.Group();layer.name=label;root.add(layer);return layer;
  });
  function group(parent:T.Group,id:string,x=0,y=0,z=0){
    const g=new T.Group(); g.name=id;g.userData.componentId=id;g.position.set(x,y,z);parent.add(g);return g;
  }
  function metal(hex:number,m=.12,r=.45){return new T.MeshStandardMaterial({color:hex,metalness:m,roughness:r});}
  const white=metal(0xe5e4df), porcelain=metal(0xf2f1ed), shadow=metal(0x262829), alloy=metal(0xb4b6b3,.62,.34),
    band=metal(0x484d50,.38), silver=metal(0xc4c5c2,.45,.36), glass=metal(0x303436,.36,.15), silicon=metal(0x888a90,.76,.22);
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
  box(base,[2.03,.11,2.22],[0,.15,-.11],band,.016);
  for(const x of [-.88,.88])for(const z of [-1.02,.86]){cyl(base,.064,.056,[x,.042,z],shadow);cyl(base,.030,.085,[x,.106,z],alloy);}
  const fascia=group(outer,'v-face');
  box(fascia,[2.04,.08,.65],[0,2.34,.63],white,.013);
  box(fascia,[2.03,.87,.069],[0,1.89,.923],white,.008);
  box(fascia,[1.76,.108,.012],[.12,2.17,.963],band,.008);
  box(fascia,[2.02,.084,.124],[0,1.439,.954],porcelain,.007);
  box(fascia,[2.00,.063,.06],[0,1.376,.915],alloy);
  for(const x of [-1.001,1.001])box(fascia,[.043,2.09,.074],[x,1.27,.958],white,.006);
  const sides=group(outer,'v-side');
  box(sides,[2.025,.053,1.59],[0,2.23,-.46],white,.009);
  for(const x of [-1.006,1.006]) {
    const s=Math.sign(x);
    box(sides,[.050,2.09,1.32],[x,1.183,-.548],white,.008);
    box(sides,[.050,2.11,.805],[x,1.225,.52],porcelain,.008);
    for(const [y,z] of [[1.2,-.84],[.54,-.11],[.96,.43]])box(sides,[.015,.095,.024],[x+s*.031,y,z],band,.003);
  }
  const window=group(sides,'v-window');
  box(window,[.016,.81,.262],[1.041,1.55,.686],alloy,.006);
  box(window,[.013,.773,.23],[1.054,1.55,.686],glass,.005);
  const rear=group(outer,'v-rear');
  for(const x of [-.499,.499]){
    box(rear,[.988,2.04,.042],[x,1.18,-1.229],white,.009);
    box(rear,[.037,.12,.014],[x+.33,1.34,-1.261],band,.003);
  }
  box(rear,[.65,.33,.029],[-.49,.49,-1.264],silver,.006);
  for(let i=0;i<13;i++)box(rear,[.023,.21,.011],[-.75+i*.043,.49,-1.285],band);
  const tower=group(outer,'v-tower',-.96,2.23,.91);
  cyl(tower,.022,.18,[0,.053,0],alloy);
  for(const [i,mat] of [silver,band,alloy,shadow].entries())cyl(tower,.041,.041,[0,.164+i*.045,0],mat);

  const loader=group(fixed,'v-load');
  const shelf=group(loader,'v-shelf');
  box(shelf,[1.98,.575,.16],[0,.501,.880],white,.013);
  box(shelf,[2.01,.09,.441],[0,.762,1.059],shadow,.010);
  box(shelf,[1.995,.108,.031],[0,.721,1.274],white,.006);
  for(const x of [-.984,.984])box(shelf,[.045,.16,.423],[x,.807,1.064],band,.006);
  for(const [i,l] of letters.entries()){
    const x=-.705+i*.47;
    const port=group(loader,'v-port-'+l.toLowerCase(),x,0,.915);
    for(const s of [-1,1])box(port,[.047,.423,.075],[s*.21,1.091,0],white,.005);
    box(port,[.455,.079,.075],[0,1.322,0],white,.005);
    box(port,[.360,.046,.015],[0,1.324,.046],band,.004);
    for(let j=0;j<4;j++)cyl(port,.009,.008,[-.115+j*.072,1.323,.060],j%2?alloy:shadow,[Math.PI/2,0,0]);
    box(port,[.443,.079,.08],[0,.861,0],white,.006);
    box(port,[.398,.032,.348],[0,.825,.167],band,.006);
    for(const s of [-1,1])box(port,[.025,.014,.23],[s*.14,.848,.174],shadow,.003);
  }
  const cassette=group(shell,'v-cassette',-.705,0,1.16);
  box(cassette,[.30,.024,.277],[0,.860,0],shadow,.006);
  for(const x of [-.132,.132]){
    box(cassette,[.028,.276,.25],[x,1.006,0],shadow,.007);
    for(let j=0;j<12;j++)box(cassette,[.026,.006,.195],[x*.86,.882+j*.019,0],alloy);
  }
  box(cassette,[.287,.024,.26],[0,1.153,0],band,.005);
  const console=group(fixed,'v-console',-1.49,0,.63);
  box(console,[.47,.068,.48],[0,.105,0],band,.008);
  box(console,[.42,.89,.384],[0,.573,0],white,.013);
  for(let j=0;j<8;j++)box(console,[.21,.014,.011],[0,.36+j*.032,.197],band);
  box(console,[.48,.26,.40],[0,1.144,0],porcelain,.011);
  const controls=group(console,'v-monitor');
  box(controls,[.63,.045,.45],[0,1.015,.24],white,.012);
  box(controls,[.338,.018,.14],[-.055,1.045,.285],alloy,.006);
  box(controls,[.091,.016,.11],[.214,1.043,.277],shadow,.005);
  box(controls,[.071,.14,.064],[0,1.349,0],band,.004);
  box(controls,[.54,.308,.053],[0,1.55,0],band,.008);
  box(controls,[.498,.267,.012],[0,1.55,.033],glass,.004);

  const transfer=group(interior,'v-transfer');
  const slit=group(transfer,'v-slit',-.24,1,.09);
  for(const x of [-.22,.22])box(slit,[.059,.24,.095],[x,0,0],silver,.008);
  for(const y of [-.084,.084])box(slit,[.415,.066,.095],[0,y,0],silver,.006);
  const metrology=group(interior,'v-metrology',.16,0,-.51);
  const housing=group(metrology,'v-housing');
  box(housing,[1.17,.456,.72],[0,.701,0],alloy,.028);
  box(housing,[1.22,.033,.75],[0,.936,0],silver,.009);
  const flange=group(housing,'v-flange');
  cyl(flange,.170,.031,[.27,.706,.372],silver,[Math.PI/2,0,0]);
  cyl(flange,.136,.036,[.27,.706,.379],glass,[Math.PI/2,0,0]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(flange,.009,.02,[.27+.151*Math.cos(a),.706+.151*Math.sin(a),.396],band,[Math.PI/2,0,0]);}
  const column=group(metrology,'v-column');
  for(const [r,h,y] of [[.058,.13,1.205],[.101,.195,1.353],[.14,.16,1.527],[.117,.174,1.694],[.086,.18,1.859]])cyl(column,r,h,[0,y,0],silver);
  for(const y of [1.267,1.446,1.61,1.783])cyl(column,.143,.021,[0,y,0],band);
  box(column,[.094,.385,.132],[.206,1.53,0],alloy,.006);
  const stage=group(metrology,'v-stage');
  for(const x of [-.212,.212])box(stage,[.046,.026,.425],[x,.963,0],shadow);
  box(stage,[.408,.018,.335],[0,.978,0],band,.009);
  cyl(stage,.114,.012,[0,.991,0],silver);
  const services=group(interior,'v-services');
  const frame=group(services,'v-frame');
  for(const x of [-.87,.87])for(const z of [-1,.56])box(frame,[.050,1.76,.053],[x,1.026,z],alloy);
  for(const y of [.37,1.11,1.90])for(const x of [-.87,.87])box(frame,[.055,.041,1.59],[x,y,-.22],band);
  for(const y of [.37,1.90])box(frame,[1.79,.058,.060],[0,y,-1],alloy);
  const chain=group(services,'v-chain');
  for(let i=0;i<16;i++){
    const a=i/15*Math.PI;
    const link=box(chain,[.118,.046,.079],[-.62,1.03+.25*Math.sin(a),-.47+.36*Math.cos(a)],shadow,.006);
    link.rotation.x=a-Math.PI/2;
  }
  const harness=group(services,'v-lines');
  for(let i=0;i<7;i++){
    const x=.37+i*.056;
    hose(harness,[[x,.61,-.84],[x+.08,.56,-1],[x+.1,.30,-1.08],[x+.09,.225,-.8],[x-.05,.36,-.72]],.009,i%2?shadow:alloy);
  }
  const robot=group(concept,'v-robot');
  const pivot=new T.Vector3(-.34,.948,.48);
  cyl(robot,.135,.070,[pivot.x,.663,pivot.z],band);cyl(robot,.069,.254,[pivot.x,.824,pivot.z],alloy);
  const arm=group(robot,'v-arm');
  const linkA=box(arm,[.090,.031,1],[0,0,0],silver,.009);
  const linkB=box(arm,[.083,.027,1],[0,0,0],alloy,.009);
  const joint=cyl(arm,.055,.037,[0,0,0],band);
  const blade=group(robot,'v-blade');
  box(blade,[.113,.009,.151],[0,0,-.030],silver,.004);
  const wafer=group(concept,'v-wafer');
  cyl(wafer,.1,.002,[0,0,0],silicon);
  function link(mesh:T.Mesh,start:T.Vector3,end:T.Vector3){
    mesh.position.copy(start).lerp(end,.5);mesh.scale.z=start.distanceTo(end);mesh.rotation.y=Math.atan2(end.x-start.x,end.z-start.z);
  }
  function setProgress(value:number){
    const pos=verityTransferPose(value);
    wafer.position.copy(pos);
    blade.position.copy(pos).y-=.010;
    const start=pivot.clone().setY(pos.y-.052), tip=pos.clone().setY(start.y);
    const delta=tip.clone().sub(start), d=delta.length();
    const elbow=start.clone().lerp(tip,.5);
    if(d>.0001)elbow.addScaledVector(new T.Vector3(-delta.z,0,delta.x),Math.sqrt(Math.max(0,.61*.61-d*d/4))/d);
    link(linkA,start,elbow);link(linkB,elbow,tip);joint.position.copy(elbow);blade.rotation.y=linkB.rotation.y;
  }
  setProgress(0);
  return {root,shell,fixed,interior,concept,setProgress};
}
