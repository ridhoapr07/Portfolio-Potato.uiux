// Tombol Start playing: kulit kentang persegi panjang dengan bingkai rumput tebal.
const W = 190,
  H = 58,
  P = 26;
export function makeButton(canvas, calm) {
  let s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    rr = (a, b) => a + (b - a) * rnd(),
    any = (a) => a[Math.floor(rnd() * a.length)];
  canvas.width = (W + P * 2) * 3;
  canvas.height = (H + P * 2) * 3;
  const g = canvas.getContext('2d');
  const skin = document.createElement('canvas');
  skin.width = canvas.width;
  skin.height = canvas.height;
  {
    const k = skin.getContext('2d');
    k.scale(3, 3);
    k.beginPath();
    k.rect(P, P, W, H);
    k.clip();
    const f = k.createLinearGradient(0, P, 0, P + H);
    f.addColorStop(0, '#edc67f');
    f.addColorStop(0.5, '#d6a659');
    f.addColorStop(1, '#a06c32');
    k.fillStyle = f;
    k.fillRect(P, P, W, H);
    for (let i = 0; i < 900; i++) {
      k.fillStyle = any(['#8f5f2b22', '#f7dca422', '#7a4d2222']);
      k.beginPath();
      k.ellipse(P + rnd() * W, P + rnd() * H, rr(0.4, 3.2), rr(0.3, 1.2), rr(-0.4, 0.4), 0, 7);
      k.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = P + rr(6, W - 6),
        y = P + rr(5, H - 5),
        r = rr(0.8, 2.6);
      k.fillStyle = '#86562799';
      k.beginPath();
      k.ellipse(x, y, r * 1.9, r, rr(-0.4, 0.4), 0, 7);
      k.fill();
      k.strokeStyle = '#ffe6b188';
      k.lineWidth = 0.7;
      k.beginPath();
      k.ellipse(x, y + 0.8, r * 1.9, r, 0, 0.2, 2.9);
      k.stroke();
    }
  }
  const L = 2 * (W + H),
    blades = Array.from({ length: 620 }, (_, i) => {
      const t = ((i * 7.31) % 1) * L,
        e =
          t < W
            ? [t, 0, -90]
            : t < W + H
              ? [W, t - W, 0]
              : t < 2 * W + H
                ? [2 * W + H - t, H, 90]
                : [0, L - t, 180];
      return {
        x: P + e[0] + rr(-3, 3),
        y: P + e[1] + rr(-3, 3),
        a: ((e[2] + rr(-44, 44)) * Math.PI) / 180,
        l: rr(6, 17),
        w: rr(1.6, 3.2),
        c: any(['#24562a', '#2f6b2c', '#3f8a35', '#58a53f', '#7cc152', '#96d163']),
        p: rnd() * 6,
      };
    });
  return (t) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(skin, 0, 0);
    g.scale(3, 3);
    for (const b of blades) {
      const a = b.a + (calm ? 0 : Math.sin(t * 1.6 + b.p + b.x * 0.03) * 0.13),
        c = Math.cos(a),
        s = Math.sin(a),
        nx = (-s * b.w) / 2,
        ny = (c * b.w) / 2,
        x = b.x - c * 5,
        y = b.y - s * 5;
      g.fillStyle = b.c;
      g.beginPath();
      g.moveTo(x + nx, y + ny);
      g.quadraticCurveTo(b.x + nx, b.y + ny, b.x + c * b.l, b.y + s * b.l);
      g.quadraticCurveTo(b.x - nx, b.y - ny, x - nx, y - ny);
      g.fill();
    }
  };
}
