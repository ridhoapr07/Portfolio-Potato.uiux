// Gerakan berdurasi yang bisa ditunggu dengan await.
import { calm } from './motion.js';

export const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const smooth = (t) => t * t * (3 - 2 * t);
export const linear = (t) => t;

let active = [];

// fn dipanggil tiap frame dengan nilai 0 sampai 1
export const run = (duration, fn, curve = ease) =>
  new Promise((done) => active.push({ duration: calm ? 0.001 : duration, time: 0, fn, curve, done }));

export const wait = (duration) => run(duration, () => {});

export const cancelAll = () => {
  active = [];
};

export function updateTweens(dt) {
  for (const tween of [...active]) {
    tween.time += dt;
    const k = Math.min(1, tween.time / tween.duration);
    tween.fn(tween.curve(k));
    if (k === 1) {
      active = active.filter((other) => other !== tween);
      tween.done();
    }
  }
}
