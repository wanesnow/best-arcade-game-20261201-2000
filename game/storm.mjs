import { FIELD, THREAD_CUT_DISTANCE, THREAD_ALERT_DISTANCE, clamp, distance, pointInLoop, nearestThreadSegment, polygonArea, seededRandom } from './geometry.mjs';
import { stormSeedPosition, stormFormationTitle } from './seed-formations.mjs';

export class StormGarden {
  constructor(playSound, best = 0) {
    this.playSound = playSound;
    this.best = best;
    this.mode = 'title';
    this.random = seededRandom(7319);
    this.reset();
    this.mode = 'title';
  }

  reset(seed = 7319) {
    this.random = seededRandom(seed);
    this.mode = 'playing';
    this.time = 0;
    this.wave = 1;
    this.waveTime = 0;
    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.captured = 0;
    this.totalCaptured = 0;
    this.loops = 0;
    this.goal = 18;
    this.player = { x: 640, y: 578, angle: -Math.PI / 2, immune: 2 };
    this.thread = null;
    this.threadLimit = 2300;
    this.waitForRelease = false;
    this.seeds = [];
    this.thorns = [];
    this.rifts = [];
    this.scissorCount = 0;
    this.particles = [];
    this.flashes = [];
    this.messages = [];
    this.shake = 0;
    this.lastCatch = null;
    this.shuttleWake = [];
    this.nextWake = 0;
    this.deathReason = '';
    this.banner = { text: 'STORM 01', subtitle: 'CLOSE A LOOP. CATCH THE WILD.', remaining: 2.3 };
    this.nextSeed = 1;
    this.nextThorn = 9;
    this.nextRift = 17;
    this.populateWave();
  }

  populateWave() {
    const seedCount = 26 + Math.min(this.wave * 2, 12);
    for (let index = 0; index < seedCount; index++) {
      const point = stormSeedPosition(this.wave, index, seedCount, this.random(), this.random());
      this.spawnSeed(point.x, point.y);
    }
    const positions = [{ x: 140, y: 238 }, { x: 1140, y: 540 }, { x: 985, y: 594 }, { x: 640, y: 192 }, { x: 175, y: 598 }, { x: 1125, y: 210 }, { x: 310, y: 191 }, { x: 988, y: 186 }, { x: 885, y: 638 }, { x: 378, y: 633 }];
    for (let index = 0; index < Math.min(3 + this.wave, 10); index++) {
      const point = positions[index % positions.length];
      this.spawnThorn(point.x + (this.random() - 0.5) * 45, point.y + (this.random() - 0.5) * 25, index);
    }
  }

  spawnSeed(positionX = FIELD.left + 70 + this.random() * 1000, positionY = FIELD.top + 65 + this.random() * 390) {
    const angle = this.random() * Math.PI * 2;
    this.seeds.push({ x: positionX, y: positionY, vx: Math.cos(angle) * 10, vy: Math.sin(angle) * 10, phase: this.random() * 6.28, age: 0, radius: 9 });
  }

  spawnThorn(positionX, positionY, index = 0) {
    this.thorns.push({ x: positionX, y: positionY, angle: this.random() * 6.28, phase: this.random() * 6.28, age: 0, radius: 15, kind: this.wave >= 3 && index % 3 === 0 ? 'hunter' : 'drifter' });
  }

  update(delta, input) {
    if (this.mode !== 'playing') return;
    this.time += delta;
    this.waveTime += delta;
    this.player.immune = Math.max(0, this.player.immune - delta);
    this.comboTimer = Math.max(0, this.comboTimer - delta);
    if (this.comboTimer === 0) this.combo = 0;
    this.shake = Math.max(0, this.shake - delta * 20);
    if (this.banner) { this.banner.remaining -= delta; if (this.banner.remaining <= 0) this.banner = null; }
    this.updateEffects(delta);
    this.movePlayer(delta, input);
    this.nextWake -= delta;
    if (this.nextWake <= 0) {
      this.shuttleWake.push({ x: this.player.x, y: this.player.y, angle: this.player.angle, age: 0, weaving: Boolean(this.thread) });
      this.nextWake = 0.035;
    }
    if (!input.held) this.waitForRelease = false;
    if (input.pressed && !this.waitForRelease) this.beginThread();
    if (this.thread) this.extendThread(delta, input);
    this.updateStormSeeds(delta);
    this.updateThorns(delta);
    this.updateRifts(delta);
    this.checkCollisions();
    this.nextSeed -= delta;
    if (this.nextSeed <= 0 && this.seeds.length < 40) { this.spawnSeed(); this.nextSeed = 0.8; }
    this.nextThorn -= delta;
    if (this.nextThorn <= 0 && this.thorns.length < Math.min(4 + this.wave, 12)) {
      const side = this.random() < 0.5 ? FIELD.left + 35 : FIELD.right - 35;
      this.spawnThorn(side, FIELD.top + 50 + this.random() * 420, this.thorns.length);
      this.nextThorn = Math.max(3, 9 - this.wave * 0.7);
    }
    this.nextRift -= delta;
    if (this.wave >= 2 && this.nextRift <= 0) {
      this.spawnScissorStorm();
      this.playSound('rift');
      this.nextRift = Math.max(7, 18 - this.wave);
    }
    if (this.captured >= this.goal && this.mode === 'playing') this.advanceStorm();
  }

