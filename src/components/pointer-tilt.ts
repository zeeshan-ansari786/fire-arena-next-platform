/**
 * Pointer-direction tilt, kanban-card style.
 *
 * The tilt combines where the pointer is on the surface with which way it
 * is travelling: moving/pointing left leans the surface left (negative
 * rotateY + a slight counter-clockwise rotateZ), moving/pointing right
 * leans it right. Vertical position/movement drives rotateX the same way.
 * Touch pointers never tilt; the CSS hover lift is likewise gated behind
 * (hover:hover) and (pointer:fine).
 */
export type PointerTiltOptions = {
  /** Max rotateX in degrees from vertical pointer position. */
  maxRotateX: number;
  /** Max rotateY in degrees from horizontal pointer position. */
  maxRotateY: number;
  /** Max rotateZ lean in degrees from horizontal travel direction. */
  maxRotateZ?: number;
};

type PointerSample = { x: number; y: number; dx: number; dy: number };

const lastSample = new WeakMap<HTMLElement, PointerSample>();

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function applyPointerTilt(
  el: HTMLElement,
  event: { clientX: number; clientY: number; pointerType?: string },
  { maxRotateX, maxRotateY, maxRotateZ = 0 }: PointerTiltOptions,
): boolean {
  if (event.pointerType === "touch") return false;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;

  // Position: -1 at the left/top edge, 0 at centre, 1 at right/bottom.
  const nx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
  const ny = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);

  // Direction: smoothed travel since the previous event, so a fast flick
  // leans the surface into the movement and then settles back to the
  // position-based tilt instead of jittering on every event.
  const prev = lastSample.get(el);
  const rawDx = prev ? clamp((event.clientX - prev.x) / 28, -1, 1) : 0;
  const rawDy = prev ? clamp((event.clientY - prev.y) / 28, -1, 1) : 0;
  const dx = prev ? prev.dx * 0.55 + rawDx * 0.45 : 0;
  const dy = prev ? prev.dy * 0.55 + rawDy * 0.45 : 0;
  lastSample.set(el, { x: event.clientX, y: event.clientY, dx, dy });

  const rotateY = clamp(nx * maxRotateY + dx * maxRotateY * 0.45, -maxRotateY * 1.3, maxRotateY * 1.3);
  const rotateX = clamp(-ny * maxRotateX - dy * maxRotateX * 0.45, -maxRotateX * 1.3, maxRotateX * 1.3);
  const rotateZ = dx * maxRotateZ;

  el.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
  el.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
  el.style.setProperty("--tilt-z", `${rotateZ.toFixed(2)}deg`);
  // Pointer position for the existing radial glow on cards.
  el.style.setProperty("--mx", `${(((nx + 1) / 2) * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${(((ny + 1) / 2) * 100).toFixed(1)}%`);
  return true;
}

export function resetPointerTilt(el: HTMLElement) {
  lastSample.delete(el);
  el.style.setProperty("--tilt-x", "0deg");
  el.style.setProperty("--tilt-y", "0deg");
  el.style.setProperty("--tilt-z", "0deg");
}
