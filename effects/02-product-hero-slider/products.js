// Ruffo Sauce Co. is a made-up brand. Photos: Unsplash (see README), cut out with tools/cutout.mjs.
import bottle from './media/bottle.webp';
import peach from './media/peach.webp';
import peachHalf from './media/peach-half.webp';
import pineapple from './media/pineapple.webp';
import peppers from './media/peppers.webp';
import chilis from './media/chilis.webp';
import cherries from './media/cherries.webp';
import cherry from './media/cherry.webp';

export const media = { bottle, peach, peachHalf, pineapple, peppers, chilis, cherries, cherry };

// Each fruit sits in one of four slots around the bottle (see .slot-* in style.css).
// back-* render behind the bottle, front-* in front of it.
export const products = [
  {
    name: 'Peach & Ember',
    color: '#ef8f4a',
    fruits: [
      { src: peach, slot: 'back-a', alt: 'peach' },
      { src: chilis, slot: 'back-b', alt: 'red chilis' },
      { src: peachHalf, slot: 'front-a', alt: 'peach half' },
    ],
  },
  {
    name: 'Pineapple Fire',
    color: '#c4923f',
    fruits: [
      { src: peppers, slot: 'back-a', alt: 'peppers' },
      { src: chilis, slot: 'back-b', alt: 'red chilis' },
      { src: pineapple, slot: 'front-a', alt: 'pineapple slices' },
    ],
  },
  {
    name: 'Black Cherry Heat',
    color: '#d4262c',
    fruits: [
      { src: cherry, slot: 'back-a', alt: 'cherry' },
      { src: peppers, slot: 'back-b', alt: 'peppers' },
      { src: cherries, slot: 'front-a', alt: 'cherries' },
    ],
  },
];

// Launch intro cutouts and their resting slots (percent of the viewport).
export const introFoods = [
  { src: pineapple, cls: 'intro-food-a' },
  { src: peppers, cls: 'intro-food-b' },
  { src: cherry, cls: 'intro-food-c' },
  { src: peach, cls: 'intro-food-d' },
];