  movePlayer(delta, input) {
    let direction = input.direction();
    let step = 510 * delta;
    if (input.pointerActive) {
      direction = { x: input.pointer.x - this.player.x, y: input.pointer.y - this.player.y };
      step = Math.min(step, Math.hypot(direction.x, direction.y));
    }
    const magnitude = Math.hypot(direction.x, direction.y);
    if (magnitude > 0.1) {
      this.player.x = clamp(this.player.x + direction.x / magnitude * step, FIELD.left + 18, FIELD.right - 18);
      this.player.y = clamp(this.player.y + direction.y / magnitude * step, FIELD.top + 18, FIELD.bottom - 18);
      this.player.angle = Math.atan2(direction.y, direction.x);
    }
  }

  beginThread() {
    this.thread = { points: [{ x: this.player.x, y: this.player.y }], length: 0, age: 0, anchor: { x: this.player.x, y: this.player.y } };
    this.playSound('weave');
  }

  extendThread(delta, input) {
    const thread = this.thread;
    thread.age += delta;
    const previous = thread.points[thread.points.length - 1];
    const segmentLength = distance(previous, this.player);
    if (segmentLength > 5) {
      thread.points.push({ x: this.player.x, y: this.player.y });
      thread.length += segmentLength;
    }
    const nearAnchor = distance(this.player, thread.anchor) < 40;
    if (thread.length > 260 && nearAnchor && this.canSealLoop(this.liveLoopPolygon())) {
      this.harvestLoop();
      this.waitForRelease = true;
    } else if (thread.length > this.threadLimit) {
      this.cancelThread('THREAD LIMIT — TRY A SMALLER LOOP');
      this.waitForRelease = true;
    } else if (input.released || !input.held) {
      if (distance(this.player, thread.anchor) < 75 && this.canSealLoop(this.liveLoopPolygon())) this.harvestLoop();
      else this.cancelThread(distance(this.player, thread.anchor) < 75 ? 'DRAW A LOOP BEFORE RELEASING' : 'RETURN TO YOUR GOLD ANCHOR TO CLOSE');
    }
  }

  evaluateLoop(polygon) {
    const seeds = this.seeds.filter(seed => pointInLoop(seed, polygon));
    const thorns = this.thorns.filter(thorn => thorn.age > 1.2 && pointInLoop(thorn, polygon));
    const count = seeds.length + thorns.length;
    const combo = Math.min(this.combo + 1, 5);
    const score = (seeds.length * 100 + thorns.length * 350 + count * count * 15) * combo;
    const clearBonus = this.captured + seeds.length >= this.goal ? 1000 * this.wave : 0;
    return { seeds, thorns, count, combo, score, clearBonus };
  }

  canSealLoop(polygon) {
    return polygon.length >= 3 && (polygonArea(polygon) > 1600 || this.evaluateLoop(polygon).count > 0);
  }

  liveLoopPolygon() {
    return [...this.thread.points, { x: this.player.x, y: this.player.y }, this.thread.anchor];
  }

  previewLiveCatch() {
    if (!this.thread || this.thread.length < 120) return null;
    return this.evaluateLoop(this.liveLoopPolygon());
  }

  previewThreadThreats() {
    if (!this.thread || this.thread.age < 0.35 || this.player.immune > 0) return [];
    const threats = [];
    for (const thorn of this.thorns) {
      if (thorn.age < 1.2) continue;
      const proximity = nearestThreadSegment(thorn, this.thread.points);
      if (proximity.distance < THREAD_ALERT_DISTANCE) threats.push({ thorn, ...proximity });
    }
    return threats;
  }

