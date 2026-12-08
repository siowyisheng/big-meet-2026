import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { Hub } from './hub/Hub';
import { BoardPage } from './activities/codenames/BoardPage';
import { KeyPage } from './activities/codenames/KeyPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/codenames" element={<BoardPage />} />
        <Route path="/codenames/key" element={<KeyPage />} />
        <Route path="*" element={<Hub />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
