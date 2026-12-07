import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import OneView from './OneView';
import { loadEquipmentCatalog } from './model/pack-catalog';

const root=createRoot(document.getElementById('root')!);
loadEquipmentCatalog().then(catalog=>root.render(<StrictMode><OneView catalog={catalog}/></StrictMode>))
  .catch((error:unknown)=>{
    root.render(<main role="alert"><h1>3D 모델을 열 수 없습니다</h1><p>{error instanceof Error?error.message:String(error)}</p></main>);
  });