  harvestLoop() {
    const polygon = this.liveLoopPolygon();
    const { seeds, thorns, count, combo, score: earned } = this.evaluateLoop(polygon);
    const center = polygon.reduce((sum, point) => ({ x: sum.x + point.x / polygon.length, y: sum.y + point.y / polygon.length }), { x: 0, y: 0 });
    const stitches = [...thorns, ...seeds].slice(0, 24).map(entity => ({ x: entity.x, y: entity.y, tamed: thorns.includes(entity) }));
    this.flashes.push({ points: polygon, age: 0, life: 0.95, success: count > 0, stitches });
    this.thread = null;
    if (count === 0) {
      this.message('EMPTY LOOP', center.x, center.y, '#b6c6c9', 1.2);
      this.playSound('cancel');
      return;
    }
    this.combo = combo;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboTimer = 11;
    this.score += earned;
    this.captured += seeds.length;
    this.totalCaptured += seeds.length;
    this.loops++;
    this.best = Math.max(this.best, this.score);
    this.seeds = this.seeds.filter(seed => !seeds.includes(seed));
    this.thorns = this.thorns.filter(thorn => !thorns.includes(thorn));
    for (const entity of [...seeds, ...thorns]) this.burst(entity.x, entity.y, seeds.includes(entity) ? '#83edc5' : '#ff897f', 16);
    this.lastCatch = { seeds: seeds.length, thorns: thorns.length, score: earned, combo: this.combo, age: 0 };
    this.message(`+${earned.toLocaleString('en-US')}`, center.x, center.y, '#fff2ca', 1.7, 34);
    this.message(count >= 8 ? 'WILD WEAVE!' : thorns.length ? 'THORN TAMED' : 'CLEAN CATCH', center.x, center.y + 34, '#8aedc8', 1.7, 14);
    this.playSound('harvest');
    this.shake = 2;
  }

  cancelThread(reason) {
    this.thread = null;
    this.message(reason, this.player.x, this.player.y - 45, '#f3cf84', 1.5, 13);
    this.playSound('cancel');
  }

  updateStormSeeds(delta) {
    for (const seed of this.seeds) {
      seed.age += delta;
      seed.x += (seed.vx + Math.sin(this.time * 0.8 + seed.phase) * 6) * delta;
      seed.y += (seed.vy + Math.cos(this.time * 0.7 + seed.phase) * 6) * delta;
      if (seed.x < FIELD.left + 25 || seed.x > FIELD.right - 25) seed.vx *= -1;
      if (seed.y < FIELD.top + 25 || seed.y > FIELD.bottom - 25) seed.vy *= -1;
      seed.x = clamp(seed.x, FIELD.left + 20, FIELD.right - 20);
      seed.y = clamp(seed.y, FIELD.top + 20, FIELD.bottom - 20);
    }
  }

  updateThorns(delta) {
    for (const thorn of this.thorns) {
      thorn.age += delta;
      if (thorn.age < 1.2) continue;
      const desired = thorn.kind === 'hunter' ? Math.atan2(this.player.y - thorn.y, this.player.x - thorn.x) : thorn.phase + Math.sin(this.time * 0.4 + thorn.phase) * 1.8;
      thorn.angle = desired;
      const speed = (thorn.kind === 'hunter' ? 48 : 24) + Math.min(this.wave, 10) * 3;
      thorn.x += Math.cos(desired) * speed * delta;
      thorn.y += Math.sin(desired) * speed * delta;
      if (thorn.x < FIELD.left + 25 || thorn.x > FIELD.right - 25) thorn.phase = Math.PI - thorn.phase;
      if (thorn.y < FIELD.top + 25 || thorn.y > FIELD.bottom - 25) thorn.phase = -thorn.phase;
      thorn.x = clamp(thorn.x, FIELD.left + 22, FIELD.right - 22);
      thorn.y = clamp(thorn.y, FIELD.top + 22, FIELD.bottom - 22);
    }
  }

  updateRifts(delta) {
    for (const rift of this.rifts) {
      rift.age += delta;
      if (rift.warning > 0) rift.warning -= delta;
      else if (rift.axis === 'y') rift.y += (160 + Math.min(this.wave, 20) * 8) * delta;
      else rift.x += (160 + Math.min(this.wave, 20) * 8) * delta;
    }
    this.rifts = this.rifts.filter(rift => rift.axis === 'y' ? rift.y < FIELD.bottom + 40 : rift.x < FIELD.right + 40);
  }

  spawnScissorStorm() {
    const vertical = this.wave >= 4 && (this.wave + this.scissorCount) % 2 === 0;
    this.rifts.push({
      x: vertical ? FIELD.left + 210 + this.random() * 728 : FIELD.left - 20,
      y: vertical ? FIELD.top - 20 : FIELD.top + 110 + this.random() * 290,
      axis: vertical ? 'y' : 'x', warning: 2, age: 0,
    });
    this.scissorCount++;
  }

  scissorTouchesPoint(rift, point, tolerance = 10, halfLength = 60) {
    const travelAxis = rift.axis === 'y' ? 'y' : 'x';
    const bladeAxis = travelAxis === 'x' ? 'y' : 'x';
    return Math.abs(point[travelAxis] - rift[travelAxis]) < tolerance && Math.abs(point[bladeAxis] - rift[bladeAxis]) < halfLength;
  }

