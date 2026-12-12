import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { MachineViewport, type CameraView, type Mode } from './components/MachineViewport';
import { EquipmentIcon, ViewerIcon, type IconName } from './components/ViewerIcon';
import type { Equipment } from './model/equipment';
import type { Part } from './model/parts';
import './oneview.css';
import './review.css';

const modes: {id:Mode; label:string; icon:IconName}[] = [
  {id:'exterior',label:'외관',icon:'cube'},
  {id:'interior',label:'내부',icon:'layers'},
  {id:'cad',label:'와이어프레임',icon:'wire'},
];
const cameras: [CameraView,string][] = [
  ['iso','사시'],['front','정면'],['side','측면'],['rear','후면'],['top','상단'],['transfer','이송 경로'],
];
const gateLabel=(opening:number)=>opening<=.01?'닫힘':opening>=.99?'열림':'이동 중';

export default function OneView({catalog}:{catalog:Equipment[]}) {
  const [equipment,setEquipment]=useState(catalog[0]);
  return <Workspace key={equipment.id} catalog={catalog} equipment={equipment} changeEquipment={setEquipment}/>;
}

function Workspace({catalog,equipment,changeEquipment}:{catalog:Equipment[];equipment:Equipment;changeEquipment:(model:Equipment)=>void}) {
  const {parts,partById,id:root}=equipment;
  const [selected,setSelected]=useState<string>(root);
  const [expanded,setExpanded]=useState(new Set<string>());
  const [mode,setMode]=useState<Mode>('exterior');
  const [camera,setCamera]=useState<CameraView>('iso');
  const [fit,setFit]=useState(0);
  const [focus,setFocus]=useState(0);
  const [isolated,setIsolated]=useState(false);
  const [section,setSection]=useState<number|null>(null);
  const [concept,setConcept]=useState(true);
  const [playing,setPlaying]=useState(false);
  const [speed,setSpeed]=useState(1);
  const [progress,setProgress]=useState(0);
  const [motion,setMotion]=useState(false);
  const [spread,setSpread]=useState<number|null>(null);
  const [available,setAvailable]=useState(true);
  const [inspector,setInspector]=useState(false);
  const [navigator,setNavigator]=useState(true);
  const [markers,setMarkers]=useState(true);
  const [presentation,setPresentation]=useState<'installed'|'loaded'>('installed');
  const [query,setQuery]=useState('');
  const searchRef=useRef<HTMLInputElement>(null);
  const progressRef=useRef(0);
  const activePart=partById.get(selected)!;
  const groups=useMemo(()=>{
    const children=new Map<string,Part[]>();
    for(const part of parts){
      if(!part.parent)continue;
      const siblings=children.get(part.parent)??[];
      siblings.push(part);children.set(part.parent,siblings);
    }
    return children;
  },[parts]);
  const searchText=query.toLocaleLowerCase().trim();
  const results=parts.filter((part)=>part.parent&&part.label.toLocaleLowerCase().includes(searchText));
  const seek=useCallback((time:number)=>{
    const clamped=Math.min(1,Math.max(0,time));
    progressRef.current=clamped;
    setProgress(clamped);
  },[]);
  const advance=useCallback((delta:number)=>{
    const time=progressRef.current+delta*speed;
    seek(time);
    if(time>=1)setPlaying(false);
  },[seek,speed]);

  function isInterior(id:string){
    let part=partById.get(id);
    while(part){
      if(equipment.interiorRoots.includes(part.id))return true;
      part=part.parent?partById.get(part.parent):undefined;
    }
    return false;
  }
  const isShell=(id:string)=>equipment.exteriorShellParts.some((key)=>key===id);
  const variantForPart=(id:string)=>!equipment.hasPresentation?null:
    ['upper-fascia','foup-a','foup-b','foup-c'].includes(id)?'loaded':
    ['front-mesh','roof-beacon'].includes(id)?'installed':null;
  function select(id:string){
    setSelected(id);setInspector(true);setIsolated(false);setSection(null);
    setMotion(false);setPlaying(false);
    const parents:string[]=[];
    let parent=partById.get(id)?.parent;
    while(parent){parents.push(parent);parent=partById.get(parent)?.parent;}
    setExpanded((previous)=>new Set([...previous,...parents]));
    const variant=variantForPart(id);
    if(variant){setPresentation(variant);setMode('exterior');}
    else if(isInterior(id)){setMode((previous)=>previous==='exterior'?'interior':previous);setConcept(true);}
    else if(isShell(id)||id===equipment.externalCabinetId)setMode('exterior');
  }
  function inspect(id:string){select(id);setFocus((value)=>value+1);}
  function overview(){
    setSelected(root);setIsolated(false);setCamera('iso');setMode('exterior');setSection(null);
    setFit((value)=>value+1);setPlaying(false);setMotion(false);setInspector(false);seek(0);
  }
  function switchMode(next:Mode){
    setMode(next);setIsolated(false);setSection(null);
    if(next==='exterior'){setPlaying(false);setMotion(false);}
    if((next==='exterior'&&isInterior(selected))||(next!=='exterior'&&(isShell(selected)||variantForPart(selected)!==null))){
      setSelected(root);setInspector(false);
    }
  }
  function toggleMotion(){
    if(motion){overview();return;}
    setMotion(true);setMode('interior');setConcept(true);setSection(null);
    setSelected(root);setInspector(false);setCamera('transfer');setIsolated(false);setFit((value)=>value+1);
  }
  function playback(){
    if(playing){setPlaying(false);return;}
    if(progress>=1)seek(0);
    setMode('interior');setConcept(true);setPlaying(true);
  }
  function changePresentation(next:'installed'|'loaded'){
    setPresentation(next);
    const current=variantForPart(selected);
    if(current&&current!==next)overview();
  }
  function seekStage(time:number){setPlaying(false);setMode('interior');setConcept(true);seek(time);}
  const stage=equipment.stageStarts.reduce((active,start,index)=>progress>=start?index:active,0);
  const transferStatus=motion&&concept?equipment.transferStatus(progress):null;
  const showHotspots=available&&selected===root&&(mode==='exterior'||(spread??0)>0)&&camera==='iso'&&section===null&&!motion&&markers;

  useEffect(()=>{
    document.title=equipment.title+' · Equipment 3D OneView';
    const shortcut=(event:globalThis.KeyboardEvent)=>{
      if(event.key!=='/'||event.ctrlKey||event.metaKey||event.altKey||event.target instanceof HTMLInputElement)return;
      event.preventDefault();setNavigator(true);
      requestAnimationFrame(()=>searchRef.current?.focus());
    };
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  },[equipment]);

  function keyboardList(event:KeyboardEvent<HTMLDivElement>){
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
    const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('.part-choice'));
    const position=buttons.indexOf(document.activeElement as HTMLButtonElement);
    if(position<0)return;
    event.preventDefault();
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:position+(event.key==='ArrowUp'?-1:1);
    buttons[Math.max(0,Math.min(buttons.length-1,next))]?.focus();
  }
  function tree(part:Part,level=0){
    const children=groups.get(part.id)??[];
    const open=expanded.has(part.id);
    return <li key={part.id}>
      <div className="part-row" data-active={selected===part.id} style={{paddingInlineStart:10+level*12}}>
        {children.length>0?<button className="branch-toggle" aria-expanded={open} aria-label={part.label+' 하위 항목'} onClick={()=>setExpanded((previous)=>{
          const next=new Set(previous);if(next.has(part.id))next.delete(part.id);else next.add(part.id);return next;
        })}><ViewerIcon name={open?'down':'chevron'} size={13}/></button>:<span className="branch-spacer" />}
        <button className="part-choice" aria-pressed={selected===part.id} onClick={()=>inspect(part.id)} title={part.label}>
          <ViewerIcon name={children.length?'layers':'part'} size={15}/><span>{part.label}</span>
        </button>
      </div>
      {open&&children.length>0&&<ul>{children.map((child)=>tree(child,level+1))}</ul>}
    </li>;
  }

  return <main className="oneview">
    <header className="app-header">
      <div className="wordmark"><span className="brand-symbol"><ViewerIcon name="layers" size={22}/></span><strong>Equipment 3D OneView</strong></div>
      <span className="offline-status"><i/>오프라인</span>
    </header>
    <div className="workspace" data-navigator={navigator}>
      <aside className="navigator" hidden={!navigator} aria-label="설비 및 부품 탐색">
        <div className="catalog">
          <div className="side-heading"><h2>설비 라이브러리</h2><span className="counter">{catalog.length}</span></div>
          <nav className="catalog-list" aria-label="설비 선택">{catalog.map((item)=><button key={item.id}
            className="equipment-option" aria-pressed={item.id===root} onClick={()=>changeEquipment(item)}>
            <EquipmentIcon family={item.id}/><span className="equipment-name"><small>{item.manufacturer}</small><strong>{item.title}</strong></span>
            {item.id===root&&<ViewerIcon name="check" size={14}/>}
          </button>)}</nav>
        </div>
        <section className="navigator-parts" aria-label="부품 목록">
          <div className="side-heading"><h2>부품 탐색</h2><span className="counter">{parts.length-1}</span></div>
          <label className="part-search"><ViewerIcon name="search" size={16}/>
            <input ref={searchRef} type="search" aria-label="영어 부품명 검색" placeholder="부품명 검색" value={query} onChange={(event)=>setQuery(event.target.value)}/>
            {!query&&<kbd>/</kbd>}
          </label>
          <div className="parts-scroll" onKeyDown={keyboardList}>
            {searchText?<ul className="search-results">{results.map((part)=><li key={part.id}><button className="part-choice" aria-pressed={part.id===selected} onClick={()=>{inspect(part.id);setQuery('');}}>
              <ViewerIcon name="part" size={14}/><span>{part.label}</span></button></li>)}</ul>:<ul className="part-tree">{(groups.get(root)??[]).map((part)=>tree(part))}</ul>}
            {searchText&&results.length===0&&<p className="empty-search">일치하는 부품이 없습니다.</p>}
          </div>
        </section>
      </aside>
      <section className="model-workspace" aria-label={equipment.title+' 작업공간'}>
        <header className="model-heading">
          <div><div className="manufacturer">{equipment.manufacturer}</div><div className="model-identity"><h1>{equipment.title}</h1><span className="equipment-category">{equipment.category}</span></div></div>
          <div className="model-actions">
            {!!equipment.explosionMoves.length&&<button className="motion-button explosion-button" aria-expanded={spread!==null} aria-controls="assembly-controls" disabled={!available}
              onClick={()=>setSpread(spread===null?.82:null)}><ViewerIcon name="layers" size={17}/>분해 보기</button>}
            {equipment.hasTransfer&&<button className="motion-button" aria-expanded={motion} onClick={toggleMotion}><ViewerIcon name="flow" size={17}/>웨이퍼 이송</button>}
          </div>
        </header>
        <div className="viewer-body" data-inspector={inspector}>
          <section className="studio" aria-label="3D 뷰어">
            <MachineViewport key={root} equipment={equipment} presentation={presentation} mode={mode} selected={selected} concept={concept} progress={progress}
              playing={playing} spread={spread??0} showTransfer={motion} fit={fit} focus={focus} isolated={isolated} section={section} showHotspots={showHotspots}
              inspect={inspect} available={setAvailable} view={camera} select={select} advance={advance}/>
            {!available&&<div className="canvas-fallback">WebGL을 사용할 수 없습니다. 왼쪽에서 부품 정보를 확인할 수 있습니다.</div>}
            <div className="stage-top">
              <div className="studio-tools"><button className="icon-button" title={navigator?'탐색 닫기':'부품 탐색'} aria-label={navigator?'탐색 닫기':'부품 탐색'} aria-pressed={navigator} onClick={()=>setNavigator(!navigator)}><ViewerIcon name="panel"/></button>
                <span className="tool-divider"/><div className="display-switch" aria-label="표시 모드">{modes.map((item)=><button key={item.id} aria-pressed={mode===item.id} onClick={()=>switchMode(item.id)}><ViewerIcon name={item.icon} size={15}/>{item.label}</button>)}</div>
              </div>
              <div className="studio-tools camera-tools"><label className="camera-control"><select aria-label="카메라 방향" value={camera} onChange={(event)=>{setCamera(event.target.value as CameraView);setFit((value)=>value+1);}}>
                {cameras.map(([id,label])=><option key={id} value={id}>{label} 보기</option>)}</select><ViewerIcon name="down" size={13}/></label>
                <span className="tool-divider"/><button className="icon-button" title="전체 맞춤" aria-label="전체 맞춤" onClick={overview}><ViewerIcon name="fit"/></button>
              </div>
            </div>
            <div className="stage-bottom">
              {selected!==root||motion?<button className="stage-chip" onClick={overview}><ViewerIcon name="reset" size={15}/>전체 모델</button>:
                <button className="stage-chip marker-switch" aria-pressed={markers} onClick={()=>setMarkers(!markers)}><ViewerIcon name="marker" size={15}/>모듈 표시점</button>}
              {mode!=='exterior'&&(motion||!spread||selected!==root)&&<label className="stage-chip"><input type="checkbox" checked={concept} onChange={(event)=>{setConcept(event.target.checked);if(!event.target.checked)setPlaying(false);}}/>개념 구동부</label>}
              {equipment.hasPresentation&&mode==='exterior'&&<div className="variant-switch" aria-label="CG6300 외관 구성">
                <button aria-pressed={presentation==='installed'} onClick={()=>changePresentation('installed')}>판매 구성</button>
                <button aria-pressed={presentation==='loaded'} onClick={()=>changePresentation('loaded')}>FOUP 탑재</button>
              </div>}
            </div>
          </section>
          {inspector&&<aside className="inspector" aria-label="부품 상세">
            <div className="inspector-top"><span>{selected===root?'모델 정보':'선택한 부품'}</span><button className="plain-icon" aria-label="부품 상세 닫기" onClick={()=>{setInspector(false);if(selected!==root)overview();}}><ViewerIcon name="close" size={16}/></button></div>
            <div className="inspector-content"><h2>{activePart.label}</h2>
              <div className="evidence-state"><span>확인 수준</span><strong>{activePart.confidence}</strong></div>
              <p className="part-note">{activePart.note}</p>
              {!!activePart.specs?.length&&<dl className="part-specs" aria-label="부품 사양">{activePart.specs.map(({label,value,source},index)=><div key={index}>
                <dt>{label}</dt><dd>{value}{source&&<small>{source}</small>}</dd>
              </div>)}</dl>}
              {activePart.parent&&<div className="parent-assembly"><span>상위 구조</span><button onClick={()=>activePart.parent===root?overview():inspect(activePart.parent!)}>{partById.get(activePart.parent)?.label}<ViewerIcon name="chevron" size={13}/></button></div>}
              {selected!==root&&<div className="inspect-tools"><h3>보기 도구</h3>
                <div className="inspect-grid">
                  <button onClick={()=>setFocus((value)=>value+1)}><ViewerIcon name="focus"/>부품 확대</button>
                  <button aria-pressed={isolated} onClick={()=>setIsolated(!isolated)}><ViewerIcon name="isolate"/>{isolated?'격리 해제':'격리'}</button>
                  <button aria-pressed={section!==null} onClick={()=>setSection(section===null?1.38:null)}><ViewerIcon name="slice"/>단면</button>
                </div>
                {section!==null&&<label className="section-control">단면 높이<input type="range" aria-label="단면 높이" min=".35" max="2.45" step=".01" value={section} onChange={(event)=>setSection(Number(event.target.value))}/></label>}
                {selected===equipment.externalCabinetId&&<button className="cabinet-action" onClick={()=>{setMode(mode==='exterior'?'interior':'exterior');setSection(null);}}><ViewerIcon name="layers" size={14}/>{mode==='exterior'?'캐비닛 내부 보기':'캐비닛 외관 보기'}</button>}
              </div>}
            </div>
          </aside>}
        </div>
        {spread!==null&&<section className="assembly-controls" id="assembly-controls" aria-label="조립과 분해">
          <button aria-pressed={spread===0} onClick={()=>setSpread(0)}>조립</button>
          <input type="range" aria-label="분해 정도" aria-valuetext={Math.round(spread*100)+'% 분해'} min="0" max="1" step=".01"
            value={spread} onChange={(event)=>setSpread(Number(event.target.value))}/>
          <button aria-pressed={spread===1} onClick={()=>setSpread(1)}>최대 분해</button>
          <span>{motion?'이송 모듈은 조립 위치에 표시':'분해 간격은 설명용'}</span>
        </section>}
        {motion&&<section className="motion-panel" aria-label="웨이퍼 이송 개념 애니메이션">
          <div className="motion-caption"><strong>웨이퍼 이송</strong><span>{equipment.hasReplacementGeometry?'사내 시각화':'Concept / Inferred'}</span></div>
          <div className="transport"><button aria-label={playing?'일시정지':'재생'} title={playing?'일시정지':'재생'} onClick={playback} disabled={!available}><ViewerIcon name={playing?'pause':'play'} size={17}/></button><button aria-label="초기화" title="초기화" onClick={()=>seekStage(0)}><ViewerIcon name="reset" size={16}/></button>
            <select aria-label="재생 속도" value={speed} onChange={(event)=>setSpeed(Number(event.target.value))}>
              <option value={.5}>0.5×</option><option value={1}>1×</option>
            </select>
          </div>
          <div className="timeline"><input type="range" aria-label="웨이퍼 이송 진행률" min="0" max="1" step=".001" value={progress} onChange={(event)=>seekStage(Number(event.target.value))}/>
            <div className="timeline-steps">{equipment.transferStages.map((name,index)=><button key={index} aria-pressed={stage===index} onClick={()=>seekStage(equipment.stageStarts[index])}>{name}</button>)}</div>
            {transferStatus&&<dl className="transfer-state" aria-label="이송 상태">
              <div className="wafer-support"><dt>웨이퍼 지지</dt><dd>{transferStatus.support}</dd></div>
              <div><dt>Atmosphere Gate</dt><dd data-position={gateLabel(transferStatus.atmosphere)}>{gateLabel(transferStatus.atmosphere)}</dd></div>
              <div><dt>Vacuum Gate</dt><dd data-position={gateLabel(transferStatus.vacuum)}>{gateLabel(transferStatus.vacuum)}</dd></div>
            </dl>}
          </div>
        </section>}
        <footer className="status-line"><span><ViewerIcon name="rotate" size={15}/>드래그 회전<span className="status-separator">·</span>휠 확대<span className="status-separator">·</span>오른쪽 드래그 이동</span>
          <span>{equipment.hasModelPack?'사내 설비 데이터 적용':<>공개자료 기반 모델<span className="status-separator">/</span>일부 형상·치수 추정</>}</span></footer>
      </section>
    </div>
  </main>;
}
