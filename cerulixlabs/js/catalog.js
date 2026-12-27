/* The whole range lives here. This is a design concept: every compound below is invented.
   sizes: [label, price, inStock]   glass: clear | amber   powder: color of the powder
   After adding a product, re-run tools/render to create its photo.                    */

export const CATEGORIES = [
  { id: 'structural', name: 'Structural', color: '#b3836b', tint: '#f3e9e2', about: 'Clay caps. The solid, load-bearing end of an imaginary shelf.' },
  { id: 'cellular',   name: 'Cellular',   color: '#7f96a0', tint: '#e8edee', about: 'Mist caps. Cool, watery and slightly mysterious.' },
  { id: 'signal',     name: 'Signal',     color: '#8b9a7f', tint: '#eaede4', about: 'Sage caps. Invented messengers with nothing to report.' },
  { id: 'kinetic',    name: 'Kinetic',    color: '#bd9f63', tint: '#f4eddd', about: 'Oat caps. Compounds that would move quickly, if they existed.' },
  { id: 'rhythm',     name: 'Rhythm',     color: '#9d7f88', tint: '#efe6e8', about: 'Mauve caps. Named for dusk, tides and long evenings.' },
];

const p = (slug, name, type, cat, glass, powder, sizes, about, extra = {}) =>
  ({ slug, name, type, cat, glass, powder, sizes: sizes.map(([label, price, stock = true]) => ({ label, price, stock })), about, bogo: true, ...extra });
const W = '#f3efe8';

