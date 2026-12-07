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

const phases={pickup:.08,loadLock:.35,isolation:.405,vacuumPickup:.443,stage:.54,returnFromStage:.69,
  returnToLock:.87,returnPickup:.915,returnToDock:.979} as const;
export const handoffStageStarts=[0,.15,phases.loadLock,phases.isolation,.46,phases.stage,phases.returnFromStage] as const;
const handoffTimes=[0,phases.pickup,.14,.24,phases.loadLock,phases.vacuumPickup,.46,phases.stage,
  phases.returnFromStage,.78,phases.returnToLock,phases.returnPickup,.945,.960,phases.returnToDock,1];
const smooth=T.MathUtils.smoothstep;
export type TransferStatus={
  support:'FOUP'|'ETU Arm'|'Load Lock Wafer Support'|'ITU Arm'|'Chamber Stage';
  atmosphere:number;
  vacuum:number;
};

function gateOpenings(waferZ:number,progress:number){
  const near=(gateZ:number)=>1-smooth(Math.abs(waferZ-gateZ),.167,.203);
  const atmosphereIn=smooth(progress,.29,.31)*(1-smooth(progress,.378,.398));
  const atmosphereOut=smooth(progress,.897,.909)*(1-smooth(progress,.945,.964));
  const vacuumIn=smooth(progress,.413,.423)*(1-smooth(progress,.455,.476));
  const vacuumOut=smooth(progress,.831,.853)*(1-smooth(progress,.881,.893));
  return {
    atmosphere:Math.max(near(gateDistance),atmosphereIn,atmosphereOut),
    vacuum:Math.max(near(-gateDistance),vacuumIn,vacuumOut),
  };
}

export function dockingDoorOpening(progress:number){
  return smooth(progress,.005,.038)*(1-smooth(progress,.994,1));
}

function waferSupport(progress:number):TransferStatus['support']{
  if(progress<phases.pickup||progress>=phases.returnToDock)return 'FOUP';
  if(progress<phases.loadLock||progress>=phases.returnPickup)return 'ETU Arm';
  if(progress<phases.vacuumPickup||progress>=phases.returnToLock)return 'Load Lock Wafer Support';
  if(progress>=phases.stage&&progress<phases.returnFromStage)return 'Chamber Stage';
  return 'ITU Arm';
}

export function createHandoffPath(dock:Point,center:Point,stage:Point){
  const lock=new T.Vector3(...center);
  const direction=lock.clone().sub(new T.Vector3(...stage)).setY(0).normalize();
  const approach=lock.clone().addScaledVector(direction,.45);
  const front=lock.clone().addScaledVector(direction,gateDistance);
  const rear=lock.clone().addScaledVector(direction,-gateDistance);
  const scan=new T.Vector3(...stage);
  const load=new T.Vector3(...dock);
  const dockApproach=load.clone();dockApproach.z-=.57;
  const stops=[load,load,approach,front,lock,lock,rear,scan,scan,rear,lock,lock,front,approach,load,load];
  const localZ=(position:T.Vector3)=>position.clone().sub(lock).dot(direction);
  const parkZ=localZ(scan)*.70;
  function pose(progress:number){
    const t=T.MathUtils.clamp(progress,0,1);
    const i=handoffTimes.findIndex(stop=>stop>=t);
    if(i<=0)return stops[0].clone();
    return stops[i-1].clone().lerp(stops[i],smooth(t,handoffTimes[i-1],handoffTimes[i]));
  }
  return {
    yaw:Math.atan2(direction.x,direction.z),
    localZ,pose,travel:-localZ(scan),
    status(progress:number):TransferStatus {
      return {support:waferSupport(progress),...gateOpenings(localZ(pose(progress)),progress)};
    },
    atmosphericTarget(progress:number){
      if(progress<phases.pickup||progress>=phases.returnToDock){
        const parked=1-smooth(progress,0,phases.pickup)+smooth(progress,phases.returnToDock,1);
        const target=load.clone().lerp(dockApproach,parked);
        target.y-=.018*parked;
        return target;
      }
      if(progress<phases.loadLock||progress>phases.returnPickup)return pose(progress);
      const parked=smooth(progress,phases.loadLock,.394)*(1-smooth(progress,.903,phases.returnPickup));
      const target=lock.clone().lerp(approach,parked);
      target.y-=.02*parked;
      return target;
    },
    vacuumTarget(progress:number){
      if(progress<.424||progress>.888)return {z:parkZ,drop:.025};
      if(progress<phases.vacuumPickup){
        const reach=smooth(progress,.424,phases.vacuumPickup);
        return {z:T.MathUtils.lerp(parkZ,0,reach),drop:.025*(1-reach)};
      }
      if(progress<phases.stage||progress>phases.returnFromStage)return progress<=phases.returnToLock
        ?{z:localZ(pose(progress)),drop:0}
        :{z:T.MathUtils.lerp(0,parkZ,smooth(progress,.87,.888)),drop:.025*smooth(progress,.87,.876)};
      const retracted=smooth(progress,.54,.59)*(1-smooth(progress,.644,.69));
      const lowered=smooth(progress,.54,.556)*(1-smooth(progress,.678,.69));
      return {z:T.MathUtils.lerp(localZ(scan),parkZ,retracted),drop:.025*lowered};
    },
  };
}

