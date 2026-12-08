// The Cover Tiles for a Game: exactly as many of each Kind as its Key calls for,
// each with its own Genshin art (Pyro characters, Hydro characters, Hilichurls, an Abyss Mage).
import { KINDS, kindCounts, type Kind, type Team } from './game';

export interface CoverTile {
  id: string;
  kind: Kind;
  art: string;
  label: string;
}

const ART: Record<Kind, [file: string, label: string][]> = {
  red: [
    ['pyro-hu-tao', 'Hu Tao'], ['pyro-diluc', 'Diluc'], ['pyro-mavuika', 'Mavuika'],
    ['pyro-klee', 'Klee'], ['pyro-yoimiya', 'Yoimiya'], ['pyro-arlecchino', 'Arlecchino'],
    ['pyro-lyney', 'Lyney'], ['pyro-xiangling', 'Xiangling'], ['pyro-bennett', 'Bennett'],
  ],
  blue: [
    ['hydro-furina', 'Furina'], ['hydro-neuvillette', 'Neuvillette'], ['hydro-tartaglia', 'Tartaglia'],
    ['hydro-kokomi', 'Kokomi'], ['hydro-yelan', 'Yelan'], ['hydro-ayato', 'Ayato'],
    ['hydro-nilou', 'Nilou'], ['hydro-mona', 'Mona'], ['hydro-xingqiu', 'Xingqiu'],
  ],
  neutral: [
    ['neutral-hilichurl', 'Hilichurl'], ['neutral-fighter', 'Hilichurl Fighter'],
    ['neutral-berserker', 'Hilichurl Berserker'], ['neutral-shooter', 'Hilichurl Shooter'],
    ['neutral-grenadier', 'Hilichurl Grenadier'], ['neutral-guard', 'Hilichurl Guard'],
    ['neutral-mitachurl', 'Mitachurl'],
  ],
  assassin: [['assassin-abyss-mage', 'Abyss Mage']],
};

export const artUrl = (file: string) => `/art/codenames/${file}.webp`;
export const EMBLEM: Record<Team, string> = { red: artUrl('emblem-pyro'), blue: artUrl('emblem-hydro') };

export function coverTilesFor(startingTeam: Team): CoverTile[] {
  const counts = kindCounts(startingTeam);
  return KINDS.flatMap((kind) =>
    ART[kind].slice(0, counts[kind]).map(([file, label]) => ({ id: file, kind, art: artUrl(file), label })),
  );
}
