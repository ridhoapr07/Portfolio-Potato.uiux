// Gambar di layar laptop maskot: satu halaman kecil untuk proyek yang dipilih.
import { THREE } from '../world/kit.js';

const W = 1024,
  H = 640,
  FONT = '"Baloo 2", system-ui';
const IMAGE = { x: 130, y: 120, w: 420, h: 400 },
  TEXT = { x: 590, w: 320 };

// Membagi teks menjadi baris yang muat di lebar tertentu; baris terakhir diberi elipsis bila terpotong
function wrap(g, text, width, maxLines) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last && g.measureText(`${last}…`).width > width) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last.trimEnd()}…`;
  }
  return lines;
}

function roundRect(g, x, y, w, h, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

export function createLaptopScreen() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  let current = null;

  function draw(project, image) {
    roundRect(g, 0, 0, W, H, 0, project.color);
    roundRect(g, 90, 80, 844, 480, 22, '#fff');
    roundRect(g, IMAGE.x, IMAGE.y, IMAGE.w, IMAGE.h, 16, project.color + '55');
    if (image) {
      const scale = Math.max(IMAGE.w / image.width, IMAGE.h / image.height),
        w = image.width * scale,
        h = image.height * scale;
      g.save();
      g.clip();
      g.drawImage(image, IMAGE.x + (IMAGE.w - w) / 2, IMAGE.y + (IMAGE.h - h) / 2, w, h);
      g.restore();
    } else if (!project.image) {
      // belum ada gambar: kotak bersilang
      g.strokeStyle = project.color;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(IMAGE.x, IMAGE.y);
      g.lineTo(IMAGE.x + IMAGE.w, IMAGE.y + IMAGE.h);
      g.moveTo(IMAGE.x + IMAGE.w, IMAGE.y);
      g.lineTo(IMAGE.x, IMAGE.y + IMAGE.h);
      g.stroke();
    }

    g.fillStyle = '#2b2146';
    let size = 62;
    g.font = `800 ${size}px ${FONT}`;
    if (g.measureText(project.title).width > TEXT.w) g.font = `800 ${(size = 44)}px ${FONT}`;
    const title = wrap(g, project.title, TEXT.w, 2);
    title.forEach((line, i) => g.fillText(line, TEXT.x, 200 + i * size));
    const top = 250 + (title.length - 1) * size;
    if (project.summary) {
      g.font = `500 28px ${FONT}`;
      wrap(g, project.summary, TEXT.w, title.length > 1 ? 6 : 7).forEach((line, i) =>
        g.fillText(line, TEXT.x, top + 14 + i * 38),
      );
    } else [290, 230, 270, 160].forEach((w, i) => roundRect(g, TEXT.x, top + i * 44, w, 20, 10, '#c9c4d6'));
    texture.needsUpdate = true;
  }

  return {
    texture,
    show(project) {
      current = project;
      draw(project);
      if (!project.image) return;
      const image = new Image();
      image.onload = () => {
        if (current === project) draw(project, image);
      };
      image.onerror = () => {
        console.warn(`Gambar proyek tidak ditemukan: ${project.image}`);
        if (current === project) draw({ ...project, image: '' });
      };
      image.src = /^(https?:)?\//.test(project.image)
        ? project.image
        : import.meta.env.BASE_URL + project.image;
    },
  };
}
