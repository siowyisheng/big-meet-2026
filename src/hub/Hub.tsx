import { Link } from 'react-router';
import { setPlayerName, usePlayerName } from '../shared/player';
import { StandingsPanel } from './StandingsPanel';
import './hub.css';

interface Activity {
  name: string;
  blurb: string;
  /** Paths in this site, or full URLs for Activities hosted elsewhere (opened in a new tab). */
  links: { to: string; label: string }[];
  art: string;
}

// Add each new Activity here.
const ACTIVITIES: Activity[] = [
  {
    name: 'Genshin Codenames',
    blurb: 'Two teams, 25 words, one Ronova to avoid.',
    links: [
      { to: '/codenames', label: 'Board (laptop)' },
      { to: '/codenames/key', label: 'Spymaster Key (phones)' },
    ],
    art: '/art/codenames/pyro-hu-tao.webp',
  },
  {
    name: 'Teyvat Trapwords',
    blurb: 'Climb four Floors of the Abyss. Describe the word, dodge the Traps.',
    links: [
      { to: '/trapwords', label: 'TV board (laptop)' },
      { to: '/trapwords/mondstadt', label: 'Team Mondstadt (phones)' },
      { to: '/trapwords/liyue', label: 'Team Liyue (phones)' },
    ],
    art: '/art/trapwords/floor12-array.webp',
  },
  {
    name: 'Genshin Jeopardy',
    blurb: 'Pick a Category, buzz first, win millions of Mora.',
    links: [
      { to: '/jeopardy', label: 'TV (laptop)' },
      { to: '/jeopardy/buzz', label: 'Buzzer (phones)' },
      { to: '/jeopardy/author', label: 'Write Clues (Host)' },
    ],
    art: '/art/jeopardy/mora.webp',
  },
  {
    name: 'Fontaine Betting Battle',
    blurb: 'Guess the number, then bet on the closest Guess without going over.',
    links: [
      { to: '/fontaine', label: 'TV (laptop)' },
      { to: '/fontaine/play', label: 'Play (phones)' },
      { to: '/fontaine/author', label: 'Write Questions (Host)' },
    ],
    art: '/art/fontaine/furina.webp',
  },
  {
    name: 'Just One Unlimited',
    blurb: 'Everyone writes a one-word clue; matching clues cancel out.',
    links: [{ to: 'https://siowyisheng.github.io/just-one-unlimited/', label: 'Open Just One Unlimited ↗' }],
    art: '/art/codenames/pyro-klee.webp',
  },
];

export function Hub() {
  const name = usePlayerName();
  const changeName = () => {
    const next = window.prompt('Your name (used across all activities on this device):', name);
    if (next !== null && next.trim()) setPlayerName(next);
  };
  return (
    <main className="hub">
      <header className="hub-header">
        <h1>Genshin Big Meet 2026</h1>
        <p className="hub-player">
          {name ? <>You are <strong>{name}</strong> </> : 'You haven\'t entered a name yet. '}
          <button className="hub-link" onClick={changeName}>{name ? 'change' : 'enter your name'}</button>
        </p>
      </header>
      <div className="hub-body">
      <section className="hub-activities">
        {ACTIVITIES.map((a) => (
          <article key={a.name} className="hub-card">
            <img src={a.art} alt="" />
            <div>
              <h2>{a.name}</h2>
              <p>{a.blurb}</p>
              <nav>
                {a.links.map((l) =>
                  l.to.startsWith('http') ? (
                    <a key={l.to} href={l.to} target="_blank" rel="noopener noreferrer">
                      {l.label}
                    </a>
                  ) : (
                    <Link key={l.to} to={l.to}>
                      {l.label}
                    </Link>
                  ),
                )}
              </nav>
            </div>
          </article>
        ))}
      </section>
      <StandingsPanel />
      </div>
    </main>
  );
}
