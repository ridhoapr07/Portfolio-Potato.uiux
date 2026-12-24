import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import './style.css';
import { PROJECTS, SITE } from './content.js';

const load = document.getElementById('load');
document.title = SITE.title;

// Kalau 3D tidak bisa jalan, pengunjung tetap bisa membaca daftar proyek
function showFallback() {
  const main = document.querySelector('main'),
    page = document.createElement('div');
  page.id = 'fallback';
  const heading = document.createElement('h1'),
    note = document.createElement('p'),
    list = document.createElement('ul');
  heading.textContent = SITE.title;
  note.textContent =
    'Desa 3D-nya tidak bisa dimuat di browser ini, tapi proyeknya tetap bisa dilihat di sini.';
  for (const project of PROJECTS) {
    const item = document.createElement('li'),
      title = document.createElement(project.link ? 'a' : 'strong');
    title.textContent = project.title;
    if (project.link) title.href = project.link;
    item.append(title);
    if (project.summary) item.append(document.createElement('br'), project.summary);
    list.append(item);
  }
  page.append(heading, note, list);
  main.replaceChildren(page);
}

try {
  // Tekstur papan nama dan layar laptop memakai font ini, jadi tunggu sebentar sampai siap
  await Promise.race([
    Promise.all(['500', '800'].map((weight) => document.fonts.load(`${weight} 40px "Baloo 2"`))),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
  const { startExperience } = await import('./experience.js');
  await startExperience((text) => (load.textContent = text));
  load.remove();
} catch (error) {
  console.error(error);
  showFallback();
}
