import { FIELD, clamp } from './geometry.mjs';

export class LoomControls {
  constructor(canvas, action) {
    this.keys = new Set();
    this.pointer = { x: 640, y: 440 };
    this.pointerActive = false;
    this.keyboardHeld = false;
    this.pointerHeld = false;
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
      this.begin('pointer');
    });
    window.addEventListener('pointerup', event => { if (event.button === 0) this.end('pointer'); });
    window.addEventListener('pointercancel', () => this.end('pointer'));
    window.addEventListener('pointermove', event => { if (this.pointerHeld && !(event.buttons & 1)) this.end('pointer'); });
    canvas.addEventListener('lostpointercapture', event => { if (!(event.buttons & 1)) this.end('pointer'); });
    canvas.addEventListener('contextmenu', event => event.preventDefault());
    window.addEventListener('keydown', event => {
      const key = event.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'enter', 'escape'].includes(key)) event.preventDefault();
      this.keys.add(key);
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) this.pointerActive = false;
      if (event.repeat) return;
      if (key === ' ') this.begin('keyboard');
      if (key === 'enter') action('start');
      if (key === 'escape' || key === 'p') action('pause');
      if (key === 'r') action('restart');
      if (key === 'm') action('mute');
    });
    window.addEventListener('keyup', event => {
      this.keys.delete(event.key.toLowerCase());
      if (event.key === ' ') this.end('keyboard');
    });
    window.addEventListener('blur', () => { this.clear(); action('blur'); });
  }

  setWeaving(source, held) {
    const previousHeld = this.held;
    if (source === 'keyboard') this.keyboardHeld = held;
    else this.pointerHeld = held;
    this.held = this.keyboardHeld || this.pointerHeld;
    if (this.held && !previousHeld) { this.pressed = true; this.released = false; }
    if (!this.held && previousHeld) this.released = true;
  }

  begin(source) { this.setWeaving(source, true); }
  end(source) { this.setWeaving(source, false); }
  clear() { this.keys.clear(); this.keyboardHeld = false; this.pointerHeld = false; this.held = false; this.pressed = false; this.released = true; }
  consume() { this.pressed = false; this.released = false; }

  direction() {
    return {
      x: Number(this.keys.has('d') || this.keys.has('arrowright')) - Number(this.keys.has('a') || this.keys.has('arrowleft')),
      y: Number(this.keys.has('s') || this.keys.has('arrowdown')) - Number(this.keys.has('w') || this.keys.has('arrowup')),
    };
  }
}
