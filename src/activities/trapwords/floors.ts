import type { Floor } from './rules';

const art = (f: string) => `/art/trapwords/${f}.webp`;

export const FLOOR_THEME: Record<Floor, { title: string; art: string[] }> = {
  3: { title: 'Hilichurl Camp', art: [art('floor3-hilichurl'), art('floor3-berserker'), art('floor3-mitachurl')] },
  6: { title: 'Abyss Mage Circle', art: [art('floor6-pyro-mage'), art('floor6-hydro-mage'), art('floor6-cryo-mage')] },
  9: { title: 'Eremite Encampment', art: [art('floor9-axe-vanguard'), art('floor9-sunfrost'), art('floor9-daythunder')] },
  12: { title: 'Perpetual Mechanical Array', art: [art('floor12-array')] },
};
