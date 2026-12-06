import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Point = [number,number,number];
export const gateDistance=.215;
export const slotHalfWidth=.203;
export const slotHalfHeight=.047;

const steel=new T.MeshStandardMaterial({color:0xbdbebd,metalness:.63,roughness:.33});
const dark=new T.MeshStandardMaterial({color:0x414448,metalness:.36,roughness:.46});
const ceramic=new T.MeshStandardMaterial({color:0xcfd0c8,roughness:.49});
const seal=new T.MeshStandardMaterial({color:0x292b2d,roughness:.7});
const windowFinish=new T.MeshStandardMaterial({color:0x42494c,metalness:.35,roughness:.19});

function group(parent:T.Group,name:string) {
  const result=new T.Group();
  result.name=name;
  parent.add(result);
  return result;
}
function box(parent:T.Group,size:Point,position:Point,material=steel){
  const mesh=new T.Mesh(new RoundedBoxGeometry(...size,2,Math.min(...size,.03)*.28),material);
  mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
  return mesh;
}
function cylinder(parent:T.Group,r:number,height:number,position:Point,material=steel,horizontal=false){
  const mesh=new T.Mesh(new T.CylinderGeometry(r,r,height,24),material);
  mesh.position.set(...position);mesh.castShadow=true;
  if(horizontal)mesh.rotation.x=Math.PI/2;
  parent.add(mesh);
  return mesh;
}

const handoffTimes=[0,.14,.24,.35,.40,.46,.54,.69,.78,.87,.90,.94,.97,1];
export function createHandoffPath(dock:Point,center:Point,stage:Point){
  const lock=new T.Vector3(...center);
  const direction=lock.clone().sub(new T.Vector3(...stage)).setY(0).normalize();
  const approach=lock.clone().addScaledVector(direction,.45);
  const front=lock.clone().addScaledVector(direction,gateDistance);
  const rear=lock.clone().addScaledVector(direction,-gateDistance);
  const scan=new T.Vector3(...stage);
  const load=new T.Vector3(...dock);
  const stops=[load,approach,front,lock,lock,rear,scan,scan,rear,lock,lock,front,approach,load];
  return {
    yaw:Math.atan2(direction.x,direction.z),
    localZ:(position:T.Vector3)=>position.clone().sub(lock).dot(direction),
    pose(progress:number){
      const t=T.MathUtils.clamp(progress,0,1);
      const i=handoffTimes.findIndex(stop=>stop>=t);
      if(i<=0)return stops[0].clone();
      return stops[i-1].clone().lerp(stops[i],T.MathUtils.smoothstep(t,handoffTimes[i-1],handoffTimes[i]));
    },
    atmosphericTarget(progress:number){
      const parked=T.MathUtils.smoothstep(progress,.35,.40)*(1-T.MathUtils.smoothstep(progress,.87,.90));
      const handingOff=progress>=.35&&progress<=.90;
      return handingOff?lock.clone().lerp(approach,parked):this.pose(progress);
    },
  };
}

export function addTransferFlange(node:T.Group,height:number){
  const flange=group(node,'Chamber Slit Flange');
  const x=slotHalfWidth;
  for(const side of [-1,1]){
    box(flange,[.047,.175,.059],[side*(x+.0235),height,0]);
    box(flange,[2*x,.036,.059],[0,height+side*(slotHalfHeight+.018),0]);
    box(flange,[2*x,.009,.009],[0,height+side*(slotHalfHeight+.006),.034],seal);
    for(const offset of [-.155,-.075,.075,.155])
      cylinder(flange,.007,.012,[offset,height+side*.066,.034],dark,true);
  }
  return flange;
}

