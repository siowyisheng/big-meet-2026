import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { Hub } from './hub/Hub';
import { BoardPage } from './activities/codenames/BoardPage';
import { KeyPage } from './activities/codenames/KeyPage';
import { TvBoardPage } from './activities/trapwords/TvBoardPage';
import { TeamRoomPage } from './activities/trapwords/TeamRoomPage';
import { JeopardyTvPage } from './activities/jeopardy/JeopardyTvPage';
import { BuzzerPage } from './activities/jeopardy/BuzzerPage';
import { AuthorPage } from './activities/jeopardy/AuthorPage';
import { FontaineTvPage } from './activities/fontaine/FontaineTvPage';
import { PlayPage as FontainePlayPage } from './activities/fontaine/PlayPage';
import { AuthorPage as FontaineAuthorPage } from './activities/fontaine/AuthorPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/codenames" element={<BoardPage />} />
        <Route path="/codenames/key" element={<KeyPage />} />
        <Route path="/trapwords" element={<TvBoardPage />} />
        <Route path="/trapwords/:team" element={<TeamRoomPage />} />
        <Route path="/jeopardy" element={<JeopardyTvPage />} />
        <Route path="/jeopardy/buzz" element={<BuzzerPage />} />
        <Route path="/jeopardy/author" element={<AuthorPage />} />
        <Route path="/fontaine" element={<FontaineTvPage />} />
        <Route path="/fontaine/play" element={<FontainePlayPage />} />
        <Route path="/fontaine/author" element={<FontaineAuthorPage />} />
        <Route path="*" element={<Hub />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
