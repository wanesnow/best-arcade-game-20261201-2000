const TAU = Math.PI * 2;

function drawRosettePetals(context, radius, petals) {
  for (let petal = 0; petal < petals; petal++) {
    context.save();
    context.rotate(petal * TAU / petals);
    context.beginPath();
    context.moveTo(0, -3);
    context.quadraticCurveTo(-radius * 0.58, -radius * 0.6, 0, -radius);
    context.quadraticCurveTo(radius * 0.58, -radius * 0.6, 0, -3);
    context.stroke();
    context.restore();
  }
}

function drawRosetteCenter(context) {
  context.strokeStyle = '#fff1d0';
  context.lineWidth = 1.3;
  context.beginPath();
  context.moveTo(-3, -3); context.lineTo(3, 3);
  context.moveTo(3, -3); context.lineTo(-3, 3);
  context.stroke();
}

export function drawHarvestRosettes(context, flash) {
  if (!flash.success || !flash.stitches?.length || flash.age >= flash.life) return;
  const progress = Math.max(0, flash.age / flash.life);
  const growth = 1 - Math.pow(1 - progress, 3);
  const radius = 9 + growth * 18;
  for (const stitch of flash.stitches) {
    context.save();
    context.translate(stitch.x, stitch.y);
    context.rotate(stitch.x * 0.037 + stitch.y * 0.011 + growth * 0.12);
    context.globalAlpha *= Math.min(1, progress * 8) * 0.66;
    context.lineCap = 'round';
    context.lineWidth = 1.3;
    context.strokeStyle = stitch.tamed ? '#f4c46a' : '#a3ffe1';
    drawRosettePetals(context, radius, stitch.tamed ? 8 : 6);
    drawRosetteCenter(context);
    context.restore();
  }
}
