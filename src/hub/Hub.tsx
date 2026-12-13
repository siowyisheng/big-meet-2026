import { useState } from 'react';
import { Link } from 'react-router';
import { setPlayerName, usePlayerName } from '../shared/player';
import { StandingsPanel } from './StandingsPanel';
import './hub.css';

interface ActivityLink {
  to: string;
  label: string;
}

interface Activity {
  name: string;
  blurb: string;
  /** Paths in this site, files under /media/, or full URLs for Activities hosted elsewhere (opened in a new tab). Empty for in-person Activities. */
  links: ActivityLink[];
  /** Links hidden behind a button that opens them inside the card. */
  submenu?: { label: string; links: ActivityLink[] };
  art: string;
}

// The day's running order. Add each new Activity where it happens.
const ACTIVITIES: Activity[] = [
  {
    name: 'Start Custom Spotify Playlist',
    blurb: 'Music for the day.',
    links: [{ to: 'https://open.spotify.com/playlist/3rMoKWOwXtUD3SZhi8aAOA?si=38f3dfccd07c4b26', label: 'Open playlist ↗' }],
    art: '/art/codenames/pyro-yoimiya.webp',
  },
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
    name: "CV's Games",
    blurb: 'Yay another host.',
    links: [],
    art: '/art/codenames/pyro-bennett.webp',
  },
  {
    name: "Zhaowei's Sharing",
    blurb: 'History of In-Game-Name and why i pull',
    links: [{ to: 'https://docs.google.com/presentation/d/1_WFGomqYFGoepxA6xlA1P568baduhgBGndxAuZzqFZE/edit?usp=sharing', label: 'Open slides ↗' }],
    art: '/art/codenames/hydro-mona.webp',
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
    name: "YS's Sharing",
    blurb: 'Why Go is Beautiful.',
    links: [{ to: 'https://www.alphago-games.com/view/eventname/agzero_vs_agmaster/game/0/move/0', label: 'View Game ↗' }],
    art: '/art/codenames/hydro-ayato.webp',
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
    name: 'Two Truths And A Lie',
    blurb: 'Learn about your friends.',
    links: [],
    art: '/art/codenames/pyro-lyney.webp',
  },
  {
    name: 'Rose Bud Thorn',
    blurb:
      'Share (1) something good now, (2) something new growing / you are looking forward to, (3) something hard / frustrating / weighing on you.',
    links: [],
    art: '/art/codenames/hydro-nilou.webp',
  },
  {
    name: 'Genshin Gang: History and Future',
    blurb: 'Legit presentation arh??',
    links: [
      { to: 'https://docs.google.com/presentation/d/1F0PorLvqa3_RnZE5O0KvxGCI9hPOKWiHqQNrYzOgNAA/edit?usp=sharing', label: 'Open slides ↗' },
      { to: '/media/genshin-gang.mp4', label: 'Play video ↗' },
    ],
    art: '/art/fontaine/emblem.webp',
  },
  {
    name: 'Writing Messages For Others',
    blurb: 'Leave a note for each friend.',
    links: [],
    submenu: {
      label: 'Write messages',
      links: [
        { to: 'https://padlet.com/siowyisheng/to-krys-s026bqpybfm1y04otwbx', label: 'To Krys ↗' },
        { to: 'https://padlet.com/siowyisheng/to-cv-s026bqls8crfa45fi28x', label: 'To CV ↗' },
        { to: 'https://padlet.com/siowyisheng/to-ron-s026bqos224w2my8v2ih', label: 'To Ron ↗' },
        { to: 'https://padlet.com/yishengsalt/to-ys-s026bqra1c01y3wrow4y', label: 'To YS ↗' },
        { to: 'https://padlet.com/yishengsalt/to-zhaowei-s026bqsi558kwud1groh', label: 'To Zhaowei ↗' },
        { to: 'https://padlet.com/yishengsalt/to-germs-s026bqspk762t3m21zvj', label: 'To Germs ↗' },
        { to: 'https://padlet.com/zeelybusiness/to-lilian-s026bqttaeh05gtbjhjm', label: 'To Lilian ↗' },
        { to: 'https://padlet.com/zeelybusiness/to-angie-s026bqu4dnis9btucv9o', label: 'To Angie ↗' },
      ],
    },
    art: '/art/codenames/hydro-xingqiu.webp',
  },
  {
    name: 'Teyvat Circuit Prizetaking',
    blurb: 'Highest points chooses first.',
    links: [],
    art: '/art/hub/primogem.webp',
  },
];

function ActivityLinks({ links }: { links: ActivityLink[] }) {
  return links.map((l) =>
    // Other sites and files (like videos) open in a new tab; pages of this site stay in it.
    l.to.startsWith('http') || l.to.startsWith('/media/') ? (
      <a key={l.to} href={l.to} target="_blank" rel="noopener noreferrer">
        {l.label}
      </a>
    ) : (
      <Link key={l.to} to={l.to}>
        {l.label}
      </Link>
    ),
  );
}

function ActivityCard({ activity: a, number }: { activity: Activity; number: number }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="hub-card">
      <img src={a.art} alt="" />
      <div>
        <h2>
          <span className="hub-num">{number}</span>
          {a.name}
        </h2>
        <p>{a.blurb}</p>
        {(a.links.length > 0 || a.submenu) && (
          <nav>
            <ActivityLinks links={a.links} />
            {a.submenu && (
              <button className="hub-submenu-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
                {a.submenu.label} {open ? '▴' : '▾'}
              </button>
            )}
          </nav>
        )}
        {a.submenu && open && (
          <nav className="hub-submenu">
            <ActivityLinks links={a.submenu.links} />
          </nav>
        )}
      </div>
    </article>
  );
}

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
        {ACTIVITIES.map((a, i) => (
          <ActivityCard key={a.name} activity={a} number={i + 1} />
        ))}
      </section>
      <StandingsPanel />
      </div>
    </main>
  );
}
