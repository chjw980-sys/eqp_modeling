import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import OneView from './OneView';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OneView />
  </StrictMode>,
);