export function addLoadLockDetails(
  body:T.Group, inlet:T.Group, outlet:T.Group, shuttleParts:T.Group, height:number, style:'hitachi'|'semvision',
){
  const h=height;
  box(body,[.48,.044,.426],[0,h-.106,0]);
  for(const x of [-.226,.226]){
    box(body,[.043,.164,.426],[x,h-.013,0]);
    box(body,[.051,.017,.426],[x,h+.076,0],seal);
    for(const z of [-.16,-.08,0,.08,.16])cylinder(body,.008,.016,[x,h+.090,z],dark);
  }
  // A partial lid exposes the vacuum-side handoff in the assembly viewer.
  box(body,style==='hitachi'?[.118,.028,.385]:[.075,.032,.393],[-.173,h+.083,0]);
  const flangeX=style==='hitachi'?-.176:-.191;
  cylinder(body,.046,.016,[flangeX,h+.106,-.075]);
  cylinder(body,.035,.009,[flangeX,h+.118,-.075],windowFinish);
  const vacuumPort=group(body,'Vacuum Port');
  cylinder(vacuumPort,.031,.089,[.251,h-.031,-.119],steel,true);
  cylinder(vacuumPort,.042,.014,[.251,h-.031,-.17],dark,true);
  for(const z of [-.115,.121])box(body,[.058,.074,.072],[.207,h-.160,z],dark);

  function addGate(parent:T.Group,name:string){
    addTransferFlange(parent,h);
    const plate=group(parent,name);
    box(plate,[.426,.102,.013],[0,h,0],dark);
    box(plate,[.409,.085,.008],[0,h,.009],seal);
    box(parent,[.285,.090,.083],[0,h-.161,0],dark);
    for(const x of [-.079,.079])cylinder(parent,.011,.076,[x,h-.103,0]);
    return plate;
  }
  const outer=addGate(inlet,'Atmosphere Gate Plate');
  const inner=addGate(outlet,'Vacuum Gate Plate');

  const carriage=group(shuttleParts,'Linear Shuttle Carriage');
  const fork=group(shuttleParts,'Shuttle Wafer Fork');
  box(fork,[.157,.007,.039],[0,h-.017,.087],ceramic);
  for(const x of [-.066,.066]){
    box(fork,[.022,.008,.219],[x,h-.017,0],ceramic);
    for(const z of [-.078,.062])cylinder(fork,.010,.009,[x,h-.009,z],steel);
  }
  for(const x of [-.107,.107])cylinder(shuttleParts,.010,.381,[x,h-.070,0],steel,true);
  for(const z of [-.181,.169]){
    box(shuttleParts,[.252,.032,.032],[0,h-.070,z],dark);
    for(const x of [-.107,.107])box(shuttleParts,[.033,.128,.034],[x,h-.138,z],steel);
  }
  box(shuttleParts,[.258,.027,.057],[0,h-.218,.169],steel);
  box(carriage,[.171,.036,.068],[0,h-.051,.094],dark);
  box(carriage,[.041,.137,.038],[0,h-.123,.094],steel);
  const drive=group(shuttleParts,'Vacuum Shuttle Drive');
  cylinder(drive,.043,.116,[0,h-.204,.039],steel,true);
  cylinder(drive,.052,.017,[0,h-.204,.104],steel,true);
  const bellows=style==='semvision'?12:7;
  for(let i=0;i<bellows;i++)cylinder(drive,.031,.004,[0,h-.204,.125+i*.007],dark,true);
  cylinder(drive,.034,.103,[0,h-.204,.265],dark,true);
  box(drive,[.079,.048,.058],[0,h-.224,.292]);
  const pushRod=cylinder(drive,.010,1,[0,h-.188,0],steel,true);

  return function setTransfer(localZ:number,p:number,reveal:boolean){
    const gateOpen=(z:number)=>1-T.MathUtils.smoothstep(Math.abs(localZ-z),.167,.203);
    const handoffFromAtmosphere=(1-T.MathUtils.smoothstep(p,.378,.40))*T.MathUtils.smoothstep(p,.29,.31);
    const handoffToAtmosphere=T.MathUtils.smoothstep(p,.873,.889)*(1-T.MathUtils.smoothstep(p,.94,.96));
    outer.position.y=reveal?-.121*Math.max(gateOpen(gateDistance),handoffFromAtmosphere,handoffToAtmosphere):0;
    inner.position.y=reveal?-.121*gateOpen(-gateDistance):0;
    const deployed=p>=.35&&p<=.90;
    const lowerAtStage=T.MathUtils.smoothstep(p,.51,.54)*(1-T.MathUtils.smoothstep(p,.69,.72));
    const travel=reveal&&deployed?Math.min(0,localZ):0;
    carriage.position.z=Math.max(-.135,travel);
    const attachment=.094+carriage.position.z;
    pushRod.position.z=(.17+attachment)/2;
    pushRod.scale.y=.17-attachment;
    fork.position.z=travel;
    fork.position.y=reveal&&deployed?-.023*lowerAtStage:-.015;
  };
}

