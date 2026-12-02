const CLASSIC_CENTERS = [{ x: 432, y: 336 }, { x: 724, y: 414 }, { x: 1000, y: 309 }];
const FORMATION_TITLES = { petals: 'PETAL DRIFTS', braid: 'BRAIDED DRIFTS', orbits: 'TWIN ORBITS' };

export function stormFormationKind(wave) {
  return wave < 5 ? 'clusters' : ['petals', 'braid', 'orbits'][(wave - 5) % 3];
}

export function stormFormationTitle(wave) {
  return FORMATION_TITLES[stormFormationKind(wave)] ?? 'SCATTERED STORM SEEDS';
}

function classicSeedPosition(index, firstRandom, secondRandom) {
  const center = CLASSIC_CENTERS[index % CLASSIC_CENTERS.length];
  const angle = firstRandom * Math.PI * 2;
  const radius = 25 + secondRandom * 112;
  return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
}

function petalSeedPosition(index, count, phase, jitterX, jitterY) {
  const petal = index % 4;
  const slot = Math.floor(index / 4);
  const slots = Math.ceil((count - petal) / 4);
  const centerAngle = petal * Math.PI / 2 + phase;
  const seedAngle = slot / slots * Math.PI * 2 + phase / 2;
  return {
    x: 640 + Math.cos(centerAngle) * 285 + Math.cos(seedAngle) * 70 + jitterX,
    y: 411 + Math.sin(centerAngle) * 110 + Math.sin(seedAngle) * 50 + jitterY,
  };
}

function braidedSeedPosition(index, count, phase, jitterX, jitterY) {
  const fraction = index / (count - 1);
  const lane = index % 2 === 0 ? -1 : 1;
  return {
    x: 180 + fraction * 920 + jitterX,
    y: 411 + Math.sin(fraction * Math.PI * 2 + phase) * 70 + lane * 45 + jitterY,
  };
}

function orbitSeedPosition(index, count, phase, jitterX, jitterY) {
  const orbit = index % 2;
  const slot = Math.floor(index / 2);
  const slots = Math.ceil((count - orbit) / 2);
  const angle = slot / slots * Math.PI * 2 + phase * 1.7 + orbit * Math.PI / slots;
  return {
    x: (orbit === 0 ? 410 : 870) + Math.cos(angle) * 170 + jitterX,
    y: 411 + Math.sin(angle) * 95 + jitterY,
  };
}

export function stormSeedPosition(wave, index, count, firstRandom, secondRandom) {
  const kind = stormFormationKind(wave);
  if (kind === 'clusters') return classicSeedPosition(index, firstRandom, secondRandom);
  const phase = Math.floor((wave - 5) / 3) * 0.43;
  const jitterX = (firstRandom - 0.5) * 8;
  const jitterY = (secondRandom - 0.5) * 8;
  if (kind === 'petals') return petalSeedPosition(index, count, phase, jitterX, jitterY);
  if (kind === 'braid') return braidedSeedPosition(index, count, phase, jitterX, jitterY);
  return orbitSeedPosition(index, count, phase, jitterX, jitterY);
}
