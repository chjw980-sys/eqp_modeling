import { useCallback, useMemo, useState } from 'react';
import { Viewer } from './components/Viewer';
import { assemblies, confidenceLabel, evidence } from './data/cg6300';
import './styles.css';

type ViewMode = 'exterior' | 'cad' | 'evidence';

export default function App() {
  const [selectedId, setSelectedId] = useState('foup-bank');
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [isAnimating, setIsAnimating] = useState(false);
  const select = useCallback((id: string) => setSelectedId(id), []);
  const selected = useMemo(
    () => assemblies.find((item) => item.id === selectedId) ?? assemblies[0],
    [selectedId],
  );
  const selectedEvidence = evidence.filter((item) => selected.evidenceIds.includes(item.id));

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">EQUIPMENT 3D ONEVIEW</p>
          <h1>Hitachi CG6300 <span>공개자료 기반 개념 모델</span></h1>
        </div>
        <div className="status-pill"><i /> 오프라인 준비 · 외부 런타임 요청 없음</div>
      </header>

      <section className="workspace">
        <aside className="navigator panel">
          <div className="panel-heading">
            <p>ASSEMBLY</p>
            <span>{assemblies.length - 1} PARTS</span>
          </div>
          <div className="tree" role="tree" aria-label="설비 부품 계층">
            {assemblies.slice(1).map((item) => (
              <button
                className={selectedId === item.id ? 'tree-item active' : 'tree-item'}
                key={item.id}
                onClick={() => select(item.id)}
                style={{ paddingLeft: item.parentId === 'measurement' || item.parentId === 'transfer' ? 32 : 16 }}
                role="treeitem"
                aria-selected={selectedId === item.id}
              >
                <span className={`confidence-dot ${item.confidence}`} />
                <span>{item.name}</span>
                <small>{confidenceLabel[item.confidence]}</small>
              </button>
            ))}
          </div>
          <div className="legend">
            <span><i className="confirmed" /> 공개 확인</span>
            <span><i className="inferred" /> 개념·추정</span>
            <span><i className="unverified" /> 미확인</span>
          </div>
        </aside>

        <section className="viewport-panel">
          <div className="view-tabs" aria-label="보기 모드">
            {(['exterior', 'cad', 'evidence'] as ViewMode[]).map((mode) => (
              <button key={mode} className={viewMode === mode ? 'active' : ''} onClick={() => setViewMode(mode)}>
                {mode === 'exterior' ? '외관' : mode === 'cad' ? 'CAD' : '근거'}
              </button>
            ))}
          </div>
          {viewMode === 'evidence' ? (
            <div className="evidence-board">
              <p className="eyebrow">EVIDENCE VIEW</p>
              <h2>재배포 대신 출처 연결</h2>
              <p>제조사 이미지와 PDF는 저장소에 포함하지 않습니다. 아래 공개 출처가 확인하는 범위만 모델 메타데이터에 연결했습니다.</p>
              <div className="evidence-grid">
                {evidence.map((item) => (
                  <article key={item.id}>
                    <span>{item.id}</span>
                    <h3>{item.title}</h3>
                    <p>{item.confirms}</p>
                    <a href={item.url} target="_blank" rel="noreferrer">공개 원문 열기 ↗</a>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <Viewer selectedId={selectedId} onSelect={select} isAnimating={isAnimating} cadMode={viewMode === 'cad'} />
          )}
          <div className="viewport-toolbar">
            <button className={isAnimating ? 'primary active' : 'primary'} onClick={() => setIsAnimating((value) => !value)}>
              {isAnimating ? '■ 이송 정지' : '▶ 개념 이송 재생'}
            </button>
            <span>드래그 회전 · 휠 확대 · 파트 클릭 선택</span>
          </div>
        </section>

        <aside className="inspector panel">
          <div className="panel-heading"><p>INSPECTOR</p><span>{selected.id}</span></div>
          <div className="inspector-content">
            <span className={`confidence-badge ${selected.confidence}`}>{confidenceLabel[selected.confidence]}</span>
            <h2>{selected.name}</h2>
            <p>{selected.description}</p>
            <dl>
              <div><dt>모델 상태</dt><dd>초기 개념 모델</dd></div>
              <div><dt>제작/정비 사용</dt><dd>금지</dd></div>
              <div><dt>근거 연결</dt><dd>{selectedEvidence.length}개</dd></div>
            </dl>
            <h3>연결된 공개 근거</h3>
            {selectedEvidence.map((item) => (
              <a className="evidence-link" href={item.url} target="_blank" rel="noreferrer" key={item.id}>
                <small>{item.id}</small>
                <span>{item.title}</span>
              </a>
            ))}
          </div>
        </aside>
      </section>

      <footer>
        <strong>주의</strong> 내부 구조·치수·이송 경로는 공개 확인이 없으면 개념 표현입니다. 사내 반입과 사용은 회사 승인 후 진행하세요.
      </footer>
    </main>
  );
}