export function addWaferArm(
  base:T.Group,links:T.Group,blade:T.Group,origin:Point,deckHeight:number,style:'hitachi'|'semvision'|'verity',
){
  const shoulder=new T.Vector3(...origin);
  const lengths=style==='semvision'?[.52,.48]:[.56,.54];
  const elbowWidth=style==='hitachi'?.106:.086;
  const [x,y,z]=origin;
  const flange=group(base,'Robot Mount Flange');
  cylinder(flange,.127,.025,[x,deckHeight+.010,z],dark);
  const neckTop=y-.026;
  const neckBottom=deckHeight+.020;
  cylinder(base,.077,neckTop-neckBottom,[x,(neckTop+neckBottom)/2,z]);
  cylinder(base,.091,.029,[x,y-.03,z],dark);
  cylinder(base,.078,.034,[x,y,z]);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    cylinder(base,.006,.010,[x+.063*Math.cos(a),y+.020,z+.063*Math.sin(a)],dark);
    cylinder(flange,.009,.012,[x+.103*Math.cos(a),deckHeight+.026,z+.103*Math.sin(a)]);
  }
  box(base,[.075,.043,.070],[x+.073,deckHeight+.044,z-.030],dark);
  const upper=group(links,'Upper Arm Link');
  const lower=group(links,'Forearm Link');
  box(upper,[elbowWidth,.038,lengths[0]],[0,0,lengths[0]/2],steel);
  box(lower,[elbowWidth-.018,.034,lengths[1]],[0,0,lengths[1]/2],style==='semvision'?dark:steel);
  for(const [joint,radius] of [[upper,.059],[lower,.052]] as const){
    cylinder(joint,radius,.045,[0,0,0],steel);
    cylinder(joint,radius*.68,.012,[0,.027,0],dark);
  }
  const wrist=group(blade,'Robot Wrist');
  cylinder(wrist,.037,.023,[0,-.023,-.184],dark);
  box(wrist,[.064,.024,.087],[0,-.025,-.151]);
  box(blade,[.162,.008,.036],[0,-.006,-.094],ceramic);
  for(const x of [-.066,.066]){
    box(blade,[.025,.008,.204],[x,-.006,.008],ceramic);
    for(const z of [-.058,.084])cylinder(blade,.010,.004,[x,-.0015,z],seal);
  }
  const yaw=(axis:T.Vector3)=>Math.atan2(axis.x,axis.z);
  return (wafer:T.Vector3)=>{
    const axis=wafer.clone().sub(shoulder).setY(0).normalize();
    const wristCenter=wafer.clone().addScaledVector(axis,-.184).setY(y);
    const reach=wristCenter.clone().sub(shoulder);
    const distance=reach.length();
    const along=(lengths[0]**2-lengths[1]**2+distance**2)/(2*Math.max(.001,distance));
    const perpendicular=Math.sqrt(Math.max(0,lengths[0]**2-along**2));
    const direction=reach.clone().normalize();
    const turn=style==='semvision'?-1:1;
    const elbow=shoulder.clone().addScaledVector(direction,along)
      .addScaledVector(new T.Vector3(-direction.z,0,direction.x),turn*perpendicular);
    upper.position.copy(shoulder);upper.rotation.y=yaw(elbow.clone().sub(shoulder));
    lower.position.copy(elbow).y+=.036;lower.rotation.y=yaw(wristCenter.sub(elbow));
    blade.position.copy(wafer).y-=.002;blade.rotation.y=yaw(axis);
  };
}

export function addTransferBridge(parent:T.Group, transferHeight:number, startZ:number, endZ:number){
  const bridge=group(parent,'Transfer Tunnel and Flanges');
  const middle=(startZ+endZ)/2;
  const length=Math.abs(startZ-endZ);
  box(bridge,[.434,.032,length],[0,transferHeight-.061,middle],steel);
  for(const x of [-.216,.216]){
    box(bridge,[.033,.093,length],[x,transferHeight-.028,middle],steel);
    box(bridge,[.044,.018,length],[x,transferHeight+.025,middle],seal);
  }
  for(const z of [startZ,endZ]){
    const flange=group(bridge,'Tunnel Connection Flange');
    flange.position.z=z;
    addTransferFlange(flange,transferHeight);
  }
}

export function addColumnCollar(parent:T.Group, radius:number, bore:number, height:number, y:number){
  const profile=new T.Shape();
  profile.absarc(0,0,radius,0,Math.PI*2,false);
  const opening=new T.Path();
  opening.absarc(0,0,bore,0,Math.PI*2,true);
  profile.holes.push(opening);
  const mesh=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:height,bevelEnabled:false,curveSegments:28}),steel);
  mesh.rotation.x=-Math.PI/2;
  mesh.position.y=y-height/2;
  mesh.castShadow=true;mesh.receiveShadow=true;
  parent.add(mesh);
}