export function addEfemEnclosure(parent:T.Group,width:number,x:number,deckY:number,front:number,back:number){
  const frame=group(parent,'EFEM Frame');
  const top=deckY+.83;
  const centerZ=(front+back)/2;
  const depth=front-back;
  const window=new T.MeshStandardMaterial({color:0x9bb5b6,transparent:true,opacity:.21,depthWrite:false,roughness:.25});
  for(const side of [-1,1]){
    const sideX=x+side*width/2;
    for(const z of [back,front]){
      box(frame,[.035,.854,.035],[sideX,(deckY+top)/2,z],steel);
      box(frame,[.072,.018,.067],[sideX,deckY+.004,z],dark);
    }
    box(frame,[.039,.035,depth],[sideX,top,centerZ]);
    box(frame,[.024,.035,depth],[sideX,deckY+.078,centerZ]);
    box(frame,[.011,.665,depth-.048],[sideX,deckY+.438,centerZ],window);
  }
  for(const z of [back,front])box(frame,[width+.04,.043,.041],[x,top,z],steel);
  for(const offset of [-.26,.26])box(frame,[.038,.026,depth],[x+width*offset,top+.012,centerZ],steel);
  const filter=group(parent,'Fan Filter Unit');
  box(filter,[width*.64,.106,.245],[x,top+.061,back+.185],dark);
  box(filter,[width*.60,.02,.222],[x,top+.008,back+.185]);
  for(let i=0;i<12;i++)box(filter,[.022,.008,.175],[x+width*.043*(i-5.5),top-.003,back+.185],seal);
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
  body:T.Group, inlet:T.Group, outlet:T.Group, support:T.Group, height:number, style:'hitachi'|'semvision'|'verity',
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

  box(support,[.252,.037,.235],[0,h-.068,0],steel);
  for(const [x,z] of [[-.106,.072],[.106,.072],[0,-.102]]){
    cylinder(support,.011,.052,[x,h-.035,z],steel);
    cylinder(support,.013,.008,[x,h-.006,z],ceramic);
  }

  return function setTransfer(waferZ:number,progress:number,reveal:boolean){
    const {atmosphere,vacuum}=gateOpenings(waferZ,progress);
    outer.position.y=reveal?-.121*atmosphere:0;
    inner.position.y=reveal?-.121*vacuum:0;
  };
}

export function addEtuDriveHousing(parent:T.Group,x:number,z:number,deckHeight:number){
  const housing=group(parent,'ETU Drive Housing');
  box(housing,[.25,.019,.213],[x,deckHeight-.045,z],steel);
  box(housing,[.206,.109,.176],[x,deckHeight-.100,z],dark);
  for(const dx of [-.086,.086]){
    box(housing,[.043,.064,.164],[x+dx,deckHeight-.071,z],steel);
    for(const dz of [-.069,.069])cylinder(housing,.007,.012,[x+dx,deckHeight-.058,z+dz],seal);
  }
  cylinder(housing,.025,.038,[x+.028,deckHeight-.105,z-.094],steel,true);
  cylinder(housing,.017,.026,[x+.028,deckHeight-.105,z-.119],dark,true);
}

