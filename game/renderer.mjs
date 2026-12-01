import { FIELD, distance, clamp } from './geometry.mjs';

const PALETTE = { ink: '#0b1822', panel: '#112632', line: '#31505a', cream: '#fff1d0', gold: '#f4c46a', mint: '#8aefc8', coral: '#ff807d', muted: '#91afb4' };

export class LoomRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d', { alpha: false });
    this.background = document.createElement('canvas');
    this.background.width = 1280;
    this.background.height = 800;
    this.paintBackground(this.background.getContext('2d'));
  }

  text(text, x, y, size = 16, color = PALETTE.cream, align = 'left', weight = 600, spacing = 0) {
    const context = this.context;
    context.font = `${weight} ${size}px ${size >= 50 ? 'Georgia, serif' : 'Arial, sans-serif'}`;
    context.textAlign = align;
    context.textBaseline = 'middle';
    context.fillStyle = color;
    context.letterSpacing = `${spacing}px`;
    context.fillText(text, x, y);
    context.letterSpacing = '0px';
  }

  rounded(context, x, y, width, height, radius, fill, stroke = null) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    if (fill) { context.fillStyle = fill; context.fill(); }
    if (stroke) { context.strokeStyle = stroke; context.stroke(); }
  }

  paintBackground(context) {
    context.fillStyle = PALETTE.ink;
    context.fillRect(0, 0, 1280, 800);
    const gradient = context.createRadialGradient(620, 350, 10, 620, 350, 690);
    gradient.addColorStop(0, '#163742');
    gradient.addColorStop(1, '#0c1c28');
    this.rounded(context, 42, 132, 1196, 560, 30, gradient, '#33535b');
    context.save();
    context.beginPath();
    context.roundRect(43, 133, 1194, 558, 29);
    context.clip();
    context.strokeStyle = '#7facaa0e';
    context.lineWidth = 1;
    for (let x = 64; x < 1240; x += 32) {
      context.beginPath(); context.moveTo(x, 132); context.lineTo(x, 692); context.stroke();
    }
    for (let y = 148; y < 692; y += 32) {
      context.beginPath(); context.moveTo(42, y); context.lineTo(1238, y); context.stroke();
    }
    for (let index = 0; index < 21; index++) {
      context.strokeStyle = `rgba(104,180,166,${0.022 + index % 3 * 0.005})`;
      context.beginPath();
      context.ellipse(358, 392, 165 + index * 13, 95 + index * 9, -0.32, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.ellipse(1020, 655, 150 + index * 15, 64 + index * 10, 0.36, 0, Math.PI * 2);
      context.stroke();
    }
    for (let index = 0; index < 180; index++) {
      const x = 61 + ((index * 479 + 31) % 1152);
      const y = 151 + ((index * 293 + 17) % 514);
      context.fillStyle = index % 7 === 0 ? '#9cd0c635' : '#bcded31c';
      context.fillRect(x, y, index % 7 === 0 ? 2 : 1, 1);
    }
    context.restore();
    this.rounded(context, FIELD.left, FIELD.top, FIELD.right - FIELD.left, FIELD.bottom - FIELD.top, 18, null, '#5070774a');
    for (const x of [54, 1226]) {
      for (let y = 175; y <= 650; y += 24) {
        context.fillStyle = y % 48 ? '#547071' : '#9b9c78';
        context.fillRect(x - 2, y, 4, 8);
      }
    }
    context.strokeStyle = '#f4c46a70';
    context.lineWidth = 2;
    for (const [x, y, horizontal, vertical] of [[67, 153, 1, 1], [1213, 153, -1, 1], [67, 669, 1, -1], [1213, 669, -1, -1]]) {
      context.beginPath(); context.moveTo(x, y + vertical * 16); context.lineTo(x, y); context.lineTo(x + horizontal * 22, y); context.stroke();
    }
    context.strokeStyle = '#31505a';
    context.beginPath(); context.moveTo(42, 113); context.lineTo(1238, 113); context.stroke();
    context.beginPath(); context.moveTo(42, 774); context.lineTo(1238, 774); context.stroke();
  }

  draw(state, ambientTime, muted) {
    const context = this.context;
    context.drawImage(this.background, 0, 0);
    this.drawHeader(state);
    context.save();
    context.beginPath(); context.roundRect(43, 133, 1194, 558, 29); context.clip();
    if (state.shake > 0 && state.mode === 'playing') context.translate(Math.sin(ambientTime * 82) * state.shake, Math.cos(ambientTime * 67) * state.shake * 0.6);
    this.drawRifts(state);
    this.drawLoopFlashes(state);
    const preview = state.previewLiveCatch();
    if (state.thread) this.drawThread(state);
    for (const seed of state.seeds) this.drawSeed(seed, ambientTime, preview?.seeds.includes(seed));
    for (const thorn of state.thorns) this.drawThorn(thorn, ambientTime, preview?.thorns.includes(thorn));
    this.drawShuttleWake(state);
    this.drawShuttle(state, ambientTime);
    this.drawParticles(state);
    if (preview?.count) this.drawCatchPreview(state, preview);
    context.restore();
    this.drawFooter(state, muted);
    if (state.mode === 'playing') this.drawWaveBanner(state);
    if (state.mode === 'title') this.drawTitle(ambientTime);
    if (state.mode === 'paused') this.drawPause();
    if (state.mode === 'over') this.drawGameOver(state);
  }

  drawHeader(state) {
    this.text('S T O R M L O O M', 44, 39, 25, PALETTE.cream, 'left', 700);
    this.text('WEAVE THE WILD', 46, 77, 12, PALETTE.muted, 'left', 600, 3);
    this.text('SCORE', 475, 30, 11, PALETTE.muted, 'left', 700, 2);
    this.text(String(state.score).padStart(6, '0'), 475, 72, 45, PALETTE.cream, 'left', 600);
    this.text('BEST', 729, 31, 11, PALETTE.muted, 'left', 700, 2);
    this.text(String(state.best).padStart(6, '0'), 729, 72, 24, '#b0c5c4');
    this.text('STORM', 932, 31, 11, PALETTE.muted, 'left', 700, 2);
    this.text(String(state.wave).padStart(2, '0'), 932, 73, 35, PALETTE.gold);
    this.text('LIVES', 1132, 31, 11, PALETTE.muted, 'center', 700, 2);
    for (let index = 0; index < 3; index++) {
      this.drawDiamond(1090 + index * 40, 73, 11, index < state.lives ? PALETTE.coral : '#314650', index < state.lives ? '#ffc2a5' : '#607477');
    }
  }

  drawSeed(seed, time, enclosed = false) {
    const context = this.context;
    const bob = Math.sin(time * 2 + seed.phase) * 2;
    const size = 8 + Math.sin(time * 3 + seed.phase) * 0.8;
    context.save();
    context.translate(seed.x, seed.y + bob);
    context.rotate(Math.sin(time + seed.phase) * 0.25);
    context.globalAlpha = Math.min(seed.age / 0.45, 1);
    const halo = context.createRadialGradient(0, 0, 0, 0, 0, 27);
    halo.addColorStop(0, enclosed ? '#f4c46a55' : '#83edc530'); halo.addColorStop(1, '#83edc500');
    context.fillStyle = halo; context.beginPath(); context.arc(0, 0, 27, 0, Math.PI * 2); context.fill();
    context.fillStyle = enclosed ? '#52604b' : '#295a54'; context.strokeStyle = enclosed ? '#ffe8a3' : '#8aefc8'; context.lineWidth = enclosed ? 2 : 1.5;
    context.beginPath();
    context.moveTo(0, -size - 3);
    context.bezierCurveTo(size + 8, -size, size + 9, size - 1, 0, size + 3);
    context.bezierCurveTo(-size - 9, size - 1, -size - 8, -size, 0, -size - 3);
    context.fill(); context.stroke();
    context.strokeStyle = '#cafbe5'; context.lineWidth = 1.5;
    context.beginPath(); context.moveTo(0, -size + 2); context.lineTo(0, size - 2); context.stroke();
    context.fillStyle = '#e9fff1'; context.fillRect(-2, -3, 4, 5);
    context.restore();
  }

  drawThorn(thorn, time, enclosed = false) {
    const context = this.context;
    context.save();
    context.translate(thorn.x, thorn.y);
    if (thorn.age < 1.2) {
      context.strokeStyle = '#ff807d90'; context.lineWidth = 2; context.setLineDash([3, 5]);
      context.beginPath(); context.arc(0, 0, 28 - thorn.age * 8, 0, Math.PI * 2); context.stroke(); context.setLineDash([]);
      context.globalAlpha = 0.4 + thorn.age * 0.4;
    }
    context.rotate(time * 0.48 + thorn.phase);
    const halo = context.createRadialGradient(0, 0, 0, 0, 0, 39);
    halo.addColorStop(0, '#ff807d28'); halo.addColorStop(1, '#ff807d00');
    context.fillStyle = halo; context.beginPath(); context.arc(0, 0, 39, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#582e39'; context.strokeStyle = PALETTE.coral; context.lineWidth = 2;
    context.beginPath();
    const spikes = thorn.kind === 'hunter' ? 4 : 5;
    for (let index = 0; index < spikes * 2; index++) {
      const angle = index / (spikes * 2) * Math.PI * 2;
      const radius = index % 2 ? 9 : 22;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
    }
    context.closePath(); context.fill(); context.stroke();
    context.fillStyle = '#101e27'; context.beginPath(); context.arc(0, 0, 7, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#ffbfa7'; context.beginPath(); context.arc(0, 0, 3, 0, Math.PI * 2); context.fill();
    if (thorn.kind === 'hunter') {
      context.save(); context.rotate(thorn.angle - time * 0.48 - thorn.phase);
      context.fillStyle = '#fff1d0';
      context.beginPath(); context.moveTo(11, 0); context.lineTo(2, -4); context.lineTo(2, 4); context.closePath(); context.fill();
      context.restore();
    }
    if (enclosed) {
      context.strokeStyle = PALETTE.gold; context.lineWidth = 1; context.setLineDash([3, 6]);
      context.beginPath(); context.arc(0, 0, 30, 0, Math.PI * 2); context.stroke();
    }
    context.restore();
  }

  drawDiamond(x, y, size, fill, stroke) {
    const context = this.context;
    context.beginPath(); context.moveTo(x, y - size); context.lineTo(x + size * 0.65, y); context.lineTo(x, y + size); context.lineTo(x - size * 0.65, y); context.closePath();
    context.fillStyle = fill; context.fill();
    if (stroke) { context.strokeStyle = stroke; context.lineWidth = 1.3; context.stroke(); }
  }

  drawShuttle(state, time) {
    const context = this.context;
    const player = state.player;
    context.save(); context.translate(player.x, player.y);
    if (player.immune > 0) {
      context.strokeStyle = '#fff1d04a'; context.lineWidth = 1.5;
      context.beginPath(); context.arc(0, 0, 26 + Math.sin(time * 7) * 2, 0, Math.PI * 2); context.stroke();
    }
    context.rotate(player.angle + Math.PI / 2);
    context.shadowColor = PALETTE.cream; context.shadowBlur = 17;
    this.drawDiamond(0, 0, 16, '#fff6de', '#ffffff');
    context.shadowBlur = 0;
    this.drawDiamond(0, 1, 7, '#376671', '#a9e8d0');
    context.strokeStyle = '#fff1d05a'; context.lineWidth = 1.3;
    context.beginPath(); context.moveTo(-6, 21); context.lineTo(0, 31); context.lineTo(6, 21); context.stroke();
    context.restore();
    if (!state.thread && state.mode === 'playing' && state.time < 8) this.text('YOU / SHUTTLE', player.x, player.y + 48, 11, PALETTE.cream, 'center', 700, 1);
  }

  drawShuttleWake(state) {
    const context = this.context;
    for (const mark of state.shuttleWake) {
      context.save(); context.translate(mark.x, mark.y); context.rotate(mark.angle + Math.PI / 2);
      context.globalAlpha = (1 - mark.age / 0.28) * 0.18;
      this.drawDiamond(0, 0, 12 - mark.age * 19, mark.weaving ? PALETTE.gold : PALETTE.mint, null);
      context.restore();
    }
  }

  drawCatchPreview(state, preview) {
    const context = this.context;
    const x = clamp(state.player.x, FIELD.left + 130, FIELD.right - 130);
    const y = state.player.y > FIELD.top + 115 ? state.player.y - 94 : state.player.y + 43;
    this.rounded(context, x - 122, y, 244, 57, 10, '#0b1822ed', '#b09f74');
    const harvest = `${preview.seeds.length} SEED${preview.seeds.length === 1 ? '' : 'S'}${preview.thorns.length ? ` + ${preview.thorns.length} THORN${preview.thorns.length === 1 ? '' : 'S'}` : ''}`;
    this.text(harvest, x, y + 17, 11, PALETTE.mint, 'center', 700, 1);
    this.text(`CLOSE FOR +${preview.score.toLocaleString('en-US')}  ×${preview.combo}`, x, y + 39, 16, PALETTE.gold, 'center', 700);
  }

  loopPath(points) {
    const context = this.context;
    context.beginPath();
    points.forEach((point, index) => { if (index === 0) context.moveTo(point.x, point.y); else context.lineTo(point.x, point.y); });
  }

  drawThread(state) {
    const context = this.context;
    const thread = state.thread;
    const points = [...thread.points, state.player];
    this.loopPath(points); context.closePath(); context.fillStyle = '#f4c46a0b'; context.fill('evenodd');
    this.loopPath(points); context.lineWidth = 11; context.strokeStyle = '#f4c46a12'; context.stroke();
    this.loopPath(points); context.lineWidth = 5; context.strokeStyle = '#f4c46a35'; context.stroke();
    this.loopPath(points); context.lineWidth = 2.2; context.strokeStyle = thread.length / state.threadLimit > 0.84 ? PALETTE.coral : '#ffe6a4'; context.stroke();
    const anchor = thread.anchor;
    context.strokeStyle = '#f4c46a55'; context.lineWidth = 1.2; context.setLineDash([4, 7]);
    context.beginPath(); context.moveTo(state.player.x, state.player.y); context.lineTo(anchor.x, anchor.y); context.stroke();
    context.beginPath(); context.arc(anchor.x, anchor.y, 40, 0, Math.PI * 2); context.stroke(); context.setLineDash([]);
    context.fillStyle = '#142b34'; context.strokeStyle = PALETTE.gold; context.lineWidth = 2;
    context.beginPath(); context.arc(anchor.x, anchor.y, 13, 0, Math.PI * 2); context.fill(); context.stroke();
    this.drawDiamond(anchor.x, anchor.y, 6, PALETTE.gold, null);
    this.text('RETURN HERE', anchor.x, anchor.y + 55, 11, PALETTE.gold, 'center', 700, 1);
    if (thread.length > 250 && distance(state.player, anchor) < 100) this.text('CLOSE IT!', state.player.x, state.player.y - 38, 13, PALETTE.cream, 'center', 700, 2);
  }

  drawLoopFlashes(state) {
    const context = this.context;
    for (const flash of state.flashes) {
      const opacity = 1 - flash.age / flash.life;
      context.save(); context.globalAlpha = opacity;
      this.loopPath(flash.points); context.closePath();
      context.fillStyle = flash.success ? '#8aefc829' : '#f4c46a10';
      if (flash.kind !== 'cut') context.fill('evenodd');
      context.strokeStyle = flash.kind === 'cut' ? PALETTE.coral : flash.success ? '#a3ffe1' : PALETTE.gold; context.lineWidth = flash.kind === 'cut' ? 4 : 3; context.stroke();
      context.restore();
    }
  }

  drawRifts(state) {
    const context = this.context;
    for (const rift of state.rifts) {
      if (rift.warning > 0) {
        context.fillStyle = '#ff807d0b';
        context.fillRect(FIELD.left, rift.y - 60, FIELD.right - FIELD.left, 120);
        context.strokeStyle = '#ff807d55'; context.lineWidth = 1; context.setLineDash([8, 9]);
        context.beginPath(); context.moveTo(FIELD.left, rift.y); context.lineTo(FIELD.right, rift.y); context.stroke(); context.setLineDash([]);
        context.strokeStyle = '#ff807d25';
        for (const offset of [-60, 60]) {
          context.beginPath(); context.moveTo(FIELD.left, rift.y + offset); context.lineTo(FIELD.right, rift.y + offset); context.stroke();
        }
        this.text('SCISSOR STORM  › › ›', 210, rift.y - 17, 11, PALETTE.coral, 'center', 700, 1);
      } else {
        context.strokeStyle = '#ff807d30'; context.lineWidth = 14;
        context.beginPath(); context.moveTo(rift.x, rift.y - 61); context.lineTo(rift.x, rift.y + 61); context.stroke();
        context.strokeStyle = PALETTE.coral; context.lineWidth = 3; context.stroke();
        this.drawDiamond(rift.x, rift.y - 60, 8, PALETTE.coral, '#ffd0b1');
        this.drawDiamond(rift.x, rift.y + 60, 8, PALETTE.coral, '#ffd0b1');
      }
    }
  }

  drawParticles(state) {
    const context = this.context;
    for (const particle of state.particles) {
      context.globalAlpha = 1 - particle.age / particle.life;
      context.fillStyle = particle.color;
      context.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
    context.globalAlpha = 1;
    for (const message of state.messages) {
      context.globalAlpha = Math.min(1, (message.life - message.age) * 3);
      this.text(message.text, message.x, message.y - message.age * 24, message.size, message.color, 'center', 700);
    }
    context.globalAlpha = 1;
  }

  drawFooter(state, muted) {
    const context = this.context;
    this.text('HARVEST', 45, 719, 11, PALETTE.muted, 'left', 700, 2);
    this.text(`${Math.min(state.captured, state.goal)} / ${state.goal}`, 45, 748, 22, PALETTE.mint);
    this.rounded(context, 167, 726, 195, 8, 4, '#263e46');
    const progress = Math.min(state.captured / state.goal, 1);
    if (progress > 0) this.rounded(context, 167, 726, 195 * progress, 8, 4, PALETTE.mint);
    this.text('SEEDS TO NEXT STORM', 167, 754, 10, PALETTE.muted, 'left', 600, 1);
    this.text('THREAD', 418, 719, 11, PALETTE.muted, 'left', 700, 2);
    const fraction = state.thread ? state.thread.length / state.threadLimit : 0;
    this.rounded(context, 418, 740, 206, 7, 4, '#263e46');
    if (fraction > 0) this.rounded(context, 418, 740, 206 * Math.min(fraction, 1), 7, 4, fraction > 0.84 ? PALETTE.coral : PALETTE.gold);
    this.text(state.thread ? 'RETURN TO THE ANCHOR' : 'HOLD SPACE / MOUSE TO WEAVE', 418, 759, 10, PALETTE.gold, 'left', 600, 1);
    this.text('CHAIN', 690, 719, 11, PALETTE.muted, 'left', 700, 2);
    this.text(`×${Math.max(1, state.combo)}`, 690, 749, 28, state.combo > 1 ? PALETTE.gold : PALETTE.muted);
    if (state.combo > 0) {
      this.rounded(context, 752, 743, 135, 5, 3, '#263e46');
      this.rounded(context, 752, 743, 135 * state.comboTimer / 11, 5, 3, PALETTE.gold);
    }
    this.text(state.lastCatch ? `LAST CATCH  +${state.lastCatch.score.toLocaleString('en-US')}` : 'BIG LOOPS. BIG REWARDS.', 922, 718, 13, PALETTE.cream, 'left', 600);
    this.text('SEED 100  /  THORN 350  /  GROUP BONUS', 922, 746, 10, PALETTE.muted, 'left', 600);
    this.text('MOVE  MOUSE / WASD / ↑↓←→     •     HOLD TO DRAW A LOOP. RETURN TO CLOSE.', 44, 788, 10, PALETTE.muted, 'left', 500, 0.5);
    this.text(`ESC PAUSE   R RESTART   M ${muted ? 'SOUND OFF' : 'SOUND ON'}`, 1237, 788, 10, PALETTE.muted, 'right', 500, 0.5);
  }

  drawWaveBanner(state) {
    if (!state.banner) return;
    const context = this.context;
    context.save(); context.globalAlpha = Math.min(1, state.banner.remaining * 2);
    this.rounded(context, 439, 160, 402, 68, 12, '#0b1822dd', '#597071');
    this.text(state.banner.text, 640, 183, 24, PALETTE.gold, 'center', 700, 4);
    this.text(state.banner.subtitle, 640, 211, 10, PALETTE.cream, 'center', 600, 2);
    context.restore();
  }

  drawTitle(time) {
    const context = this.context;
    context.fillStyle = '#0b18228f'; context.fillRect(43, 133, 1194, 558);
    this.rounded(context, 234, 178, 812, 470, 22, '#102632f5', '#698575');
    this.text('A LITTLE SHUTTLE. AN UNTAMED SKY.', 640, 212, 12, PALETTE.mint, 'center', 600, 3);
    this.text('Stormloom', 640, 274, 75, PALETTE.cream, 'center', 500);
    this.text('Draw a loop. Catch the storm.', 640, 339, 23, PALETTE.gold, 'center', 500);
    const columns = [384, 640, 896];
    for (let index = 0; index < 3; index++) {
      context.strokeStyle = '#6d8985'; context.lineWidth = 1.2;
      context.beginPath(); context.arc(columns[index], 412, 30, 0, Math.PI * 2); context.stroke();
      this.text(String(index + 1), columns[index], 412, 26, PALETTE.gold, 'center');
    }
    this.text('HOLD & WEAVE', 384, 464, 14, PALETTE.cream, 'center', 700, 1);
    this.text('LOOP THE SEEDS', 640, 464, 14, PALETTE.cream, 'center', 700, 1);
    this.text('RETURN & HARVEST', 896, 464, 14, PALETTE.cream, 'center', 700, 1);
    this.text('Mouse or arrows to move.', 384, 493, 13, PALETTE.muted, 'center', 500);
    this.text('Hold Space or left mouse.', 384, 514, 13, PALETTE.muted, 'center', 500);
    this.text('Mint seeds are your score.', 640, 493, 13, PALETTE.muted, 'center', 500);
    this.text('Coral thorns cut live thread.', 640, 514, 13, PALETTE.muted, 'center', 500);
    this.text('Close at the gold anchor.', 896, 493, 13, PALETTE.muted, 'center', 500);
    this.text('Chain catches for up to ×5.', 896, 514, 13, PALETTE.muted, 'center', 500);
    this.rounded(context, 444, 552, 392, 57, 10, '#f4c46a', '#fff1d0');
    this.text('ENTER / CLICK TO BEGIN', 640, 581, 17, '#16252a', 'center', 700, 1);
    this.text('THREE LIVES  •  ENDLESS STORMS  •  ONE MORE LOOP', 640, 631, 10, PALETTE.muted, 'center', 600, 2);
  }

  drawPause() {
    const context = this.context;
    context.fillStyle = '#0b1822aa'; context.fillRect(43, 133, 1194, 558);
    this.rounded(context, 401, 307, 478, 197, 18, '#112632', '#698575');
    this.text('A quiet moment', 640, 366, 41, PALETTE.cream, 'center', 500);
    this.text('ESC / ENTER TO RESUME', 640, 435, 15, PALETTE.gold, 'center', 700, 2);
    this.text('The storm waits. A fresh thread is ready when you are.', 640, 475, 12, PALETTE.muted, 'center', 500);
  }

  drawGameOver(state) {
    const context = this.context;
    context.fillStyle = '#0b1822bb'; context.fillRect(43, 133, 1194, 558);
    this.rounded(context, 347, 188, 586, 454, 20, '#112632f5', '#9c8e71');
    this.text('THE THREAD BREAKS', 640, 223, 12, PALETTE.coral, 'center', 700, 3);
    this.text('Game over', 640, 272, 52, PALETTE.cream, 'center', 500);
    this.text('FINAL SCORE', 640, 328, 12, PALETTE.muted, 'center', 700, 3);
    this.text(state.score.toLocaleString('en-US'), 640, 379, 64, PALETTE.gold, 'center', 500);
    const stats = [[468, 'STORM', String(state.wave).padStart(2, '0')], [640, 'HARVESTED', String(state.totalCaptured)], [812, 'BEST CHAIN', `×${state.maxCombo}`]];
    for (const [x, label, value] of stats) {
      this.text(label, x, 443, 10, PALETTE.muted, 'center', 700, 1);
      this.text(value, x, 475, 25, PALETTE.cream, 'center', 600);
    }
    this.text(state.deathReason, 640, 521, 11, '#e8a595', 'center', 600);
    this.rounded(context, 445, 551, 390, 54, 10, PALETTE.gold);
    this.text('ENTER / R — WEAVE AGAIN', 640, 578, 16, '#16252a', 'center', 700, 1);
    this.text('A bigger catch is always one loop away.', 640, 624, 12, PALETTE.muted, 'center', 500);
  }
}
