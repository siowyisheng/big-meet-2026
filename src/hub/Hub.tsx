import { Link } from 'react-router';
import './hub.css';

interface Activity {
  name: string;
  blurb: string;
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
];

export function Hub() {
  return (
    <main className="hub">
      <header className="hub-header">
        <p className="hub-eyebrow">Six travelers · one day · one evening</p>
        <h1>Genshin Big Meet 2026</h1>
      </header>
      <section className="hub-activities">
        {ACTIVITIES.map((a) => (
          <article key={a.name} className="hub-card">
            <img src={a.art} alt="" />
            <div>
              <h2>{a.name}</h2>
              <p>{a.blurb}</p>
              <nav>
                {a.links.map((l) => (
                  <Link key={l.to} to={l.to}>
                    {l.label}
                  </Link>
                ))}
              </nav>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
