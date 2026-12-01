import { FIELD, clamp } from './geometry.mjs';

export class LoomControls {
  constructor(canvas, action) {
    this.keys = new Set();
    this.pointer = { x: 640, y: 440 };
    this.pointerActive = false;
    this.held = false;
    this.pressed = false;
    this.released = false;
    const locate = event => {
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = clamp((event.clientX - rect.left) * 1280 / rect.width, FIELD.left + 16, FIELD.right - 16);
      this.pointer.y = clamp((event.clientY - rect.top) * 800 / rect.height, FIELD.top + 16, FIELD.bottom - 16);
    };
    canvas.addEventListener('pointermove', event => { locate(event); this.pointerActive = true; });
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      locate(event);
      this.pointerActive = true;
      canvas.setPointerCapture(event.pointerId);
      action('pointer', this.pointer);
      this.begin();
    });
    canvas.addEventListener('pointerup', () => this.end());
    canvas.addEventListener('pointercancel', () => this.clear());
    canvas.addEventListener('contextmenu', event => event.preventDefault());
    window.addEventListener('keydown', event => {
      const key = event.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'enter', 'escape'].includes(key)) event.preventDefault();
      this.keys.add(key);
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) this.pointerActive = false;
      if (event.repeat) return;
      if (key === ' ') this.begin();
      if (key === 'enter') action('start');
      if (key === 'escape' || key === 'p') action('pause');
      if (key === 'r') action('restart');
      if (key === 'm') action('mute');
    });
    window.addEventListener('keyup', event => {
      this.keys.delete(event.key.toLowerCase());
      if (event.key === ' ') this.end();
    });
    window.addEventListener('blur', () => { this.clear(); action('blur'); });
  }

  begin() { if (!this.held) this.pressed = true; this.held = true; }
  end() { if (this.held) this.released = true; this.held = false; }
  clear() { this.keys.clear(); this.held = false; this.pressed = false; this.released = true; }
  consume() { this.pressed = false; this.released = false; }

  direction() {
    return {
      x: Number(this.keys.has('d') || this.keys.has('arrowright')) - Number(this.keys.has('a') || this.keys.has('arrowleft')),
      y: Number(this.keys.has('s') || this.keys.has('arrowdown')) - Number(this.keys.has('w') || this.keys.has('arrowup')),
    };
  }
}