export const PRODUCTS = [
  p('velorin', 'Velorin', 'Triple lattice compound', 'structural', 'clear', W, [['10mg', 82], ['20mg', 128], ['30mg', 164]], 'The house favorite. Velorin was the first name sketched for the range and set the tone for everything after it.', { pick: true }),
  p('cyrenth', 'Cyrenth', 'Tidal phase compound', 'cellular', 'clear', '#8fb0bf', [['50mg', 44], ['100mg', 68]], 'A pale blue powder under a mist cap, drawn to look like sea ice in a jar.', { pick: true }),
  p('cx-amara', 'Cx-Amara', 'Folded ribbon compound', 'structural', 'clear', W, [['5mg', 50], ['10mg', 78]], 'Two letters, a hyphen and a soft landing. Cx-Amara exists because the label needed a name with a gap in it.'),
  p('sylphane', 'Sylphane', 'Whisper chain compound', 'signal', 'clear', W, [['5mg', 33], ['10mg', 48], ['30mg', 96]], 'The lightest name in the catalog, set in the lightest italic.'),
  p('talvex-blend', 'Talvex Blend', 'Four part lattice blend', 'structural', 'clear', '#b9a4a0', [['50mg/10mg', 138]], 'Four inventions in one vial. It has the longest label in the range, which is exactly why it is here.', { parts: 'Velorin + Cx-Amara + Brenolith + Kestrine', bogo: false }),
  p('ondraxis', 'Ondraxis', 'Deep current coenzyme', 'cellular', 'amber', '#e2c79a', [['250mg', 66], ['500mg', 104], ['1000mg', 172]], 'Amber glass, a cool cap and big round numbers.'),
  p('emberwyn-duo', 'Emberwyn Duo', 'Paired motion blend', 'kinetic', 'clear', W, [['10mg/10mg', 94]], 'A matched pair, poured in equal parts. Neither half is real.', { parts: 'Embrith + Ferrowyn', pick: true, bogo: false }),
  p('embrith', 'Embrith', 'Quick turning compound', 'kinetic', 'clear', W, [['10mg', 94], ['20mg', 142], ['30mg', 188]], 'Warm, compact and a little impatient. The oat cap suits it.'),
  p('brenolith', 'Brenolith', 'Stone set compound', 'structural', 'clear', W, [['5mg', 39], ['10mg', 58], ['20mg', 92]], 'Named to sound heavy. The powder sits low and flat, like fresh snow on a step.', { pick: true }),
  p('quillara', 'Quillara', 'Crimson trace cofactor', 'cellular', 'amber', '#a8564a', [['10mg', 33]], 'The only red powder in the range, kept behind amber glass where it glows.'),
  p('tessaline', 'Tessaline', 'Mosaic compound', 'cellular', 'clear', W, [['1000mg', 88], ['1500mg', 118]], 'Small tiles, big sizes. Tessaline carries the largest numbers on the shelf.'),
  p('noemira', 'Noemira', 'Slow signal compound', 'signal', 'clear', W, [['5mg', 42], ['10mg', 64]], 'Four soft syllables and nothing sharp in any of them.'),
  p('dunelle', 'Dunelle', 'Drift compound', 'kinetic', 'clear', '#e6d3ae', [['5mg', 44], ['10mg', 66], ['50mg', 148]], 'Sand colored powder, sand colored block. It is nearly camouflaged.'),
  p('orrisane', 'Orrisane', 'Rootline compound', 'signal', 'clear', W, [['5mg', 33], ['10mg', 47], ['30mg', 92]], 'Borrowed its mood from orris root and nothing else.'),
  p('kestrine', 'Kestrine', 'Hovering compound', 'structural', 'clear', W, [['5mg', 39], ['10mg', 58]], 'A name that hangs in the air, like the bird it nearly is.', { pick: true }),
  p('harrow-blend', 'Harrow Blend', 'Three part field blend', 'kinetic', 'clear', '#c9b48c', [['50mg/10mg', 121]], 'Three oat-capped inventions raked together in one vial.', { parts: 'Embrith + Dunelle + Corvane', bogo: false }),
  p('duskarin', 'Duskarin', 'Evening phase compound', 'rhythm', 'clear', W, [['5mg', 33], ['10mg', 49]], 'The color of the cap came first: the sky about ten minutes after sunset.'),
  p('fenwick-3', 'Fenwick-3', 'Third draft compound', 'signal', 'clear', W, [['5mg', 33], ['10mg', 48], ['30mg', 94]], 'Fenwick-1 and Fenwick-2 did not make it past the sketchbook.', { pick: true }),
  p('corvane', 'Corvane', 'Swift arc compound', 'kinetic', 'clear', W, [['5mg', 55], ['10mg', 82], ['15mg', 106], ['20mg', 128]], 'More sizes than any other vial here, mostly to test how the chips wrap.'),
  p('lunaveth', 'Lunaveth', 'Moon phase compound', 'rhythm', 'clear', W, [['5mg', 33], ['10mg', 49]], 'Pale powder, pale label, one quiet stripe of mauve.'),
  p('vespren', 'Vespren', 'Bell hour compound', 'rhythm', 'clear', W, [['5mg', 44], ['10mg', 67]], 'Named for the hour when bells ring and shops close.'),
  p('moorlight', 'Moorlight', 'Open field compound', 'rhythm', 'clear', W, [['10mg', 72]], 'One size only. Some names need room around them.'),
  p('nightjar-pair', 'Nightjar Pair', 'Paired rhythm blend', 'rhythm', 'clear', W, [['5mg/5mg', 66]], 'Two evening inventions that were always going to share a vial.', { parts: 'Duskarin + Lunaveth', bogo: false }),
  p('halden-7', 'Halden-7', 'Seven fold compound', 'structural', 'clear', W, [['5mg', 44], ['10mg', 66]], 'The hyphen and the seven do all the work.', { pick: true }),
  p('aquilen', 'Aquilen', 'Cold spring compound', 'cellular', 'clear', '#c3d2d4', [['10mg', 50]], 'The faintest tint of blue, visible only next to a white one.'),
  p('marrowyn', 'Marrowyn', 'Inner frame compound', 'structural', 'clear', W, [['10mg', 39], ['30mg', 88], ['50mg', 126]], 'A name with some weight in the middle.', { pick: true }),
  p('ferrowyn', 'Ferrowyn', 'Copper toned compound', 'kinetic', 'amber', '#c08a5a', [['10mg', 44]], 'Rust colored powder in amber glass, the warmest photo in the set.'),
  p('thessal-n', 'Thessal N', 'Northern chain compound', 'signal', 'clear', W, [['10mg', 55], ['20mg', 88], ['30mg', 118]], 'The N stands for nothing. It looked good at the end.'),
  p('zephrine-9', 'Zephrine-9', 'Ninth wind compound', 'kinetic', 'clear', W, [['5mg', 44], ['10mg', 66]], 'All breath, no substance, which is true of the whole range.', { pick: true }),
  p('vael-12', 'Vael-12', 'Long count compound', 'cellular', 'clear', W, [['5mg', 132], ['10mg', 214], ['15mg', 288]], 'The most expensive thing here that does not exist.'),
  p('willowen', 'Willowen', 'Bending chain compound', 'signal', 'clear', W, [['10mg', 55], ['20mg', 86], ['30mg', 116]], 'Bends, does not break. An easy name to say twice.'),
  p('pallorine', 'Pallorine', 'Last light compound', 'rhythm', 'clear', W, [['5mg', 50, false], ['10mg', 74, false]], 'Shown as sold out so the design has a sold out state to show.', { pick: true }),
];
