// Semua tombol dan teks di atas kanvas 3D.
import { calm } from './motion.js';
import { makeButton } from './startButton.js';

const $ = (id) => document.getElementById(id);
const show = (element, visible) => element.classList.toggle('off', !visible);

const STEPS = [
  ['desa', 'Desa'],
  ['halaman', 'Halaman'],
  ['dalam', 'Greenhouse'],
  ['laptop', 'Laptop'],
];

function button(label, onClick, className = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.className = className;
  b.onclick = onClick;
  return b;
}

function externalLink(label, href) {
  const a = document.createElement('a');
  a.textContent = label;
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

export function createHud(projects, actions) {
  const main = document.querySelector('main'),
    start = $('start'),
    foot = $('foot'),
    drawStart = makeButton(start.querySelector('canvas'), calm);
  drawStart(0);
  start.onclick = actions.start;

  const steps = STEPS.map(([scene, label]) => button(label, () => actions.jump(scene)));
  $('steps').append(...steps);

  // papan nama di atas tiap kentang, sekaligus tombol untuk papan ketik
  const tags = projects.map((project, i) => {
    const tag = button(project.title, () => actions.pick(i), 'ui off tag');
    main.insertBefore(tag, foot);
    return tag;
  });

  let restoreFocus = false;

  function setFoot({ title = '', text = '', detail = false, items = [] }) {
    $('ttl').textContent = title;
    $('txt').textContent = text;
    foot.classList.toggle('detail', detail);
    $('act').replaceChildren(...items);
    show(foot, true);
  }

  return {
    hideAll() {
      const focused = document.activeElement;
      restoreFocus = focused === start || foot.contains(focused) || tags.includes(focused);
      show(foot, false);
      show(start, false);
      tags.forEach((tag) => show(tag, false));
    },
    showScene(scene, project) {
      steps.forEach((b, i) => {
        if (STEPS[i][0] === scene) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      show(start, scene === 'desa');
      show(foot, scene !== 'desa');
      tags.forEach((tag) => show(tag, scene === 'dalam'));
      if (scene === 'halaman') setFoot({ items: [button('Masuk greenhouse', actions.enter)] });
      if (scene === 'dalam') setFoot({ text: 'Pilih kentang yang ingin kamu lihat.' });
      if (scene === 'laptop')
        setFoot({
          title: project.title,
          text: project.summary,
          detail: true,
          items: [
            ...(project.link ? [externalLink('Buka proyek', project.link)] : []),
            button('Pilih kentang lain', actions.back, project.link ? 'alt' : ''),
          ],
        });
      // Pengguna papan ketik tidak kehilangan tempat setelah tombol yang ditekan menghilang
      if (!restoreFocus) return;
      const next = { desa: start, halaman: $('act').firstChild, dalam: tags[0], laptop: $('act').firstChild };
      next[scene]?.focus({ preventScroll: true });
      restoreFocus = false;
    },
    // points: posisi layar tiap papan. Papan yang searah ditumpuk supaya tidak saling menutupi.
    placeTags(points) {
      const tops = [];
      tags.forEach((tag, i) => {
        const above = i > 1 ? tops[i - 2] - 48 : Infinity,
          half = tag.offsetWidth / 2;
        tops[i] = Math.min(points[i].y - 44, above);
        const left = Math.max(4, Math.min(main.clientWidth - tag.offsetWidth - 4, points[i].x - half));
        tag.style.transform = `translate(${left}px,${tops[i]}px)`;
      });
    },
    animateStart: drawStart,
  };
}