export function addVacuumTransferArm(parent:T.Group,itu:T.Group,height:number,travel:number){
  const railFront=-.29;
  const railBack=-travel-.12;
  const drive=group(itu,'Vacuum Drive and Guides');
  for(const x of [-.11,.11]){
    cylinder(drive,.012,railFront-railBack,[x,height-.124,(railFront+railBack)/2],steel,true);
  }
  for(const z of [railFront,railBack]){
    box(drive,[.278,.042,.073],[0,height-.145,z],steel);
    for(const x of [-.112,.112])box(drive,[.056,.11,.085],[x,height-.205,z],dark);
  }
  cylinder(drive,.042,.104,[0,height-.126,railBack],steel,true);
  for(let i=0;i<8;i++)cylinder(drive,.035,.004,[0,height-.126,railBack+.045+i*.007],dark,true);
  box(drive,[.12,.089,.04],[0,height-.124,railBack-.063],steel);
  const carriage=group(parent,'Vacuum Arm Carriage');
  box(carriage,[.242,.043,.105],[0,height-.122,0],dark);
  box(carriage,[.077,.098,.066],[0,height-.073,0],steel);
  const extension=box(parent,[.061,.016,1],[0,height-.027,0],steel);
  const fork=group(parent,'Vacuum Transfer Fork');
  box(fork,[.25,.010,.044],[0,height-.013,-.097],ceramic);
  for(const x of [-.111,.111]){
    box(fork,[.026,.010,.199],[x,height-.012,-.006],ceramic);
    for(const z of [-.067,.071])cylinder(fork,.012,.007,[x,height-.005,z],dark);
  }
  return ({z,drop}:{z:number;drop:number})=>{
    const carriageZ=T.MathUtils.clamp(z-.196,railBack,railFront);
    carriage.position.z=carriageZ;
    fork.position.set(0,-drop,z);
    const forkBase=z-.103;
    extension.position.set(0,height-.027-drop,(carriageZ+forkBase)/2);
    extension.scale.z=Math.max(.028,Math.abs(carriageZ-forkBase));
  };
}

export function addWaferArm(
  base:T.Group,links:T.Group,blade:T.Group,origin:Point,deckHeight:number,elbowSide:1|-1=1,
  profile:'standard'|'cg6300i'='standard',
){
  const shoulder=new T.Vector3(...origin);
  const lengths=[.56,.54];
  const [x,y,z]=origin;
  const flange=group(base,'Robot Mount Flange');
  const upper=group(links,'Upper Arm Link');
  const lower=group(links,'Forearm Link');
  if(profile==='cg6300i'){
    // HT044, pp. 109–110 show the folded arm with transport covers over the end tooling.
    const drive=group(base,'CG6300i Cylindrical Drive');
    box(flange,[.347,.025,.309],[x,deckHeight+.0125,z],dark);
    cylinder(drive,.144,y-deckHeight-.061,[x,(deckHeight+y-.011)/2,z],dark);
    cylinder(drive,.150,.028,[x,y-.018,z]);
    cylinder(drive,.092,.034,[x,y-.008,z]);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3;
      cylinder(drive,.006,.004,[x+.125*Math.cos(angle),y-.003,z+.125*Math.sin(angle)],dark);
    }
    addCg6300iLink(upper,lengths[0],.151,.044,.085);
    addCg6300iLink(lower,lengths[1],.115,.036,.071);
  }else{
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
    box(upper,[.086,.038,lengths[0]],[0,0,lengths[0]/2],steel);
    box(lower,[.068,.034,lengths[1]],[0,0,lengths[1]/2],steel);
    for(const [joint,radius] of [[upper,.059],[lower,.052]] as const){
      cylinder(joint,radius,.045,[0,0,0],steel);
      cylinder(joint,radius*.68,.012,[0,.027,0],dark);
    }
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
    const elbow=shoulder.clone().addScaledVector(direction,along)
      .addScaledVector(new T.Vector3(-direction.z,0,direction.x),elbowSide*perpendicular);
    upper.position.copy(shoulder);upper.rotation.y=yaw(elbow.clone().sub(shoulder));
    lower.position.copy(elbow).y+=profile==='cg6300i'?.052:.036;
    lower.rotation.y=yaw(wristCenter.sub(elbow));
    blade.position.copy(wafer).y-=.002;blade.rotation.y=yaw(axis);
  };
}

function addCg6300iLink(parent:T.Group,length:number,width:number,depth:number,jointRadius:number){
  const half=width/2;
  const outline=new T.Shape();
  outline.moveTo(-half,-.018);
  outline.lineTo(-half,length-.032);
  outline.lineTo(-half+.025,length+.012);
  outline.lineTo(half-.025,length+.012);
  outline.lineTo(half,length-.032);
  outline.lineTo(half,-.018);
  outline.closePath();
  const cover=new T.Mesh(new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false}),steel);
  cover.rotation.x=Math.PI/2;
  cover.position.y=depth/2;
  cover.castShadow=true;cover.receiveShadow=true;
  parent.add(cover);
  cylinder(parent,jointRadius,depth+.012,[0,-.006,0]);
  for(const z of [.058,length-.064]){
    for(const x of [-half+.021,half-.021])cylinder(parent,.004,.003,[x,depth/2+.001,z],dark);
  }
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
