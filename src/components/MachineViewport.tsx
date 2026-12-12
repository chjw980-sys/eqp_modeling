import { useEffect, useRef } from 'react';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Equipment } from '../model/equipment';
import { createExplosion } from '../model/explosion';

export type Mode = 'exterior' | 'interior' | 'cad';
export type CameraView = 'iso' | 'front' | 'side' | 'rear' | 'top' | 'transfer';
type Props = {
  equipment: Equipment;
  presentation?: 'installed'|'loaded';
  mode: Mode; selected: string; concept: boolean; progress: number; playing: boolean;
  spread: number; showTransfer: boolean;
  view: CameraView; fit: number; focus: number; isolated: boolean; section: number | null;
  showHotspots: boolean; select: (id: string) => void; inspect: (id: string) => void; advance: (delta: number) => void;
  available: (value: boolean) => void;
};
const views: Record<CameraView,[number,number,number]> = {
  iso:[4,2.4,5.4], front:[0,0,1], side:[1,0,0], rear:[0,0,-1], top:[0,1,.0001], transfer:[2,4.8,5.4],
};

export function MachineViewport(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const markers = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const { equipment }=props;
  const {hotspots, partById}=equipment;
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ antialias:true, alpha:false, preserveDrawingBuffer: true }); }
    catch { latest.current.available(false); return; }
    latest.current.available(true);
    node.appendChild(renderer.domElement);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    const scene = new T.Scene();
    scene.background = new T.Color(0x232426);
    scene.fog = new T.FogExp2(0x232426,.046);
    const studio=new RoomEnvironment();
    const pmrem=new T.PMREMGenerator(renderer);
    const reflection=pmrem.fromScene(studio,.04,.1,50,{size:128});
    scene.environment=reflection.texture;
    scene.environmentIntensity=.65;
    studio.dispose(); pmrem.dispose();
    scene.add(new T.HemisphereLight(0xffffff,0x888888,1.08));
    const key = new T.DirectionalLight(0xffffff,2.1);
    key.position.set(-3.8,7,4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024,1024);
    key.shadow.camera.left=-4;key.shadow.camera.right=4;
    key.shadow.camera.top=4;key.shadow.camera.bottom=-4;
    key.shadow.normalBias=.028;
    key.shadow.intensity=.72;
    const rim=new T.DirectionalLight(0xffffff,1.85);
    rim.position.set(3.5,4,-4);
    scene.add(key,rim);
    const grid = new T.GridHelper(40,80,0x68696a,0x68696a);
    grid.material.transparent=true;grid.material.opacity=.19;grid.material.depthWrite=false;
    grid.position.y=-.005;
    scene.add(grid);
    const floor = new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshBasicMaterial({color:0x292a2c,toneMapped:false}));
    floor.rotation.x=-Math.PI/2;
    floor.position.y=-.013;
    scene.add(floor);
    const shadow=new T.Mesh(floor.geometry,new T.ShadowMaterial({opacity:.42,depthWrite:false}));
    shadow.rotation.copy(floor.rotation);shadow.position.y=-.01;shadow.receiveShadow=true;
    scene.add(shadow);

    const machine = equipment.createModel();
    scene.add(machine.root);
    const explosion=createExplosion(machine,equipment.explosionMoves);
    const stagePosition=equipment.stageStarts.at(-2)??0;
    const routePoints=equipment.hasTransfer?Array.from({length:65},(_,i)=>equipment.transferPose(stagePosition*i/64).add(new T.Vector3(0,.027,0))):[];
    const route=new T.Line(
      new T.BufferGeometry().setFromPoints(routePoints),
      new T.LineDashedMaterial({color:0xffdc89,dashSize:.070,gapSize:.037,transparent:true,opacity:.95,depthTest:false,depthWrite:false,toneMapped:false}),
    );
    route.computeLineDistances();
    route.visible=false;
    route.renderOrder=10;
    scene.add(route);
    const waferMarker=new T.Mesh(
      new T.RingGeometry(.156,.175,40),
      new T.MeshBasicMaterial({color:0xffdc89,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,side:T.DoubleSide}),
    );
    waferMarker.rotation.x=-Math.PI/2;
    waferMarker.visible=false;
    waferMarker.renderOrder=11;
    scene.add(waferMarker);
    const machineBounds=new T.Box3().setFromObject(machine.root);
    const machineCenter=machineBounds.getCenter(new T.Vector3());
    const corners:T.Vector3[]=[];
    machine.root.traverse((object)=>{
      if(!(object instanceof T.Mesh))return;
      const geometry=object.geometry;
      if(!geometry.boundingBox)geometry.computeBoundingBox();
      const {min,max}=geometry.boundingBox!;
      for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])
        corners.push(new T.Vector3(x,y,z).applyMatrix4(object.matrixWorld).sub(machineCenter));
    });
    const camera = new T.PerspectiveCamera(37,1,.05,80);
    const controls = new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=true;
    controls.minDistance=.15; controls.maxDistance=24;
    controls.maxPolarAngle=Math.PI*.57;
    const clipping = new T.Plane(new T.Vector3(0,-1,0));
    const sectionPlanes = [clipping];
    const noClipping: T.Plane[] = [];
    const projected = new T.Vector3();
    const markerOffset = new T.Vector3();
    const buttons = Array.from(markers.current?.querySelectorAll('button') ?? []);
    let dirty=true;
    const invalidate=()=>{dirty=true;};
    controls.addEventListener('change',invalidate);
    let lastView: CameraView | undefined, lastFit=-1, zoomedPart: string | null=null;
    const fit = (view:CameraView, keepAngle=false) => {
      const forward=keepAngle?camera.position.clone().sub(controls.target).normalize():new T.Vector3(...views[view]).normalize();
      const right=new T.Vector3().crossVectors(camera.up,forward).normalize();
      const up=new T.Vector3().crossVectors(forward,right);
      const tan=Math.tan(T.MathUtils.degToRad(camera.fov*.5));
      let center=machineCenter;
      let fittingPoints=corners;
      if(latest.current.spread>0){
        machine.root.updateMatrixWorld(true);
        const bounds=new T.Box3();
        const visiblePoints:T.Vector3[]=[];
        for(const {mesh} of meshes){
          if(!displayed(mesh))continue;
          const {min,max}=mesh.geometry.boundingBox!;
          for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
            const point=new T.Vector3(x,y,z).applyMatrix4(mesh.matrixWorld);
            visiblePoints.push(point);
            bounds.expandByPoint(point);
          }
        }
        if(!bounds.isEmpty()){
          center=bounds.getCenter(new T.Vector3());
          fittingPoints=visiblePoints.map(point=>point.sub(center));
        }
      }
      let distance=0;
      for(const point of fittingPoints){
        const horizontal=Math.abs(point.dot(right))/(tan*camera.aspect*.77);
        const vertical=Math.abs(point.dot(up))/(tan*.73);
        distance=Math.max(distance,point.dot(forward)+Math.max(horizontal,vertical));
      }
      controls.target.copy(center);
      camera.position.copy(center).addScaledVector(forward,distance);
      dirty=true;
      controls.update();
    };
    const resize = new ResizeObserver(() => {
      const rect=node.getBoundingClientRect();
      if(rect.width<1||rect.height<1)return;
      renderer.setSize(rect.width,rect.height,false);
      camera.aspect=rect.width/rect.height;
      camera.updateProjectionMatrix();
      dirty=true;
      if (zoomedPart===latest.current.selected) focusPart(zoomedPart);
      else fit(latest.current.view);
    });
    resize.observe(node);

    const meshes:{mesh:T.Mesh;id:string;normal:T.MeshStandardMaterial}[]=[];
    const transferAssemblies=new Set<string>();
    machine.concept.traverse(node=>{
      let id:string|null|undefined=node.userData.componentId;
      while(id&&id!==equipment.id&&!transferAssemblies.has(id)){
        transferAssemblies.add(id);
        id=partById.get(id)?.parent;
      }
    });
    machine.root.traverse((object)=>{
      if(!(object instanceof T.Mesh)) return;
      let parent:T.Object3D|null=object;
      while(parent&&!parent.userData.componentId)parent=parent.parent;
      if(parent&&object.material instanceof T.MeshStandardMaterial) meshes.push({mesh:object,id:parent.userData.componentId,normal:object.material});
    });
    const selectionMaterials=new Map<T.MeshStandardMaterial,T.MeshStandardMaterial>();
    for(const normal of new Set(meshes.map(({normal})=>normal))) {
      const highlighted=normal.clone();
      highlighted.emissive.setHex(0x353535);
      selectionMaterials.set(normal,highlighted);
    }
    const wireMaterial=new T.MeshBasicMaterial({color:0xababab,wireframe:true});
    const wireSelected=new T.MeshBasicMaterial({color:0xffffff,wireframe:true});
    function isSelected(id:string,selected:string) {
      if(selected===equipment.id)return false;
      let node:string|null|undefined=id;
      while(node){if(node===selected)return true; node=partById.get(node)?.parent;}
      return false;
    }
    function resetMaterials(state:Props) {
      machine.root.traverse((object)=>{
        if(!(object instanceof T.LineSegments))return;
        let part:T.Object3D|null=object;
        while(part&&!part.userData.componentId)part=part.parent;
        object.visible=!state.isolated||Boolean(part&&isSelected(part.userData.componentId,state.selected));
      });
      for(const {mesh,id,normal} of meshes){
        const marked=isSelected(id,state.selected);
        mesh.visible=!state.isolated||marked;
        mesh.material=state.mode==='cad'?(marked?wireSelected:wireMaterial):(marked?selectionMaterials.get(normal)??normal:normal);
      }
    }
    function focusPart(selected: string) {
      const bounds = new T.Box3();
      machine.root.updateWorldMatrix(true,true);
      for (const {mesh,id} of meshes) if(isSelected(id,selected)&&mesh.parent && displayed(mesh.parent))bounds.expandByObject(mesh);
      if(bounds.isEmpty())return;
      const center=bounds.getCenter(new T.Vector3());
      const radius=bounds.getBoundingSphere(new T.Sphere()).radius;
      const bearing=camera.position.clone().sub(controls.target).normalize();
      controls.target.copy(center);
      camera.position.copy(center).addScaledVector(bearing,Math.max(.18,radius*3.95/Math.min(1,camera.aspect)));
      controls.update();
    }
    const ray=new T.Raycaster(), cursor=new T.Vector2();
    function displayed(object: T.Object3D) {
      let node: T.Object3D | null=object;
      while(node){if(!node.visible)return false;node=node.parent;}
      return true;
    }
    let down: [number,number] | null=null;
    const pointerDown=(e:PointerEvent)=>{if(e.button===0)down=[e.clientX,e.clientY];};
    const pointerUp=(e:PointerEvent)=>{
      if(!down)return;
      const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1]); down=null;
      if(moved>6)return;
      const rect=renderer.domElement.getBoundingClientRect();
      cursor.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
      ray.setFromCamera(cursor,camera);
      const visible=meshes.filter(({mesh})=>displayed(mesh));
      const hit=ray.intersectObjects(visible.map(({mesh})=>mesh),false).find(({point})=>
        latest.current.section===null||point.y<=latest.current.section);
      const id=visible.find(({mesh})=>mesh===hit?.object)?.id;
      if(id) latest.current.select(id);
    };
    renderer.domElement.addEventListener('pointerdown',pointerDown);
    renderer.domElement.addEventListener('pointerup',pointerUp);

    let frame=0, prevTime=0, prevMode:Mode|undefined, prevSelected='', prevProgress=-1, prevConcept=false, prevIsolated=false, prevFocus=latest.current.focus;
    let previousState:Props|undefined, prevTransfer=false, prevDemonstrating=false;
    const render=(time:number)=>{
      const state=latest.current;
      controls.update();
      if(state===previousState&&!dirty&&!state.playing){frame=requestAnimationFrame(render);prevTime=time;return;}
      dirty=false;
      if(state.presentation!==previousState?.presentation)machine.setPresentation?.(state.presentation??'installed');
      const transferActive=state.showTransfer||transferAssemblies.has(state.selected);
      const demonstrating=state.showTransfer||state.selected===equipment.waferPartId;
      const spreadChanged=state.spread!==previousState?.spread||transferActive!==prevTransfer;
      if(spreadChanged)explosion.apply(state.spread,transferActive);
      previousState=state;
      const inspectCabinet=state.isolated&&state.selected===equipment.externalCabinetId&&state.mode!=='exterior';
      const expanded=state.spread>0;
      machine.shell.visible=(expanded||state.mode!=='interior'||state.section!==null)&&!inspectCabinet;
      machine.interior.visible=expanded||state.mode!=='exterior'||state.section!==null;
      machine.concept.visible=state.mode!=='exterior'&&state.concept&&(!expanded||transferActive);
      route.visible=expanded&&state.showTransfer&&state.concept;
      waferMarker.visible=route.visible;
      if(waferMarker.visible){waferMarker.position.copy(equipment.transferPose(state.progress));waferMarker.position.y+=.029;}
      renderer.clippingPlanes=state.section===null?noClipping:sectionPlanes;
      if(state.section!==null)clipping.constant=state.section;
      if(state.mode!==prevMode||state.selected!==prevSelected||state.isolated!==prevIsolated)resetMaterials(state);
      if(spreadChanged||state.progress!==prevProgress||state.mode!==prevMode||state.concept!==prevConcept||demonstrating!==prevDemonstrating)
        machine.setProgress(state.progress,machine.concept.visible,demonstrating);
      if(state.view!==lastView||state.fit!==lastFit){
        zoomedPart=null;fit(state.view);lastView=state.view;lastFit=state.fit;
      }else if(spreadChanged&&zoomedPart===null)fit(state.view,true);
      if(state.focus!==prevFocus||(spreadChanged&&zoomedPart===state.selected)){
        zoomedPart=state.selected;focusPart(state.selected);
      }
      if(state.playing&&prevTime)state.advance(Math.min(50,time-prevTime)/(equipment.transferDuration*1000));
      prevTime=time;prevMode=state.mode;prevSelected=state.selected;prevProgress=state.progress;prevConcept=state.concept;
      prevIsolated=state.isolated;prevFocus=state.focus;prevTransfer=transferActive;prevDemonstrating=demonstrating;
      controls.update();
      if(state.showHotspots) {
        camera.updateMatrixWorld();
        for(const [index, {id,anchor}] of hotspots.entries()) {
          const button=buttons[index];
          projected.set(anchor[0],anchor[1],anchor[2]).add(explosion.offsetFor(id,markerOffset)).project(camera);
          button.hidden=projected.z<0||projected.z>1||Math.abs(projected.x)>.9||Math.abs(projected.y)>.85;
          if(button.hidden)continue;
          button.style.left=`${(projected.x+1)*50}%`;
          button.style.top=`${(1-projected.y)*50}%`;
        }
      }
      renderer.render(scene,camera);
      frame=requestAnimationFrame(render);
    };
    frame=requestAnimationFrame(render);
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      renderer.domElement.removeEventListener('pointerdown',pointerDown);
      renderer.domElement.removeEventListener('pointerup',pointerUp);
      controls.dispose();
      const materials=new Set<T.Material>([wireMaterial,wireSelected,...selectionMaterials.keys(),...selectionMaterials.values()]);
      scene.traverse((object)=>{
        if(object instanceof T.Mesh||object instanceof T.Line){
          object.geometry.dispose();
          const ms=Array.isArray(object.material)?object.material:[object.material];
          for(const material of ms)materials.add(material);
        }
      });
      materials.forEach((material)=>material.dispose());
      key.shadow.dispose();
      reflection.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  },[equipment,hotspots,partById]);
  return <>
    <div className="machine-canvas" ref={host} aria-label={equipment.title+' 3D 모델'} />
    <div className="model-hotspots" ref={markers} hidden={!props.showHotspots} aria-label="주요 모듈">
      {hotspots.map(({id})=><button key={id} className="model-hotspot" onClick={()=>props.inspect(id)}>
        <span aria-hidden="true">+</span>{partById.get(id)?.label}
      </button>)}
    </div>
  </>;
}