  checkCollisions() {
    if (this.player.immune > 0) return;
    for (const thorn of this.thorns) {
      if (thorn.age < 1.2) continue;
      if (distance(thorn, this.player) < 23) { this.loseLife('A THORN HIT YOUR SHUTTLE', thorn); return; }
      if (this.thread && this.thread.age > 0.65) {
        if (nearestThreadSegment(thorn, this.thread.points).distance < THREAD_CUT_DISTANCE) { this.loseLife('A THORN CUT YOUR LIVE THREAD', thorn); return; }
      }
    }
    for (const rift of this.rifts) {
      if (rift.warning > 0) continue;
      if (this.scissorTouchesPoint(rift, this.player, 16, 67)) {
        this.loseLife('A SCISSOR STORM HIT YOUR SHUTTLE', rift); return;
      }
      if (this.thread) {
        for (const point of this.thread.points) {
          if (this.scissorTouchesPoint(rift, point)) {
            this.loseLife('A SCISSOR STORM CUT YOUR THREAD', rift); return;
          }
        }
      }
    }
  }

  loseLife(reason, threat) {
    this.lives--;
    this.combo = 0;
    this.comboTimer = 0;
    if (this.thread) this.flashes.push({ points: [...this.thread.points, { x: this.player.x, y: this.player.y }], age: 0, life: 0.75, success: false, kind: 'cut' });
    this.thread = null;
    this.waitForRelease = true;
    this.player.immune = 2.5;
    this.shake = 10;
    this.deathReason = reason;
    this.burst(this.player.x, this.player.y, '#ff897f', 35);
    this.burst(threat.x, threat.y, '#ff897f', 18);
    this.message(reason, 640, 235, '#ffb0a1', 2, 17);
    if (this.thorns.includes(threat)) this.thorns = this.thorns.filter(thorn => thorn !== threat);
    if (this.lives === 0) {
      this.mode = 'over';
      this.playSound('over');
    } else this.playSound('hit');
  }

  advanceStorm() {
    this.wave++;
    this.waveTime = 0;
    this.captured = 0;
    this.goal = Math.min(18 + (this.wave - 1) * 4, 42);
    const clearBonus = 1000 * (this.wave - 1);
    this.score += clearBonus;
    this.best = Math.max(this.best, this.score);
    this.thread = null;
    this.seeds = [];
    this.thorns = [];
    this.rifts = [];
    this.scissorCount = 0;
    this.player.immune = 2.5;
    this.nextThorn = 7;
    this.nextRift = this.wave === 2 ? 4.5 : 3.5;
    this.populateWave();
    this.banner = { text: `STORM ${String(this.wave).padStart(2, '0')}`, subtitle: this.wave === 2 ? 'SCISSOR STORMS INCOMING' : this.wave === 3 ? 'HUNTER THORNS AWAKEN' : this.wave === 4 ? 'TWO-WAY SCISSOR STORMS' : stormFormationTitle(this.wave), remaining: 2.5, bonus: clearBonus };
    this.playSound('wave');
  }

  burst(positionX, positionY, color, count) {
    for (let index = 0; index < count; index++) {
      const angle = this.random() * Math.PI * 2;
      const speed = 30 + this.random() * 120;
      this.particles.push({ x: positionX, y: positionY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.5 + this.random() * 0.55, age: 0, color, size: 1.5 + this.random() * 2.5 });
    }
  }

  message(text, positionX, positionY, color, life, size = 18) {
    this.messages.push({ text, x: clamp(positionX, 280, 1000), y: clamp(positionY, FIELD.top + 30, FIELD.bottom - 20), color, life, age: 0, size });
  }

  updateEffects(delta) {
    for (const mark of this.shuttleWake) mark.age += delta;
    this.shuttleWake = this.shuttleWake.filter(mark => mark.age < 0.28);
    for (const particle of this.particles) { particle.age += delta; particle.x += particle.vx * delta; particle.y += particle.vy * delta; particle.vx *= Math.exp(-delta * 2); particle.vy *= Math.exp(-delta * 2); }
    this.particles = this.particles.filter(particle => particle.age < particle.life);
    for (const flash of this.flashes) flash.age += delta;
    this.flashes = this.flashes.filter(flash => flash.age < flash.life);
    for (const message of this.messages) message.age += delta;
    this.messages = this.messages.filter(message => message.age < message.life);
    if (this.lastCatch) { this.lastCatch.age += delta; if (this.lastCatch.age > 4) this.lastCatch = null; }
  }
}
