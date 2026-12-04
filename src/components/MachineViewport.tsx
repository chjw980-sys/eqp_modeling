import { useEffect, useRef } from 'react';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createMachine } from '../model/machine';
import { partById } from '../model/parts';

export type Mode = 'exterior' | 'interior' | 'cad';
export type CameraView = 'iso' | 'front' | 'side' | 'rear' | 'top';
type Props = {
  mode: Mode; selected: string; concept: boolean; progress: number; playing: boolean;
  view: CameraView; fit: number; select: (id: string) => void; advance: (delta: number) => void;
  available: (value: boolean) => void;
};
const views: Record<CameraView,[number,number,number]> = {
  iso:[4,2.4,5.4], front:[0,0,1], side:[1,0,0], rear:[0,0,-1], top:[0,1,.0001],
};

export function MachineViewport(props: Props) {
  const host = useRef<HTMLDivElement>(null);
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
    scene.background = new T.Color(0x101922);
    scene.add(new T.HemisphereLight(0xe2f1ff,0x5d665d,2.5));
    const key = new T.DirectionalLight(0xfff3de,3.1);
    key.position.set(-3.8,7,4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024,1024);
    key.shadow.camera.left=-4;key.shadow.camera.right=4;
    key.shadow.camera.top=4;key.shadow.camera.bottom=-4;
    key.shadow.normalBias=.028;
    scene.add(key,new T.DirectionalLight(0x92c6ff,.65));
    const grid = new T.GridHelper(24,48,0x8797a0,0x374653);
    grid.position.y=-.005;
    scene.add(grid);
    const floor = new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshStandardMaterial({color:0x202c38,roughness:1}));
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
    let lastView: CameraView | undefined, lastFit=-1;
    const fit = (view:CameraView) => {
      const wide=Math.min(1,camera.aspect/1.12);
      const distance=(view==='iso'?6.3:5.8)/Math.max(.37,wide);
      controls.target.set(-.15,1.08,.08);
      camera.position.copy(controls.target).addScaledVector(new T.Vector3(...views[view]).normalize(), distance);
      controls.update();
    };
    const resize = new ResizeObserver(() => {
      const rect=node.getBoundingClientRect();
      if(rect.width<1||rect.height<1)return;
      renderer.setSize(rect.width,rect.height,false);
      camera.aspect=rect.width/rect.height;
      camera.updateProjectionMatrix();
      fit(latest.current.view);
    });
    resize.observe(node);

    const meshes:{mesh:T.Mesh;id:string;normal:T.Material}[]=[];
    machine.root.traverse((object)=>{
      if(!(object instanceof T.Mesh)) return;
      let parent:T.Object3D|null=object;
      while(parent&&!parent.userData.componentId)parent=parent.parent;
      if(parent) meshes.push({mesh:object,id:parent.userData.componentId,normal:object.material});
    });
    const selectedMaterial=new T.MeshStandardMaterial({color:0xa2d9e6,emissive:0x18505c,metalness:.2,roughness:.42});
    const wireMaterial=new T.MeshStandardMaterial({color:0x8db3c4,wireframe:true,emissive:0x182d38});
    const wireSelected=new T.MeshStandardMaterial({color:0x73e1fa,wireframe:true,emissive:0x245866});
    function isSelected(id:string,selected:string) {
      if(selected==='cg6300')return false;
      let node:string|null|undefined=id;
      while(node){if(node===selected)return true; node=partById.get(node)?.parent;}
      return false;
    }
    function resetMaterials(state:Props) {
      for(const {mesh,id,normal} of meshes){
        const marked=isSelected(id,state.selected);
        mesh.material=state.mode==='cad'?(marked?wireSelected:wireMaterial):(marked?selectedMaterial:normal);
      }
    }
    const ray=new T.Raycaster(), cursor=new T.Vector2();
    let down: [number,number] | null=null;
    const pointerDown=(e:PointerEvent)=>{if(e.button===0)down=[e.clientX,e.clientY];};
    const pointerUp=(e:PointerEvent)=>{
      if(!down)return;
      const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1]); down=null;
      if(moved>6)return;
      const rect=renderer.domElement.getBoundingClientRect();
      cursor.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
      ray.setFromCamera(cursor,camera);
      const visible=meshes.filter(({mesh})=>{
        let p:T.Object3D|null=mesh;
        while(p){if(!p.visible)return false;p=p.parent;}
        return true;
      });
      const hit=ray.intersectObjects(visible.map(({mesh})=>mesh),false)[0];
      const id=visible.find(({mesh})=>mesh===hit?.object)?.id;
      if(id) latest.current.select(id);
    };
    renderer.domElement.addEventListener('pointerdown',pointerDown);
    renderer.domElement.addEventListener('pointerup',pointerUp);

    let frame=0, prevTime=0, prevMode:Mode|undefined, prevSelected='', prevProgress=-1, prevConcept=false;
    const render=(time:number)=>{
      const state=latest.current;
      if(state.view!==lastView||state.fit!==lastFit){fit(state.view);lastView=state.view;lastFit=state.fit;}
      machine.shell.visible=state.mode==='exterior';
      machine.interior.visible=state.mode!=='exterior';
      machine.concept.visible=state.mode!=='exterior'&&state.concept;
      if(state.mode!==prevMode||state.selected!==prevSelected)resetMaterials(state);
      if(state.progress!==prevProgress||state.mode!==prevMode||state.concept!==prevConcept)
        machine.setProgress(state.progress,state.mode!=='exterior'&&state.concept);
      if(state.playing&&prevTime)state.advance(Math.min(50,time-prevTime)/10000);
      prevTime=time;prevMode=state.mode;prevSelected=state.selected;prevProgress=state.progress;prevConcept=state.concept;
      controls.update();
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
      const materials=new Set<T.Material>([selectedMaterial,wireMaterial,wireSelected,...meshes.map(({normal})=>normal)]);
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
  return <div className="machine-canvas" ref={host} aria-label="CG6300 3D 모델" />;
}
