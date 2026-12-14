import './shared/lab.css';
import './index.css';
import effects from './effects.json';

const list = document.querySelector('.list');
list.innerHTML = effects
  .map(
    (e) => `
  <li class="item">
    <a class="item-link" href="./effects/${e.slug}/">
      <span class="item-num">${e.slug.slice(0, 2)}</span>
      <span class="item-title">${e.title}</span>
      <span class="item-tags">${e.tags.join(' / ')}</span>
      <span class="item-use">${e.use}</span>
    </a>
    <a class="item-credit" href="${e.url}" target="_blank" rel="noopener">Inspired by ${e.credit} &nearr;</a>
  </li>`,
  )
  .join('');
