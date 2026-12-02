export const FIELD = { left: 66, right: 1214, top: 151, bottom: 671 };
export const THREAD_TIP_SEGMENTS = 5;
export const THREAD_CUT_DISTANCE = 13;
export const THREAD_ALERT_DISTANCE = 38;
export const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
export const distance = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

export function pointInLoop(point, vertices) {
  let inside = false;
  for (let index = 0, previous = vertices.length - 1; index < vertices.length; previous = index++) {
    const first = vertices[index];
    const second = vertices[previous];
    if ((first.y > point.y) !== (second.y > point.y) &&
      point.x < (second.x - first.x) * (point.y - first.y) / (second.y - first.y) + first.x) inside = !inside;
  }
  return inside;
}

export function distanceToThread(point, first, second) {
  const deltaX = second.x - first.x;
  const deltaY = second.y - first.y;
  const lengthSquared = deltaX * deltaX + deltaY * deltaY;
  const fraction = lengthSquared ? clamp(((point.x - first.x) * deltaX + (point.y - first.y) * deltaY) / lengthSquared, 0, 1) : 0;
  return Math.hypot(point.x - first.x - fraction * deltaX, point.y - first.y - fraction * deltaY);
}

export function nearestThreadSegment(point, vertices, excludedTail = THREAD_TIP_SEGMENTS) {
  let closestDistance = Infinity;
  let segmentIndex = -1;
  for (let index = 1; index < vertices.length - excludedTail; index++) {
    const separation = distanceToThread(point, vertices[index - 1], vertices[index]);
    if (separation < closestDistance) { closestDistance = separation; segmentIndex = index; }
  }
  return { distance: closestDistance, segmentIndex };
}

export function polygonArea(vertices) {
  let area = 0;
  for (let index = 0; index < vertices.length; index++) {
    const next = vertices[(index + 1) % vertices.length];
    area += vertices[index].x * next.y - next.x * vertices[index].y;
  }
  return Math.abs(area / 2);
}

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let mixed = Math.imul(state ^ state >>> 15, 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}
