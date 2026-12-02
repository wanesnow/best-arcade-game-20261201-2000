import { pointInLoop } from './geometry.mjs';
import { drawHarvestRosettes } from './harvest-stitches.mjs';

const LESSON_ROUTE = [{ x: -53, y: 27 }, { x: -53, y: -27 }, { x: 53, y: -27 }, { x: 53, y: 27 }, { x: -53, y: 27 }];
const LESSON_PODS = [{ x: -18, y: -3 }, { x: 18, y: 3 }];

function traceLessonThread(progress) {
  const traced = [LESSON_ROUTE[0]];
  let remaining = Math.min(1, Math.max(0, progress)) * 320;
  for (let corner = 1; corner < LESSON_ROUTE.length; corner++) {
    const previous = LESSON_ROUTE[corner - 1];
    const next = LESSON_ROUTE[corner];
    const length = Math.hypot(next.x - previous.x, next.y - previous.y);
    if (remaining < length) {
      traced.push({ x: previous.x + (next.x - previous.x) * remaining / length, y: previous.y + (next.y - previous.y) * remaining / length });
      break;
    }
    traced.push(next);
    remaining -= length;
  }
  return traced;
}

function strokeLessonThread(context, points) {
  context.beginPath();
  for (const [index, point] of points.entries()) {
    if (index === 0) context.moveTo(point.x, point.y); else context.lineTo(point.x, point.y);
  }
  context.stroke();
}

function drawLessonPod(context, pod, enclosed) {
  context.fillStyle = enclosed ? '#f4c46a30' : '#8aefc830';
  context.strokeStyle = enclosed ? '#ffe6a4' : '#8aefc8';
  context.lineWidth = 1.4;
  context.beginPath(); context.arc(pod.x, pod.y, 9, 0, Math.PI * 2); context.fill(); context.stroke();
  context.fillStyle = '#fff1d0';
  context.fillRect(pod.x - 1, pod.y - 3, 2, 6);
}

function drawLessonShuttle(context, tip) {
  context.fillStyle = '#fff6de';
  context.strokeStyle = '#ffffff';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(tip.x, tip.y - 7); context.lineTo(tip.x + 4, tip.y);
  context.lineTo(tip.x, tip.y + 7); context.lineTo(tip.x - 4, tip.y);
  context.closePath(); context.fill(); context.stroke();
}

export function drawWeavingLesson(context, columns, time) {
  const phase = (time % 3.2) / 3.2;
  for (const [step, center] of columns.entries()) {
    const progress = step === 0 ? 0.12 + phase * 0.42 : step === 1 ? 0.4 + phase * 0.57 : Math.min(1, 0.85 + phase * 0.5);
    const closed = step === 2 && progress >= 1;
    const traced = traceLessonThread(progress);
    const polygon = [...traced, LESSON_ROUTE[0]];
    context.save(); context.translate(center, 412);
    context.strokeStyle = '#54756b'; context.lineWidth = 1; context.setLineDash([3, 5]);
    strokeLessonThread(context, LESSON_ROUTE);
    context.setLineDash([]);
    context.strokeStyle = closed ? '#a3ffe1' : '#f4c46a'; context.lineWidth = 2;
    strokeLessonThread(context, traced);
    for (const pod of LESSON_PODS) {
      if (!closed) drawLessonPod(context, pod, step > 0 && pointInLoop(pod, polygon));
    }
    if (closed) drawHarvestRosettes(context, { success: true, age: 0.23 + Math.sin(phase * Math.PI) * 0.2, life: 1, stitches: LESSON_PODS });
    context.strokeStyle = '#f4c46a'; context.lineWidth = 1.5;
    context.beginPath(); context.arc(-53, 27, 11, 0, Math.PI * 2); context.stroke();
    drawLessonShuttle(context, traced[traced.length - 1]);
    context.font = '700 11px Arial, sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle';
    context.fillStyle = '#f4c46a'; context.fillText(String(step + 1), -69, -33);
    context.restore();
  }
}
