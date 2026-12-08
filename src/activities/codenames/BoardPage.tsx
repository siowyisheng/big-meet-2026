// The Board: the 25 Word Cards on the shared laptop, plus a tray of Cover Tiles to drag onto them.
// The Board never consults the Key: tiles are placed by hand as the Spymasters call them.
import { useCallback, useEffect, useMemo, useState, type DragEvent } from 'react';
import { Link } from 'react-router';
import { KIND_NAME, KINDS, TEAM_NAME, newGame, swapWord, type Game, type Kind } from './game';
import { coverTilesFor, EMBLEM, type CoverTile } from './coverTiles';
import { fetchLiveGame, publishGame, type Storage } from './liveGame';
import { WORD_LIST } from './wordList';
import './codenames.css';

/** Which Cover Tile (by id) sits on which Word Card (by index). */
type Placements = Record<number, string>;

const PLACEMENTS_KEY = 'codenames:placements';
const DRAG_TYPE = 'application/x-cover-tile';

function loadPlacements(gameId: string): Placements {
  try {
    const saved = JSON.parse(localStorage.getItem(PLACEMENTS_KEY) ?? 'null');
    return saved?.gameId === gameId ? saved.placements : {};
  } catch {
    return {};
  }
}

export function BoardPage() {
  const [game, setGame] = useState<Game | null>(null);
  const [storage, setStorage] = useState<Storage | null>(null);
  const [placements, setPlacements] = useState<Placements>({});
  const [dropTarget, setDropTarget] = useState<number | 'tray' | null>(null);

  const startNewGame = useCallback(async () => {
    const g = newGame(WORD_LIST);
    setGame(g);
    setPlacements({});
    setStorage(await publishGame(g));
  }, []);

  useEffect(() => {
    fetchLiveGame().then(({ game: live, storage: s }) => {
      if (!live) return startNewGame();
      setGame(live);
      setStorage(s);
      setPlacements(loadPlacements(live.id));
    });
  }, [startNewGame]);

  useEffect(() => {
    if (game) localStorage.setItem(PLACEMENTS_KEY, JSON.stringify({ gameId: game.id, placements }));
  }, [game, placements]);

  const tiles = useMemo(() => (game ? coverTilesFor(game.startingTeam) : []), [game]);
  const tileById = useMemo(() => new Map(tiles.map((t) => [t.id, t])), [tiles]);
  const placedIds = new Set(Object.values(placements));
  const trayByKind = Object.fromEntries(
    KINDS.map((k) => [k, tiles.filter((t) => t.kind === k && !placedIds.has(t.id))]),
  ) as Record<Kind, CoverTile[]>;

  const placeTile = (tileId: string, cardIndex: number) =>
    setPlacements((prev) => {
      const next = Object.fromEntries(Object.entries(prev).filter(([, id]) => id !== tileId));
      next[cardIndex] = tileId; // a tile already on this card goes back to the tray
      return next;
    });

  const returnTile = (tileId: string) =>
    setPlacements((prev) => Object.fromEntries(Object.entries(prev).filter(([, id]) => id !== tileId)));

  const onDragStart = (e: DragEvent, tileId: string) => {
    e.dataTransfer.setData(DRAG_TYPE, tileId);
    e.dataTransfer.effectAllowed = 'move';
  };
  const dropProps = (target: number | 'tray', onTile: (tileId: string) => void) => ({
    onDragOver: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
      e.preventDefault();
      setDropTarget(target);
    },
    onDragLeave: () => setDropTarget((t) => (t === target ? null : t)),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDropTarget(null);
      const tileId = e.dataTransfer.getData(DRAG_TYPE);
      if (tileId) onTile(tileId);
    },
  });

  const swapWordAt = async (index: number) => {
    if (!game) return;
    const g = swapWord(game, index, WORD_LIST);
    setGame(g);
    setStorage(await publishGame(g));
  };

  const confirmNewGame = () => {
    if (window.confirm('Start a New Game? This replaces the Board and the Spymasters’ Key.')) startNewGame();
  };
  const toggleFullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  if (!game) return <div className="cn-loading">Summoning the Board…</div>;

  const assassinFound = trayByKind.assassin.length === 0;
  const winner = (['red', 'blue'] as const).find((t) => trayByKind[t].length === 0);

  return (
    <div className="cn-board-page">
      <header className="cn-topbar">
        <Link to="/" className="cn-home">← Big Meet</Link>
        <h1>Genshin Codenames</h1>
        <div className={`cn-starter cn-${game.startingTeam}`}>
          <img src={EMBLEM[game.startingTeam]} alt="" />
          {TEAM_NAME[game.startingTeam]} goes first
        </div>
        {assassinFound && <div className="cn-banner cn-assassin">Ronova has been found!</div>}
        {!assassinFound && winner && (
          <div className={`cn-banner cn-${winner}`}>{TEAM_NAME[winner]} found all their words!</div>
        )}
        <div className="cn-actions">
          <button className="ghost" onClick={toggleFullscreen}>Fullscreen</button>
          <button onClick={confirmNewGame}>New Game</button>
        </div>
      </header>

      <main className="cn-board">
        {game.words.map((word, i) => {
          const tile = placements[i] ? tileById.get(placements[i]) : undefined;
          return (
            <div
              key={i}
              className={`cn-word-card ${dropTarget === i ? 'cn-drop' : ''}`}
              {...dropProps(i, (id) => placeTile(id, i))}
            >
              <span className="cn-word">{word}</span>
              {!tile && (
                <button className="cn-swap" title="Swap this word for another" aria-label={`Swap ${word}`} onClick={() => swapWordAt(i)}>
                  ↻
                </button>
              )}
              {tile && (
                <div
                  className={`cn-tile cn-placed cn-${tile.kind}`}
                  draggable
                  onDragStart={(e) => onDragStart(e, tile.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    returnTile(tile.id);
                  }}
                  title={`${tile.label}: drag back to the tray or right-click to remove`}
                >
                  <img src={tile.art} alt={tile.label} draggable={false} />
                  <span className="cn-tile-word">{word}</span>
                </div>
              )}
            </div>
          );
        })}
      </main>

      <aside className={`cn-tray ${dropTarget === 'tray' ? 'cn-drop' : ''}`} {...dropProps('tray', returnTile)}>
        {KINDS.map((kind) => {
          const left = trayByKind[kind];
          const next = left[0];
          return (
            <div key={kind} className="cn-stack">
              <div className="cn-stack-label">
                {KIND_NAME[kind]} <strong>{left.length}</strong>
              </div>
              {next ? (
                <div
                  className={`cn-tile cn-${kind}`}
                  draggable
                  onDragStart={(e) => onDragStart(e, next.id)}
                  title={`Drag onto a Word Card`}
                >
                  <img src={next.art} alt={next.label} draggable={false} />
                </div>
              ) : (
                <div className="cn-tile cn-empty">—</div>
              )}
            </div>
          );
        })}
        <p className="cn-tray-hint">
          Spymasters: <strong>{location.host}/codenames/key</strong>
          {storage === 'this-browser' && <em> (server store not set up: Key only works in this browser)</em>}
        </p>
      </aside>
    </div>
  );
}
