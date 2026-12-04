import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import { MachineViewport, type CameraView, type Mode } from './components/MachineViewport';
import { parts, partById, sourceLinks, type Part } from './model/parts';
import { transferStages } from './model/machine';
import './oneview.css';
import './review.css';

const cameras: [CameraView,string][]=[['iso','사시'],['front','정면'],['side','측면'],['rear','후면'],['top','상단'],['transfer','이송 경로']];
const views: [Mode,string][]=[['exterior','외관'],['interior','내부'],['cad','와이어프레임']];
const stageStarts=[0,.15,.35,.54,.69];
const interiorRoots = ['process-bay','wafer-handling','service-lines','cabinet-rack','cabinet-connectors','cabinet-fans'];
const exteriorShellParts = ['enclosure','side-panels','transfer-side-cover','front-mesh','service-panel','cabinet-enclosure'];
const defaultOpen=['cg6300','load-port-assembly','process-bay'];

function isInterior(id: string){
  let part: string|null|undefined=id;
  while(part){
    if(interiorRoots.includes(part))return true;
    part=partById.get(part)?.parent;
  }
  return false;
}

export default function OneView() {
  const [selected,setSelected]=useState('cg6300');
  const [open,setOpen]=useState(new Set(defaultOpen));
  const [mode,setMode]=useState<Mode>('exterior');
  const [camera,setCamera]=useState<CameraView>('iso');
  const [fit,setFit]=useState(0);
  const [concept,setConcept]=useState(true);
  const [playing,setPlaying]=useState(false);
  const [progress,setProgress]=useState(0);
  const [available,setAvailable]=useState(true);
  const [query,setQuery]=useState('');
  const [info,setInfo]=useState<'part'|'evidence'>('part');
  const [drawer,setDrawer]=useState<'tree'|'details'|null>(null);
  const [motion,setMotion]=useState(false);
  const [isolated,setIsolated]=useState(false);
  const [focus,setFocus]=useState(0);
  const [section,setSection]=useState<number|null>(null);
  const progressRef=useRef(0);
  const seek=useCallback((value:number)=>{
    progressRef.current=Math.max(0,Math.min(1,value));
    setProgress(progressRef.current);
  },[]);
  const advance=useCallback((delta:number)=>{
    const value=progressRef.current+delta;
    seek(value);
    if(value>=1)setPlaying(false);
  },[seek]);
  const select=useCallback((id:string)=>{
    setSelected(id);setInfo('part');setIsolated(false);setSection(null);
    const ancestors:string[]=[];
    let parent=partById.get(id)?.parent;
    while(parent){ancestors.push(parent);parent=partById.get(parent)?.parent;}
    setOpen((previous)=>new Set([...previous,...ancestors]));
    if(isInterior(id)) {
      setMode((previous)=>previous==='exterior'?'interior':previous);
      setConcept(true);
    }
    if(exteriorShellParts.includes(id)||id==='rear-cabinet'){setMode('exterior');setPlaying(false);}
  },[]);
  const pickPart=useCallback((id:string)=>{
    select(id);
    setDrawer('details');
  },[select]);
  const inspect=useCallback((id:string)=>{
    pickPart(id);
    setFocus((value)=>value+1);
  },[pickPart]);
  const option=partById.get(selected)!;
  const filter=query.trim().toLowerCase();
  const matches=parts.filter((part)=>part.label.toLowerCase().includes(filter));
  function movePartFocus(event:KeyboardEvent<HTMLDivElement>){
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
    const rows=[...event.currentTarget.querySelectorAll<HTMLButtonElement>('.part-choice, .search-result')];
    const position=rows.indexOf(document.activeElement as HTMLButtonElement);
    if(position<0)return;
    event.preventDefault();
    const next=event.key==='Home'?0:event.key==='End'?rows.length-1:position+(event.key==='ArrowUp'?-1:1);
    rows[Math.max(0,Math.min(rows.length-1,next))]?.focus();
  }
  function drawTree(part:Part, depth=0) {
    const children=parts.filter((candidate)=>candidate.parent===part.id);
    const expanded=open.has(part.id);
    return <li key={part.id}>
      <div className={'tree-row'+(part.id===selected?' chosen':'')} style={{paddingInlineStart:8+depth*12}}>
        {children.length>0
          ? <button className="branch" aria-label={part.label+' 하위 항목'} aria-expanded={expanded} onClick={()=>setOpen((previous)=>{
            const next=new Set(previous); if(next.has(part.id))next.delete(part.id);else next.add(part.id);return next;
          })}>{expanded?'⌄':'›'}</button>
          : <span className="branch-dot">·</span>}
        <button className="part-choice" aria-pressed={part.id===selected} onClick={()=>select(part.id)}>{part.label}</button>
        {part.confidence!=='Observed'&&<span className="part-dot" title={part.confidence} />}
      </div>
      {children.length>0&&expanded&&<ul>{children.map((child)=>drawTree(child,depth+1))}</ul>}
    </li>;
  }
  const stage=stageStarts.reduce((active,start,index)=>progress>=start?index:active,0);
  function play() {
    if(playing){setPlaying(false);return;}
    if(progress>=1)seek(0);
    setMode((previous)=>previous==='exterior'?'interior':previous);
    setConcept(true);setPlaying(true);setSection(null);setIsolated(false);
  }
  const toggleDrawer=(next:'tree'|'details')=>setDrawer((active)=>active===next?null:next);
  const resetView=()=>{
    setSelected('cg6300');setIsolated(false);setCamera('iso');setMode('exterior');
    setFit((value)=>value+1);setPlaying(false);setSection(null);setMotion(false);setDrawer(null);seek(0);
  };
  const toggleMotion=()=>{
    if(motion){setMotion(false);setPlaying(false);return;}
    setMotion(true);setMode('interior');setConcept(true);setSection(null);
    setSelected('cg6300');setDrawer(null);setCamera('transfer');
    setIsolated(false);setFit((value)=>value+1);
  };
  const switchMode=(id:Mode)=>{
    setMode(id);setIsolated(false);setSection(null);
    if(id==='exterior')setPlaying(false);
    if((id==='exterior'&&isInterior(selected))||(id!=='exterior'&&exteriorShellParts.includes(selected)))setSelected('cg6300');
  };
  const showHotspots=available&&selected==='cg6300'&&mode==='exterior'&&camera==='iso'&&section===null&&drawer===null&&!motion;

  return <main className="oneview">
    <header className="ov-header">
      <div className="ov-brand"><span aria-hidden="true" className="ov-mark">◈</span><strong>Equipment <em>3D OneView</em></strong></div>
      <span className="offline-tag"><i /> 오프라인 뷰어</span>
    </header>
    <div className="review-heading">
      <div className="ov-title"><span className="equipment-category">CD-SEM</span><h1>Hitachi CG6300</h1><p>공개 실물 자료 기반 설비 모델</p></div>
      <nav className="review-actions" aria-label="작업 영역">
        <button aria-expanded={drawer==='tree'} aria-controls="equipment-parts" onClick={()=>toggleDrawer('tree')}>부품 탐색</button>
        <button aria-expanded={drawer==='details'} aria-controls="equipment-details" onClick={()=>toggleDrawer('details')}>{selected==='cg6300'?'모델 정보':'부품 상세'}</button>
        <button className="motion-toggle" aria-expanded={motion} aria-controls="equipment-motion" onClick={toggleMotion}>웨이퍼 이송</button>
      </nav>
    </div>
    <div className="ov-workspace" data-drawer={drawer??'none'}>
      <aside hidden={drawer!=='tree'} id="equipment-parts" className="ov-panel part-panel" aria-label="부품 목록">
        <div className="panel-title"><h2>부품 구조 <span className="panel-count">{parts.length-1}</span></h2><button className="drawer-close" aria-label="부품 목록 닫기" onClick={()=>setDrawer(null)}>×</button></div>
        <input className="part-search" type="search" aria-label="영어 부품명 검색" placeholder="영어 부품명 검색" value={query} onChange={(e)=>setQuery(e.target.value)} />
        <div className="part-list" onKeyDown={movePartFocus}>
          {filter?<ul>{matches.map((part)=><li key={part.id}><button className="search-result" onClick={()=>{select(part.id);setQuery('');}}>{part.label}</button></li>)}</ul>
            : <ul>{drawTree(parts[0])}</ul>}
          {filter&&!matches.length&&<p className="no-parts">일치하는 부품이 없습니다.</p>}
        </div>
      </aside>
      <section className="ov-stage" aria-label="3D 뷰어">
        <MachineViewport {...{mode,selected,concept,progress,playing,fit,focus,isolated,section,showHotspots,inspect,available:setAvailable,view:camera,select:pickPart,advance}} />
        {!available&&<div className="canvas-fallback">이 브라우저에서 WebGL을 사용할 수 없습니다.<br />부품 목록과 공개 근거는 계속 볼 수 있습니다.</div>}
        <div className="stage-header">
          <div className="display-switch" aria-label="표시 모드">{views.map(([id,label])=><button key={id} aria-pressed={mode===id} onClick={()=>switchMode(id)}>{label}</button>)}</div>
          <div className="camera-switch"><select aria-label="카메라 방향" value={camera} onChange={(event)=>{setCamera(event.target.value as CameraView);setFit((v)=>v+1);}}>{cameras.map(([id,label])=><option key={id} value={id}>{label} 보기</option>)}</select><button onClick={resetView}>전체 맞춤</button></div>
        </div>
        {selected!=='cg6300'&&<div className="selection-bar">
          <strong>{option.label}</strong>
          <div className="selection-actions">
            <button onClick={()=>setFocus((value)=>value+1)}>부품 확대</button>
            <button aria-pressed={isolated} onClick={()=>setIsolated((value)=>!value)}>{isolated?'격리 해제':'격리'}</button>
            <button aria-pressed={section!==null} onClick={()=>setSection((height)=>height===null?1.38:null)}>단면</button>
            <button onClick={()=>{setInfo('evidence');setDrawer('details');}}>근거</button>
          </div>
        </div>}
        <div className="stage-footer">
          <div className="stage-legend"><span className="axis-label">X <i>Y</i> <b>Z</b></span><span>드래그 회전 · 휠 확대 · 오른쪽 드래그 이동</span></div>
          {section!==null&&<label className="section-slider">단면 높이<input type="range" aria-label="단면 높이" min=".35" max="2.3" step=".01" value={section} onChange={(event)=>setSection(Number(event.target.value))} /></label>}
          {mode!=='exterior'&&<label className="concept-switch"><input type="checkbox" checked={concept} onChange={(e)=>{setConcept(e.target.checked);if(!e.target.checked)setPlaying(false);}} /> 개념 구동부</label>}
        </div>
      </section>
      <aside hidden={drawer!=='details'} id="equipment-details" className="ov-panel info-panel" aria-label="부품 상세">
        <div className="panel-title"><h2>선택 상세</h2><button className="drawer-close" aria-label="부품 상세 닫기" onClick={()=>setDrawer(null)}>×</button></div>
        <div className="info-tabs"><button aria-pressed={info==='part'} onClick={()=>setInfo('part')}>부품 정보</button><button aria-pressed={info==='evidence'} onClick={()=>setInfo('evidence')}>공개 근거</button></div>
        {info==='part'?<div className="detail">
          <span className={'confidence '+(option.confidence==='Observed'?'observed':'inferred')}>{option.confidence}</span>
          <h2>{option.label}</h2>
          <p>{option.note}</p>
          <dl><dt>Component ID</dt><dd>{option.id}</dd><dt>참조 보기</dt><dd>{option.evidence.join(' · ')}</dd></dl>
          {option.id==='rear-cabinet'&&<button className="plain-action" onClick={()=>{setMode((v)=>v==='exterior'?'interior':'exterior');setSection(null);}}>{mode==='exterior'?'캐비닛 내부 보기':'캐비닛 외관 보기'}</button>}
          <button className="plain-action" onClick={()=>setInfo('evidence')}>이 부품의 출처 보기</button>
        </div>:<div className="detail">
          <h2>{option.label}</h2>
          <p>원문 열기에는 인터넷 연결이 필요합니다. 모델은 로컬에서 계속 실행됩니다.</p>
          <ul className="evidence-links">{option.evidence.map((id)=>{
            const item=sourceLinks[id];
            return item&&<li key={id}><a href={item.url} target="_blank" rel="noreferrer"><strong>{id}</strong>{item.label}</a></li>;
          })}</ul>
        </div>}
      </aside>
    </div>
    <section hidden={!motion} id="equipment-motion" className="ov-timeline" aria-label="웨이퍼 이송 개념 애니메이션">
      <div className="timeline-summary"><strong>웨이퍼 이송</strong><span>Concept / Inferred</span></div>
      <div className="transport"><button className="play" onClick={play} disabled={!available}>{playing?'일시정지':'재생'}</button><button onClick={()=>{setPlaying(false);seek(0);}}>초기화</button></div>
      <div className="timeline-body">
        <input type="range" min="0" max="1" step=".001" value={progress} aria-label="웨이퍼 이송 진행률" onChange={(e)=>{setPlaying(false);setMode((v)=>v==='exterior'?'interior':v);setConcept(true);seek(Number(e.target.value));}} />
        <div className="timeline-steps">{transferStages.map((name,index)=><button key={name} aria-pressed={stage===index} onClick={()=>{setPlaying(false);setMode((v)=>v==='exterior'?'interior':v);setConcept(true);seek(stageStarts[index]);}}>{name}</button>)}</div>
      </div>
    </section>
    <footer className="ov-footer">공개 실물 자료 기반 시각화 · 웨이퍼 직경 외 외형 치수는 추정 · 제작·정비 판단용 사용 금지</footer>
  </main>;
}
