import * as T from 'three';
import { addColumnCollar, addEfemEnclosure, addEtuDriveHousing, addLoadLockDetails, addTransferBridge, addVacuumTransferArm, addWaferArm, createHandoffPath, dockingDoorOpening, gateDistance } from './transfer-detail.ts';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type XYZ = [number, number, number];
export const waferDiameter = .3;
export type CgPresentation = 'installed' | 'loaded';
function finish(color: number, metalness = 0.05, roughness = 0.52) {
  const gray = Math.round((color >> 16) * .213 + ((color >> 8) & 255) * .715 + (color & 255) * .072);
  return new T.MeshStandardMaterial({ color: gray * 0x010101, metalness, roughness });
}
export const transferStages = ['도킹 위치', 'ETU 이송', 'Load Lock', '격리', 'ITU 이송', '측정 위치', '복귀'] as const;
const cgHandoff=createHandoffPath([-.77,1.02,1.39],[-.35,1.02,.38],[.37,1.02,-.38]);
export const transferPose=cgHandoff.pose;
export const transferStatus=cgHandoff.status;

export function createMachine() {
  const root = new T.Group();
  root.name = 'Hitachi CG6300';
  const shell = new T.Group(), fixed = new T.Group(), interior = new T.Group(), concept = new T.Group();
  shell.name = 'Exterior Shell'; fixed.name = 'Exterior Details'; interior.name = 'Interior Assemblies';
  concept.name = 'Concept Motion';
  root.add(shell, fixed, interior, concept);

  const m = {
    ivory: finish(0xd9d7ca), port: finish(0xf3f1e9), panel: finish(0xc9c8be),
    steel: finish(0x9da4a5, 0.59, 0.34), gray: finish(0x68747b, 0.42),
    base: finish(0x596d77, 0.35), dark: finish(0x202a30), black: finish(0x11171a),
    mesh: finish(0x78888c, 0.38), glass: finish(0x253238, 0.25, 0.27),
    green: finish(0x76a870), amber: finish(0xffb347), red: finish(0xc13b32),
    blue: finish(0x3a77ad), pcb: finish(0x264f48), copper: finish(0xb6965c, 0.62),
    cyan: finish(0x6cc7dc, 0.55, 0.27), screen: finish(0x344b57, 0.1, 0.3),
  };
  function group(parent: T.Group, id: string, x=0, y=0, z=0) {
    const g = new T.Group(); g.name = id; g.userData.componentId = id; g.position.set(x,y,z); parent.add(g); return g;
  }
  function add(parent: T.Group, geometry: T.BufferGeometry, material: T.Material, p: XYZ, rot?: XYZ) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...p); if (rot) mesh.rotation.set(...rot);
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  function box(g: T.Group, s: XYZ, p: XYZ, mat: T.Material, radius = 0) {
    return add(g, radius ? new RoundedBoxGeometry(...s, 2, radius) : new T.BoxGeometry(...s), mat, p);
  }
  function cyl(g: T.Group, radius: number, height: number, p: XYZ, mat: T.Material, rot?: XYZ) {
    return add(g, new T.CylinderGeometry(radius,radius,height,28),mat,p,rot);
  }
  function hose(g: T.Group, coords: XYZ[], mat: T.Material, radius = 0.011) {
    const curve = new T.CatmullRomCurve3(coords.map((p)=>new T.Vector3(...p)));
    add(g,new T.TubeGeometry(curve,22,radius,7,false),mat,[0,0,0]);
  }
  // Real relief at modest mesh cost. Reuse for parallel ribs, rack grilles and keyboard rows.
  function repeatBoxes(g:T.Group, size:XYZ, centers:XYZ[], material:T.Material) {
    const positions:number[]=[], normals:number[]=[];
    const unit=new T.BoxGeometry(...size).toNonIndexed();
    const p=unit.getAttribute('position'), n=unit.getAttribute('normal');
    for(const [x,y,z] of centers) {
      for(let i=0;i<p.count;i++) {
        positions.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
        normals.push(n.getX(i),n.getY(i),n.getZ(i));
      }
    }
    unit.dispose();
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    return add(g,geometry,material,[0,0,0]);
  }
  const lid = group(shell,'enclosure');
  const frame = group(fixed,'enclosure');
  box(frame,[2.45,.10,2.76],[0,.14,.04],m.base,.015);
  box(frame,[2.42,.06,2.66],[0,.21,.02],m.dark);
  const sill=group(frame,'load-port-base');
  box(sill,[2.46,.071,.085],[0,.148,1.60],m.steel,.009);
  for(const x of [-1.19,1.19]) {
    box(sill,[.085,.073,.49],[x,.148,1.38],m.steel,.007);
    for(const z of [1.24,1.53]) cyl(sill,.012,.005,[x,.187,z],m.gray);
  }
  for(const x of [-1.07,1.07]) for(const z of [-1.18,1.23]) {
    cyl(frame,.07,.09,[x,.07,z],m.dark);
    cyl(frame,.033,.065,[x,.116,z],m.steel);
  }
  box(lid,[2.42,.065,2.38],[0,2.26,-.14],m.panel,.013);
  for (const x of [-1.19,1.19]) {
    box(lid,[.065,2.04,.09],[x,1.23,.98],m.gray,.012);
    box(lid,[.065,2.04,.09],[x,1.23,-1.29],m.gray,.012);
  }
  const sides=group(shell,'side-panels');
  for (const x of [-1.194,1.194]) {
    for (const [index,z] of [-1.014,-.448,.118].entries()) {
      const s=Math.sign(x);
      const latch=z+(index===0?.18:-.18);
      box(sides,[.053,1.99,.558],[x,1.23,z],m.ivory,.011);
      box(sides,[.009,.128,.080],[x+s*.029,1.23,latch],m.steel,.005);
      box(sides,[.008,.095,.049],[x+s*.035,1.23,latch],m.dark,.005);
      box(sides,[.011,.068,.011],[x+s*.041,1.23,latch+.010],m.gray,.003);
      for(const y of [.30,2.14]) cyl(sides,.008,.007,[x+s*.030,y,z-.235],m.steel,[0,0,Math.PI/2]);
    }
  }
  const serviceCover=group(shell,'transfer-side-cover');
  for(const x of [-1.199,1.199]) {
    const side=Math.sign(x);
    box(serviceCover,[.053,1.99,.574],[x,1.23,.695],m.steel,.011);
    box(serviceCover,[.023,.32,.278],[x+side*.031,1.04,.695],m.gray,.008);
    box(serviceCover,[.019,.268,.225],[x+side*.042,1.04,.695],m.glass,.008);
    box(serviceCover,[.029,.119,.066],[x+side*.038,.78,.40],m.gray,.006);
    box(serviceCover,[.015,.071,.027],[x+side*.056,.78,.40],m.dark,.004);
    for(let j=0;j<7;j++) box(serviceCover,[.012,.012,.044],[x+side*.031,.32,.40+j*.067],m.dark,.002);
  }
  const back = group(shell,'service-panel',0,0,-1.34);
  box(back,[2.37,2.02,.04],[0,1.23,0],m.panel);
  box(back,[.86,1.50,.17],[-.69,1.48,-.074],m.ivory,.024);
  box(back,[.82,1.32,.035],[.65,1.51,-.039],m.dark,.009);
  box(back,[.77,1.26,.045],[.65,1.51,-.052],m.ivory,.01);
  for (const x of [.43,.86]) {
    box(back,[.14,.054,.012],[x,1.10,-.08],m.steel,.009);
    box(back,[.104,.018,.014],[x,1.10,-.089],m.dark,.004);
  }
  box(back,[.78,.25,.05],[.65,.55,-.04],m.ivory,.012);
  for(let i=0;i<10;i++) box(back,[.019,.065,.009],[.39+i*.048,.51,-.071],m.dark);

  const fascia=group(shell,'front-mesh',0,0,.99);
  box(fascia,[2.40,.33,.055],[0,1.494,.001],m.steel,.007);
  box(fascia,[2.40,.078,.055],[0,2.199,.001],m.steel,.007);
  box(fascia,[.135,.565,.055],[0,1.89,.001],m.steel);
  for(const x of [-1.144,1.144])box(fascia,[.108,.565,.055],[x,1.89,.001],m.steel);
  for (const x of [-.57,.57]) {
    box(fascia,[1.04,.59,.024],[x,1.87,-.112],m.dark,.012);
    box(fascia,[.67,.15,.093],[x+.07,1.693,-.050],m.gray,.008);
    box(fascia,[.29,.33,.070],[x-.17,1.90,-.063],m.gray,.008);
    const wires:number[]=[];
    for(const slope of [-1,1]) for(let j=-22;j<=22;j++) {
      const b=j*.026;
      const lo=Math.max(-.50, Math.min((-.276-b)/slope,(.276-b)/slope));
      const hi=Math.min(.50, Math.max((-.276-b)/slope,(.276-b)/slope));
      if(lo<hi) wires.push(x+lo,1.87+slope*lo+b,.049,x+hi,1.87+slope*hi+b,.049);
    }
    const grid=new T.BufferGeometry(); grid.setAttribute('position',new T.Float32BufferAttribute(wires,3));
    const line=new T.LineSegments(grid,new T.LineBasicMaterial({color:0x777777})); fascia.add(line);
  }
  box(fascia,[2.4,.045,.065],[0,1.34,.022],m.gray);

  const smoothFascia=group(shell,'upper-fascia',0,0,.99);
  box(smoothFascia,[2.40,.91,.071],[0,1.776,.015],m.panel,.012);
  for(const x of [-1.14,1.14]) for(const y of [1.39,2.16]) cyl(smoothFascia,.009,.008,[x,y,.055],m.gray,[Math.PI/2,0,0]);
  const beacon=group(shell,'roof-beacon',1.04,2.292,.72);
  cyl(beacon,.063,.031,[0,.016,0],m.gray);
  cyl(beacon,.049,.042,[0,.05,0],m.dark);
  const lens=add(beacon,new T.SphereGeometry(.049,18,10,0,Math.PI*2,0,Math.PI/2),m.gray,[0,.067,0]);
  lens.scale.y=1.27;
  const carriers=new T.Group();
  carriers.name='Docked Carriers';
  shell.add(carriers);
  const bank=group(fixed,'load-port-assembly');
  let movingDoor: T.Group | undefined;
  for(const [index,x] of [-.77,0,.77].entries()) {
    const id='load-port-'+['a','b','c'][index];
    const port=group(bank,id,x,0,1.05);
    const pedestal=group(port,id+'-pedestal');
    box(pedestal,[.695,.724,.48],[0,.561,.195],m.port,.018);
    box(pedestal,[.64,.626,.026],[0,.559,.447],m.port,.009);
    box(pedestal,[.048,.06,.014],[0,.37,.474],m.black,.006);
    repeatBoxes(pedestal,[.009,.114,.008],Array.from({length:25},(_,i)=>[-.276+i*.023,.276,.463]),m.dark);
    const door=group(port,id+'-door');
    box(door,[.70,.109,.15],[0,1.395,.005],m.port,.012);
    box(door,[.70,.050,.15],[0,.916,.005],m.port,.007);
    for (const side of [-1,1])box(door,[.066,.43,.15],[side*.317,1.151,.005],m.port,.009);
    const plate = new T.Group();
    door.add(plate);
    if(index===0)movingDoor=plate;
    box(plate,[.581,.427,.026],[0,1.135,.091],m.gray,.015);
    box(plate,[.552,.398,.035],[0,1.135,.108],m.steel,.014);
    for(const [dx,dy] of [[-.16,.117],[.16,-.116]]) {
      cyl(plate,.042,.019,[dx,1.135+dy,.135],m.dark,[Math.PI/2,0,0]);
      cyl(plate,.014,.009,[dx,1.135+dy,.148],m.gray,[Math.PI/2,0,0]);
    }
    for(const dx of [-.291,.291]) box(door,[.04,.034,.023],[dx,1.13,.122],m.ivory,.004);
    const strip=group(port,id+'-status');
    box(strip,[.50,.050,.014],[0,1.383,.088],m.gray,.003);
    for(let j=0;j<9;j++) cyl(strip,.009,.012,[-.195+j*.048,1.383,.101],[m.red,m.green,m.amber,m.black][j%4],[Math.PI/2,0,0]);
    const tray=group(port,id+'-tray');
    box(tray,[.709,.097,.544],[0,.933,.239],m.port,.014);
    box(tray,[.526,.018,.375],[0,.986,.243],m.steel,.008);
    for(const xOn of [-.212,.212]) box(tray,[.031,.024,.29],[xOn,1.002,.243],m.gray,.003);
    for(const xOn of [-.192,.192]) cyl(tray,.015,.022,[xOn,1.006,.255],m.dark);
    box(tray,[.24,.036,.067],[0,.976,.491],m.dark,.005);
    for(const side of [-1,1]) {
      box(tray,[.033,.034,.265],[side*.242,1.004,.23],m.steel,.006);
      cyl(tray,.020,.023,[side*.18,.889,.465],m.dark,[Math.PI/2,0,0]);
    }
    const pod=group(carriers,'foup-'+['a','b','c'][index],x,1.012,1.31);
    box(pod,[.524,.032,.408],[0,.016,0],m.black,.018);
    box(pod,[.506,.355,.375],[0,.200,0],m.glass,.036);
    box(pod,[.507,.042,.375],[0,.371,0],m.dark,.015);
    box(pod,[.453,.302,.032],[0,.204,-.184],m.gray,.018);
    box(pod,[.134,.020,.090],[0,.401,0],m.steel,.008);
    box(pod,[.203,.012,.117],[0,.416,0],m.dark,.008);
    for(const side of [-1,1]) {
      repeatBoxes(pod,[.013,.012,.237],Array.from({length:11},(_,i)=>[side*.252,.074+i*.023,.021]),m.gray);
      box(pod,[.021,.150,.059],[side*.27,.21,.02],m.dark,.008);
    }
    box(pod,[.399,.281,.012],[0,.201,.190],m.dark,.024);
    repeatBoxes(pod,[.014,.240,.009],Array.from({length:6},(_,i)=>[-.155+i*.062,.200,.201]),m.glass);
  }
  const setPresentation=(presentation:CgPresentation)=>{
    const loaded=presentation==='loaded';
    carriers.visible=loaded;
    smoothFascia.visible=loaded;
    fascia.visible=!loaded;
    beacon.visible=!loaded;
    stackLight.visible=!loaded;
  };
  const tower=group(shell,'signal-tower',1.125,0,1.087);
  box(tower,[.136,.258,.106],[0,1.680,-.057],m.gray,.008);
  const stackLight=new T.Group();
  tower.add(stackLight);
  box(stackLight,[.124,.40,.082],[0,1.88,0],m.gray,.007);
  for(const [i,color] of [m.panel,m.blue,m.green,m.amber,m.red].entries()) cyl(stackLight,.046,.057,[0,1.75+i*.060,.047],color);
  cyl(stackLight,.047,.018,[0,2.03,.047],m.port);
  cyl(tower,.067,.020,[0,1.488,.061],m.amber,[Math.PI/2,0,0]);
  cyl(tower,.038,.028,[0,1.488,.080],m.red,[Math.PI/2,0,0]);

  const console=group(fixed,'operator-console',-1.68,0,1.00);
  cyl(console,.034,1.54,[0,.86,0],m.steel);
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2+.4;
    const leg=box(console,[.055,.035,.38],[Math.sin(a)*.145,.073,Math.cos(a)*.145],m.steel,.008);
    leg.rotation.y=a; cyl(console,.041,.046,[Math.sin(a)*.31,.041,Math.cos(a)*.31],m.dark,[0,0,Math.PI/2]);
  }
  box(console,[.52,.035,.26],[0,1.09,.14],m.ivory,.012);
  box(console,[.31,.013,.11],[0,1.115,.14],m.gray,.006);
  repeatBoxes(console,[.012,.005,.013],Array.from({length:54},(_,i)=>[-.133+(i%14)*.020,1.122,.104+Math.floor(i/14)*.022]),m.steel);
  box(console,[.06,.021,.089],[.201,1.123,.15],m.dark,.012);
  box(console,[.149,.31,.077],[-.067,.663,-.058],m.steel,.012);
  hose(console,[[.01,1.52,.019],[-.11,1.31,-.10],[-.11,1.14,-.11],[-.057,.80,-.092]],m.dark,.009);
  box(console,[.50,.315,.054],[0,1.54,.059],m.dark,.014);
  box(console,[.46,.272,.013],[0,1.54,.093],m.screen,.006);
  for(let i=0;i<4;i++) box(console,[.36,.013,.002],[0,1.465+i*.047,.101],m.gray);

  const bay=group(interior,'process-bay');
  const metrologyFrame=group(bay,'metrology-frame');
  const chamberCradle=new T.Group();chamberCradle.name='Chamber Cradle';metrologyFrame.add(chamberCradle);
  for(const x of [-1.07,1.07])for(const z of [-1.15,.67]){
    box(chamberCradle,[.14,.055,.14],[x,.239,z],m.gray,.008);
    for(const dx of [-.037,.037])cyl(chamberCradle,.012,.016,[x+dx,.272,z],m.steel);
  }
  for(const z of [-.70,-.08]){
    box(chamberCradle,[2.05,.084,.113],[0,.568,z],m.steel,.009);
    for(const x of [.12,.62]){
      box(chamberCradle,[.125,.060,.108],[x,.615,z],m.gray,.010);
      cyl(chamberCradle,.041,.04,[x,.644,z],m.dark);
    }
  }
  box(metrologyFrame,[2.14,.065,1.92],[0,.61,-.25],m.steel,.012);
  for(const x of [-1.07,1.07]) for (const z of [-1.15,.67]) box(metrologyFrame,[.065,1.92,.065],[x,1.225,z],m.steel);
  for(const x of [-1.07,1.07]) box(metrologyFrame,[.067,.07,1.87],[x,2.15,-.24],m.gray);
  box(metrologyFrame,[1.68,.056,.72],[.03,1.12,-.85],m.gray,.012);
  for(const x of [-.85,.87]) box(metrologyFrame,[.045,.05,1.52],[x,.37,-.31],m.gray);
  const bridge=group(bay,'instrument-bridge',-.48,0,-.70);
  for(const x of [-.118,.118]) {
    cyl(bridge,.018,.581,[x,1.438,0],m.steel);
    cyl(bridge,.041,.036,[x,1.162,0],m.gray);
  }
  box(bridge,[.329,.063,.18],[0,1.74,0],m.steel,.007);
  box(bridge,[.21,.305,.15],[0,1.90,0],m.port,.009);
  hose(bridge,[[.097,1.88,0],[.21,1.80,-.014],[.24,1.53,-.085],[.34,1.19,-.13]],m.dark);
  const head=group(bay,'auxiliary-cylinder',-.60,0,-.21);
  box(head,[.28,.036,.40],[0,1.148,-.27],m.steel,.006);
  cyl(head,.147,.051,[0,1.180,0],m.gray);
  box(head,[.23,.036,.42],[0,1.147,-.035],m.steel,.007);
  for(const [radius,height,y] of [[.115,.23,1.32],[.146,.036,1.44],[.11,.09,1.49],[.14,.040,1.55],[.086,.051,1.59]]) cyl(head,radius,height,[0,y,0],m.steel);
  cyl(head,.065,.141,[-.13,1.34,0],m.gray,[0,0,Math.PI/2]);
  for(const x of [-.10,.10]) cyl(head,.009,.19,[x,1.33,.058],m.gray);
  hose(head,[[-.197,1.34,0],[-.26,1.34,.03],[-.29,1.20,.12],[-.21,1.13,.15]],m.dark,.017);
  const chamber=group(bay,'vacuum-chamber',.37,0,-.38);
  cyl(chamber,.40,.34,[0,.802,0],m.steel);
  const flanges=group(chamber,'chamber-flanges');
  for (const y of [.64,.948]) {
    cyl(flanges,.442,.042,[0,y,0],m.gray);
    for(let j=0;j<16;j++){const a=j*Math.PI/8;cyl(flanges,.016,.02,[Math.cos(a)*.417,y+.022,Math.sin(a)*.417],m.steel);}
  }
  const exhaust=group(chamber,'chamber-port');
  cyl(exhaust,.15,.16,[.448,.79,0],m.steel,[0,0,Math.PI/2]);
  cyl(exhaust,.20,.043,[.54,.79,0],m.gray,[0,0,Math.PI/2]);
  cyl(exhaust,.115,.015,[.568,.79,0],m.dark,[0,0,Math.PI/2]);
  const col=group(bay,'sem-column',.37,0,-.38);
  const stack=group(col,'column-stack');
  const saddle=new T.Group();saddle.name='Column Saddle';chamber.add(saddle);
  for(const x of [-.255,.255]){
    box(saddle,[.106,.198,.168],[x,1.053,0],m.gray,.008);
    box(saddle,[.122,.046,.208],[x,1.152,0],m.steel,.006);
  }
  for(const z of [-.089,.089])box(saddle,[.54,.052,.062],[0,1.159,z],m.steel,.007);
  addColumnCollar(saddle,.161,.057,.037,1.173);
  for(const [radius,h,y,mat] of [[.112,.27,1.305,m.steel],[.133,.23,1.55,m.copper],[.12,.255,1.79,m.steel],[.064,.20,2.015,m.dark]] as const) cyl(stack,radius,h,[0,y,0],mat);
  for(const y of [1.22,1.42,1.62,1.90]) {
    cyl(stack,.148,.034,[0,y,0],m.gray);
    for(let j=0;j<6;j++) {
      const a=j*Math.PI/3;
      cyl(stack,.010,.011,[Math.cos(a)*.136,y+.022,Math.sin(a)*.136],m.steel);
    }
  }
  const feedthroughs=group(col,'column-feedthroughs');
  box(feedthroughs,[.15,.59,.10],[.23,1.58,-.06],m.gray,.008);
  for(const y of [1.30,1.52,1.75]) {
    cyl(feedthroughs,.042,.18,[-.17,y,0],m.steel,[0,0,Math.PI/2]);
    hose(feedthroughs,[[-.24,y,0],[-.34,y,-.03],[-.53,y-.16,-.19],[-.52,1.14,-.39]],m.dark);
  }
  const stage=group(bay,'wafer-stage',.37,0,-.38);
  box(stage,[.48,.027,.43],[0,.975,0],m.dark,.012);
  const chuck=group(stage,'wafer-chuck');
  cyl(chuck,.163,.018,[0,.995,0],m.steel);
  cyl(chuck,.134,.008,[0,1.006,0],m.panel);
  const guides=group(stage,'stage-guides');
  for(const x of [-.27,.27]) {
    box(guides,[.045,.044,.47],[x,.979,0],m.steel,.003);
    for(const z of [-.144,.144])box(guides,[.109,.025,.074],[x*.87,.973,z],m.gray,.004);
  }

  const services=group(bay,'vacuum-services');
  const pump=group(services,'vacuum-pump',.58,0,-.93);
  box(pump,[.43,.052,.49],[0,.254,0],m.gray,.010);
  box(pump,[.39,.048,.46],[0,.29,0],m.gray,.009);
  box(pump,[.31,.19,.33],[0,.407,0],m.steel,.018);
  cyl(pump,.092,.24,[0,.412,.16],m.dark,[Math.PI/2,0,0]);
  for(let i=0;i<7;i++) box(pump,[.012,.111,.012],[-.068+i*.022,.412,.284],m.steel);
  hose(pump,[[0,.505,-.045],[.12,.60,-.06],[.43,.62,.19],[.45,.78,.48],[.36,.79,.55]],m.steel,.04);
  const valves=group(services,'valve-manifold',-.79,0,-.60);
  box(valves,[.44,.086,.13],[0,.65,0],m.steel,.006);
  for(const x of [-.17,-.06,.06,.17]) {
    cyl(valves,.032,.077,[x,.722,0],m.dark);
    hose(valves,[[x,.65,.066],[x,.63,.205],[x+.1,.51,.32],[x+.22,.46,.42]],m.steel);
  }
  const gauge=group(services,'vacuum-gauge',.86,.95,-.52);
  hose(gauge,[[0,-.072,0],[.038,-.101,.01],[.062,-.128,.057],[.061,-.154,.113]],m.steel,.024);
  cyl(gauge,.031,.18,[0,0,0],m.steel);
  cyl(gauge,.059,.051,[0,.092,0],m.gray);
  box(gauge,[.082,.067,.052],[0,.132,0],m.dark,.006);

  const handling=group(interior,'wafer-handling');
  const efem=group(handling,'efem');
  const deck=group(efem,'handling-deck');
  box(deck,[1.97,.055,.48],[-.07,.802,.63],m.steel,.012);
  addEfemEnclosure(efem,1.86,-.065,.829,.853,.424);
  const deckPedestal=new T.Group();deckPedestal.name='EFEM Pedestal';deck.add(deckPedestal);
  for(const x of [-.99,.86])for(const z of [.47,.77]){
    box(deckPedestal,[.067,.555,.070],[x,.509,z],m.gray,.007);
    box(deckPedestal,[.139,.035,.138],[x,.24,z],m.steel,.006);
    box(deckPedestal,[.15,.038,.137],[x,.779,z],m.gray,.005);
  }
  box(deckPedestal,[1.88,.060,.079],[-.065,.750,.41],m.gray,.006);
  for(const x of [-.99,.86]) {
    box(deck,[.056,.61,.44],[x,1.12,.62],m.gray,.008);
    box(deck,[.092,.12,.48],[x,.49,.64],m.steel);
  }
  const lock=group(handling,'load-lock',-.35,0,.38);
  lock.rotation.y=cgHandoff.yaw;
  const lockBody=group(lock,'load-lock-body');
  const inlet=group(lock,'load-lock-inlet',0,0,gateDistance);
  const outlet=group(lock,'load-lock-outlet',0,0,-gateDistance);
  const support=group(lock,'load-lock-lift');
  const setLoadLock=addLoadLockDetails(lockBody,inlet,outlet,support,1.02,'hitachi');
  box(lockBody,[.477,.071,.31],[0,.866,.054],m.steel,.009);
  addTransferBridge(lock,1.02,-.242,-.647);

  const cabinet=group(shell,'rear-cabinet',1.91,0,-.64);
  const cabinetShell=group(cabinet,'cabinet-enclosure');
  const cabinetFrame=group(fixed,'cabinet-enclosure',1.91,0,-.64);
  box(cabinetFrame,[.88,.13,.91],[0,.112,0],m.base,.014);
  box(cabinetFrame,[.87,.064,.89],[0,2.12,0],m.panel,.012);
  for(const x of [-.406,.406]) for(const z of [-.416,.416]) box(cabinetFrame,[.047,1.94,.047],[x,1.14,z],m.gray,.006);
  box(cabinetShell,[.045,1.91,.84],[-.417,1.14,0],m.panel,.011);
  box(cabinetShell,[.85,1.91,.044],[0,1.14,-.425],m.ivory,.011);
  box(cabinetShell,[.85,1.91,.047],[0,1.14,.432],m.ivory,.011);
  box(cabinetShell,[.045,1.91,.84],[.417,1.14,0],m.port,.011);
  for(const x of [-.422,.443]) box(cabinetShell,[.018,.23,.059],[x,1.19,.24],m.dark,.012);
  box(cabinetShell,[.56,.073,.019],[0,.37,.462],m.black,.006);
  for(let i=0;i<16;i++) box(cabinetShell,[.012,.038,.009],[-.25+i*.033,.37,.474],m.steel,.002);
  const rack=group(interior,'cabinet-rack',1.91,0,-.64);
  const connectors=group(interior,'cabinet-connectors',1.91,0,-.64);
  for(const x of [-.26,.26]) for(const z of [-.34,.34]) box(rack,[.039,1.65,.039],[x,1.19,z],m.steel);
  for(const [i,y] of [.40,.77,1.12,1.48,1.82].entries()) {
    box(rack,[.56,.035,.71],[0,y,0],m.gray);
    box(rack,[.43,.20,.51],[-.035,y+.123,-.02],i%2?m.gray:m.steel,.009);
    for(let j=0;j<6;j++) box(connectors,[.025,.043,.009],[-.20+j*.058,y+.135,.246],m.dark,.003);
    if(i%2) box(connectors,[.09,.16,.018],[.17,y+.121,.258],m.pcb,.002);
  }
  for(const x of [-.26,.26])for(const z of [-.34,.34]){
    box(rack,[.079,.211,.080],[x,.273,z],m.gray,.006);
    box(rack,[.12,.026,.114],[x,.174,z],m.steel,.005);
  }
  const cards=group(interior,'rack-card-cage',1.91,0,-.64);
  box(cards,[.48,.222,.035],[0,.55,.272],m.gray,.004);
  for(const [i,x] of [-.199,-.134,-.069,-.004,.061,.126,.191].entries()) {
    box(cards,[.059,.20,.011],[x,.55,.295],m.panel,.003);
    box(cards,[.032,.044,.015],[x,.51,.307],m.dark,.003);
    hose(cards,[[x,.51,.312],[x+.01,.43,.352],[-.112+i*.037,.28,.374],[-.24+i*.036,.28,.283],[-.24+i*.036,.40,.18]],i%2?m.gray:m.dark,.008);
  }
  const fans=group(interior,'cabinet-fans',1.91,0,-.64);
  box(fans,[.035,1.71,.62],[.348,1.16,-.031],m.panel,.008);
  for(const z of [-.333,.273])for(const y of [.44,1.89])box(fans,[.156,.048,.054],[.352,y,z],m.gray,.004);
  for(const [y,z] of [[1.885,-.16],[1.885,.105],[1.61,-.011],[1.355,-.011],[1.10,-.13],[.53,-.16],[.53,.105]]) {
    box(fans,[.021,.218,.218],[.376,y,z],m.gray,.007);
    cyl(fans,.094,.023,[.397,y,z],m.black,[0,0,Math.PI/2]);
    cyl(fans,.025,.023,[.415,y,z],m.steel,[0,0,Math.PI/2]);
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      const blade=box(fans,[.009,.019,.069],[.411,y+Math.cos(a)*.049,z+Math.sin(a)*.049],m.gray,.003);
      blade.rotation.x=a-1.08;
    }
  }
  box(fans,[.02,.16,.43],[.378,.771,-.03],m.dark,.005);
  const sockets=group(interior,'cabinet-door-sockets',1.91,0,-.64);
  box(sockets,[.021,.31,.177],[.375,1.058,.118],m.steel,.004);
  for(let i=0;i<16;i++) cyl(sockets,.013,.019,[.393,1.161-Math.floor(i/3)*.038,.074+(i%3)*.044],m.black,[0,0,Math.PI/2]);
  const umbilical=group(fixed,'utility-umbilical');
  box(umbilical,[.050,.156,.262],[1.18,.315,-.922],m.gray,.008);
  box(umbilical,[.068,.098,.236],[1.543,.212,-.94],m.gray,.008);
  for(let i=0;i<5;i++) {
    const z=-1.00+i*.041;
    hose(umbilical,[[1.19,.32,z],[1.31,.218,z],[1.43,.147,z-.02],[1.57,.21,z-.02]],i%2?m.gray:m.dark,.016);
  }
  const lines=group(interior,'service-lines');
  box(lines,[.089,.067,.389],[-.103,.734,.507],m.dark,.005);
  box(lines,[.102,.240,.104],[-.792,.343,.654],m.gray,.005);
  box(lines,[.069,.102,.397],[.744,.682,-.28],m.steel,.005);
  for(let i=0;i<10;i++){
    const delta=i*.04;
    hose(lines,[[.74,.69,-.46+delta],[.87,.65,.03+delta],[.60,.66,.25+delta],[.37,.68,.36+delta],[-.10,.73,.32+delta]], [m.blue,m.dark,m.red,m.steel][i%4], .009+i%3*.002);
    hose(lines,[[-.61,.54+delta*3,.01],[-.47,.53+delta*3,.25],[-.46,.42+delta,.52],[-.79,.34,.46+delta]],i%3===0?m.blue:m.dark,.01);
  }

  const etu=group(concept,'etu');
  addEtuDriveHousing(etu,-.10,.48,.829);
  const robot=group(etu,'wafer-transfer-robot');
  const robotBase=group(robot,'robot-base');
  const robotLinks=group(robot,'robot-links');
  const tool=group(robot,'end-effector');
  const setArm=addWaferArm(robotBase,robotLinks,tool,[-.10,.943,.48],.829,1,'cg6300i');
  const itu=group(concept,'itu',-.35,0,.38);
  itu.rotation.y=cgHandoff.yaw;
  const vacuumArm=group(itu,'vacuum-transfer-arm');
  const setVacuumArm=addVacuumTransferArm(vacuumArm,itu,1.02,cgHandoff.travel);
  const waferGroup=group(concept,'wafer');
  const outline=new T.Shape();
  for(let i=0;i<=100;i++){
    const a=i*Math.PI/50;
    const r=waferDiameter/2-(i===0||i===100?.006:0);
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(i===0)outline.moveTo(x,z);else outline.lineTo(x,z);
  }
  const disk=add(waferGroup,new T.ExtrudeGeometry(outline,{depth:.003,bevelEnabled:false}),m.cyan,[0,0,0],[-Math.PI/2,0,0]);
  disk.castShadow=false;
  function setProgress(p:number,reveal=true,demonstrating=true){
    const waferPosition=transferPose(p);
    waferGroup.position.copy(waferPosition);
    waferGroup.visible=demonstrating;
    setLoadLock(cgHandoff.localZ(waferPosition),p,reveal&&demonstrating);
    setArm(demonstrating?cgHandoff.atmosphericTarget(p):new T.Vector3(-.40,1.02,.727));
    setVacuumArm(cgHandoff.vacuumTarget(demonstrating?p:0));
    if(movingDoor){
      const open=dockingDoorOpening(p);
      movingDoor.position.y=reveal&&demonstrating?-.39*open:0;
      movingDoor.position.z=reveal&&demonstrating?-.15*open:0;
    }
  }
  setProgress(0);
  setPresentation('installed');
  return {root,shell,fixed,interior,concept,setProgress,setPresentation};
}
