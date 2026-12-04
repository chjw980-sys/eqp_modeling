import { useEffect, useRef } from 'react';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createMachine } from '../model/machine';
import { partById } from '../model/parts';

export type Mode = 'exterior' | 'interior' | 'cad';
export type CameraView = 'iso' | 'front' | 'side' | 'rear' | 'top' | 'transfer';
type Props = {
  mode: Mode; selected: string; concept: boolean; progress: number; playing: boolean;
  view: CameraView; fit: number; focus: number; isolated: boolean; section: number | null;
  showHotspots: boolean; select: (id: string) => void; inspect: (id: string) => void; advance: (delta: number) => void;
  available: (value: boolean) => void;
};
const views: Record<CameraView,[number,number,number]> = {
  iso:[4,2.4,5.4], front:[0,0,1], side:[1,0,0], rear:[0,0,-1], top:[0,1,.0001], transfer:[2,4.8,5.4],
};
const hotspots = [
  {id:'load-port-assembly', anchor:[-.84,.89,1.62]},
  {id:'load-lock', anchor:[-.83,2.26,.76]},
  {id:'process-bay', anchor:[.50,2.28,-.35]},
  {id:'rear-cabinet', anchor:[2.35,1.43,-.33]},
] as const;

export function MachineViewport(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const markers = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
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
    renderer.toneMappingExposure = 1.23;
    const scene = new T.Scene();
    scene.background = new T.Color(0xececec);
    scene.add(new T.HemisphereLight(0xffffff,0x777777,2.4));
    const key = new T.DirectionalLight(0xffffff,2.35);
    key.position.set(-3.8,7,4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024,1024);
    key.shadow.camera.left=-4;key.shadow.camera.right=4;
    key.shadow.camera.top=4;key.shadow.camera.bottom=-4;
    key.shadow.normalBias=.028;
    key.shadow.intensity=.72;
    scene.add(key,new T.DirectionalLight(0xffffff,.6));
    const grid = new T.GridHelper(24,48,0xababab,0xd2d2d2);
    grid.position.y=-.005;
    scene.add(grid);
    const floor = new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshStandardMaterial({color:0xb6b6b6,roughness:1}));
    floor.rotation.x=-Math.PI/2;
    floor.position.y=-.013;
    floor.receiveShadow=true;
    scene.add(floor);

    const machine = createMachine();
    scene.add(machine.root);
    const camera = new T.PerspectiveCamera(37,1,.05,80);
    const controls = new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=true;
    controls.minDistance=1.3; controls.maxDistance=19;
    controls.maxPolarAngle=Math.PI*.57;
    const clipping = new T.Plane(new T.Vector3(0,-1,0));
    const sectionPlanes = [clipping];
    const noClipping: T.Plane[] = [];
    const projected = new T.Vector3();
    const buttons = Array.from(markers.current?.querySelectorAll('button') ?? []);
    let lastView: CameraView | undefined, lastFit=-1, zoomedPart: string | null=null;
    const fit = (view:CameraView) => {
      const wide=Math.min(1,camera.aspect/1.12);
      const distance=(view==='iso'||view==='transfer'?6.35:5.85)/Math.max(.37,wide);
      controls.target.set(.10,1.12,.06);
      camera.position.copy(controls.target).addScaledVector(new T.Vector3(...views[view]).normalize(), distance);
      controls.update();
    };
    const resize = new ResizeObserver(() => {
      const rect=node.getBoundingClientRect();
      if(rect.width<1||rect.height<1)return;
      renderer.setSize(rect.width,rect.height,false);
      camera.aspect=rect.width/rect.height;
      camera.updateProjectionMatrix();
      if (zoomedPart===latest.current.selected) focusPart(zoomedPart);
      else fit(latest.current.view);
    });
    resize.observe(node);

    const meshes:{mesh:T.Mesh;id:string;normal:T.MeshStandardMaterial}[]=[];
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
    const wireMaterial=new T.MeshStandardMaterial({color:0x666666,wireframe:true,emissive:0x101010});
    const wireSelected=new T.MeshStandardMaterial({color:0x202020,wireframe:true,emissive:0x101010});
    function isSelected(id:string,selected:string) {
      if(selected==='cg6300')return false;
      let node:string|null|undefined=id;
      while(node){if(node===selected)return true; node=partById.get(node)?.parent;}
      return false;
    }
    function resetMaterials(state:Props) {
      machine.shell.traverse((object)=>{
        if(object instanceof T.LineSegments)object.visible=!state.isolated||isSelected('front-mesh',state.selected);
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
      camera.position.copy(center).addScaledVector(bearing,Math.max(1.35,radius*4.2/Math.min(1,camera.aspect)));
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
    const render=(time:number)=>{
      const state=latest.current;
      if(state.view!==lastView||state.fit!==lastFit){zoomedPart=null;fit(state.view);lastView=state.view;lastFit=state.fit;}
      machine.shell.visible=(state.mode==='exterior'||state.section!==null)&&!(state.mode!=='exterior'&&state.isolated&&state.selected==='rear-cabinet');
      machine.interior.visible=state.mode!=='exterior'||state.section!==null;
      machine.concept.visible=state.mode!=='exterior'&&state.concept;
      renderer.clippingPlanes=state.section===null?noClipping:sectionPlanes;
      if(state.section!==null)clipping.constant=state.section;
      if(state.mode!==prevMode||state.selected!==prevSelected||state.isolated!==prevIsolated)resetMaterials(state);
      if(state.progress!==prevProgress||state.mode!==prevMode||state.concept!==prevConcept)
        machine.setProgress(state.progress,state.mode!=='exterior'&&state.concept);
      if(state.focus!==prevFocus){zoomedPart=state.selected;focusPart(state.selected);}
      if(state.playing&&prevTime)state.advance(Math.min(50,time-prevTime)/10000);
      prevTime=time;prevMode=state.mode;prevSelected=state.selected;prevProgress=state.progress;prevConcept=state.concept;
      prevIsolated=state.isolated;prevFocus=state.focus;
      controls.update();
      if(state.showHotspots) {
        camera.updateMatrixWorld();
        for(const [index, {anchor}] of hotspots.entries()) {
          const button=buttons[index];
          projected.set(anchor[0],anchor[1],anchor[2]).project(camera);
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
      renderer.dispose();
      renderer.domElement.remove();
    };
  },[]);
  return <>
    <div className="machine-canvas" ref={host} aria-label="CG6300 3D 모델" />
    <div className="model-hotspots" ref={markers} hidden={!props.showHotspots} aria-label="주요 모듈">
      {hotspots.map(({id})=><button key={id} className="model-hotspot" onClick={()=>props.inspect(id)}>
        <span aria-hidden="true">+</span>{id==='process-bay'?'Process Bay':partById.get(id)?.label}
      </button>)}
    </div>
  </>;
}
