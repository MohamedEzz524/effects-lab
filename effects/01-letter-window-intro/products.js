// THREAD is a made-up label. Photos: Unsplash (see README), cropped by tools/prep-01.sh.
const img = import.meta.glob('./media/*.webp', { eager: true, import: 'default' });
const m = (n) => img[`./media/${n}.webp`];

export const products = [
  { name: 'Long Line Blazer', price: '€240', cat: 'Tailoring', a: m('blazer'), b: m('blazer-alt'), sm: m('blazer-sm'), bsm: m('blazer-alt-sm') },
  { name: 'Studio Lounge Set', price: '€150', cat: 'Lounge', a: m('lounge'), b: m('lounge-alt'), sm: m('lounge-sm'), bsm: m('lounge-alt-sm') },
  { name: 'Black Shell Shirt', price: '€120', cat: 'Shirts', a: m('shell'), b: m('shell-alt'), sm: m('shell-sm'), bsm: m('shell-alt-sm') },
  { name: 'Field Jacket', price: '€210', cat: 'Outerwear', a: m('field'), b: m('field-alt'), sm: m('field-sm'), bsm: m('field-alt-sm') },
  { name: 'Patchwork Coat', price: '€260', cat: 'Outerwear', a: m('crouch'), b: m('crouch-alt'), sm: m('crouch-sm'), bsm: m('crouch-alt-sm') },
  { name: 'Cobalt Tee', price: '€45', cat: 'Tees', a: m('tee'), b: m('tee-alt'), sm: m('tee-sm'), bsm: m('tee-alt-sm') },
  { name: 'Gloss Bomber', price: '€290', cat: 'Outerwear', a: m('gloss'), b: m('gloss-alt'), sm: m('gloss-sm'), bsm: m('gloss-alt-sm') },
  { name: 'Number 25 Jersey', price: '€85', cat: 'Sport', a: m('jersey'), b: m('jersey-alt'), sm: m('jersey-sm'), bsm: m('jersey-alt-sm') },
];

// Editorial rows after the first row, on a 16-column grid: [start column, span].
export const rows = [
  [[1, 3], [5, 3], [9, 8]],
  [[1, 5], [9, 3], [13, 3]],
];
