const TAU = Math.PI * 2;

export function drawStormSeedPod(context, seed, time, enclosed = false) {
  const bob = Math.sin(time * 2 + seed.phase) * 2;
  const size = 8 + Math.sin(time * 3 + seed.phase) * 0.8;
  context.save();
  context.translate(seed.x, seed.y + bob);
  context.rotate(Math.sin(time + seed.phase) * 0.25);
  context.globalAlpha *= Math.min(seed.age / 0.45, 1);
  const halo = context.createRadialGradient(0, 0, 0, 0, 0, 27);
  halo.addColorStop(0, enclosed ? '#f4c46a55' : '#83edc530');
  halo.addColorStop(1, '#83edc500');
  context.fillStyle = halo;
  context.beginPath(); context.arc(0, 0, 27, 0, TAU); context.fill();
  context.fillStyle = enclosed ? '#e5b85c' : '#63c9ac';
  context.strokeStyle = enclosed ? '#fff1c2' : '#b5ffe3';
  context.lineWidth = 1.8;
  context.beginPath();
  context.moveTo(0, -size - 3);
  context.bezierCurveTo(size + 8, -size, size + 9, size - 1, 0, size + 3);
  context.bezierCurveTo(-size - 9, size - 1, -size - 8, -size, 0, -size - 3);
  context.fill(); context.stroke();
  context.strokeStyle = enclosed ? '#745321' : '#145b52';
  context.lineWidth = 1.6;
  context.beginPath(); context.moveTo(0, -size + 2); context.lineTo(0, size - 2);
  context.moveTo(0, 2); context.lineTo(-4, -2);
  context.moveTo(0, -1); context.lineTo(4, -5); context.stroke();
  context.fillStyle = '#f5fff5';
  context.beginPath(); context.arc(-3.5, -3.5, 1.8, 0, TAU); context.fill();
  context.restore();
}

function traceThornSpindle(context, spokes) {
  context.beginPath();
  for (let corner = 0; corner < spokes * 2; corner++) {
    const angle = corner / (spokes * 2) * TAU;
    const radius = corner % 2 ? 9 : 22;
    const positionX = Math.cos(angle) * radius;
    const positionY = Math.sin(angle) * radius;
    if (corner === 0) context.moveTo(positionX, positionY); else context.lineTo(positionX, positionY);
  }
  context.closePath();
}

function drawThornFacets(context, spokes) {
  context.fillStyle = '#ffb5a0';
  for (let spoke = 0; spoke < spokes; spoke++) {
    context.save(); context.rotate(spoke / spokes * TAU);
    context.beginPath(); context.moveTo(9, 0); context.lineTo(20, 0); context.lineTo(7, -4);
    context.closePath(); context.fill(); context.restore();
  }
}

export function drawCoralCuttingThorn(context, thorn, time, enclosed = false) {
  context.save(); context.translate(thorn.x, thorn.y);
  if (thorn.age < 1.2) {
    context.strokeStyle = '#ff807d90'; context.lineWidth = 2; context.setLineDash([3, 5]);
    context.beginPath(); context.arc(0, 0, 28 - thorn.age * 8, 0, TAU); context.stroke();
    context.setLineDash([]);
    context.globalAlpha *= 0.4 + thorn.age * 0.4;
  }
  context.rotate(time * 0.48 + thorn.phase);
  const halo = context.createRadialGradient(0, 0, 0, 0, 0, 39);
  halo.addColorStop(0, '#ff807d28'); halo.addColorStop(1, '#ff807d00');
  context.fillStyle = halo;
  context.beginPath(); context.arc(0, 0, 39, 0, TAU); context.fill();
  const spokes = thorn.kind === 'hunter' ? 4 : 5;
  traceThornSpindle(context, spokes);
  context.fillStyle = '#d56070'; context.strokeStyle = '#ffc1a6'; context.lineWidth = 1.8;
  context.fill(); context.stroke();
  drawThornFacets(context, spokes);
  context.fillStyle = '#12232e';
  context.beginPath(); context.arc(0, 0, 7, 0, TAU); context.fill();
  context.fillStyle = '#fff1d0';
  context.beginPath(); context.arc(0, 0, 2.6, 0, TAU); context.fill();
  if (thorn.kind === 'hunter') {
    context.save(); context.rotate(thorn.angle - time * 0.48 - thorn.phase);
    context.fillStyle = '#fff1d0';
    context.beginPath(); context.moveTo(12, 0); context.lineTo(2, -4); context.lineTo(2, 4);
    context.closePath(); context.fill(); context.restore();
  }
  if (enclosed) {
    context.strokeStyle = '#f4c46a'; context.lineWidth = 1.5; context.setLineDash([3, 6]);
    context.beginPath(); context.arc(0, 0, 30, 0, TAU); context.stroke();
  }
  context.restore();
}
