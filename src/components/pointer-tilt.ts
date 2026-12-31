/**
 * TrueValue Kanban-style card tilt.
 *
 * Hover itself does not move the surface (CSS only changes its accent border
 * and shadow). Horizontal pointer travel integrates into a rotateZ lean:
 * moving right turns clockwise, moving left turns counter-clockwise. The
 * angle is deliberately not decayed by a timer, so holding the pointer still
 * keeps the current lean. A small counter-move therefore reduces the angle
 * instead of snapping it to the opposite side; continuing in reverse carries
 * it through zero to the opposite lean.
 *
 * Mouse/pen movement works on hover. Touch movement only works while the
 * finger is down, and CSS `touch-action: pan-y` leaves vertical page scroll
 * to the browser. A real drag suppresses the click that follows it, while a
 * normal tap/click is untouched.
 */
export const KANBAN_TILT_MIN = -12;
export const KANBAN_TILT_MAX = 13;
/** Degrees added per horizontal pixel travelled. */
export const KANBAN_TILT_PER_PIXEL = 0.09;
const DRAG_CLICK_THRESHOLD = 10;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function nextKanbanTilt(current: number, deltaX: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(deltaX)) return 0;
  return clamp(
    current + deltaX * KANBAN_TILT_PER_PIXEL,
    KANBAN_TILT_MIN,
    KANBAN_TILT_MAX,
  );
}

type TiltEvent = {
  clientX: number;
  clientY: number;
  pointerType?: string;
  pointerId?: number;
  buttons?: number;
  preventDefault?: () => void;
  stopPropagation?: () => void;
};

type TiltState = {
  hasSample: boolean;
  x: number;
  y: number;
  tilt: number;
  downX: number | null;
  downY: number | null;
  pointerId: number | null;
  dragging: boolean;
  suppressClick: boolean;
};

const states = new WeakMap<HTMLElement, TiltState>();

function stateFor(el: HTMLElement): TiltState {
  let state = states.get(el);
  if (!state) {
    state = {
      hasSample: false,
      x: 0,
      y: 0,
      tilt: 0,
      downX: null,
      downY: null,
      pointerId: null,
      dragging: false,
      suppressClick: false,
    };
    states.set(el, state);
  }
  return state;
}

function paint(el: HTMLElement, tilt: number, settle = false) {
  // Travel paints immediately so the card follows the pointer with no lag.
  // Only returning to rest gets the short settling transition.
  el.classList.toggle("is-tilt-settling", settle);
  el.style.setProperty("--tilt-z", `${tilt.toFixed(2)}deg`);
  el.dataset.tilt = tilt.toFixed(2);
}

export function applyPointerTilt(el: HTMLElement, event: TiltEvent): boolean {
  const state = stateFor(el);
  const isTouch = event.pointerType === "touch";

  // A touch pointer must be in contact. Mouse/pen hover travel also tilts,
  // matching the owner's requested move-left/move-right interaction.
  if (isTouch && state.downX === null) return false;
  if (
    state.pointerId !== null &&
    event.pointerId !== undefined &&
    event.pointerId !== state.pointerId
  ) {
    return false;
  }

  const deltaX = state.hasSample ? event.clientX - state.x : 0;
  state.hasSample = true;
  state.x = event.clientX;
  state.y = event.clientY;
  state.tilt = nextKanbanTilt(state.tilt, deltaX);
  paint(el, state.tilt);

  const rect = el.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    const mx = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    const my = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
    el.style.setProperty("--mx", `${mx.toFixed(1)}%`);
    el.style.setProperty("--my", `${my.toFixed(1)}%`);
  }

  if (state.downX !== null && state.downY !== null) {
    const distance = Math.hypot(event.clientX - state.downX, event.clientY - state.downY);
    if (distance > DRAG_CLICK_THRESHOLD) {
      state.dragging = true;
      state.suppressClick = true;
      el.classList.add("is-tilt-dragging");
      // Prevent text selection / native link dragging during a pressed drag.
      // Hover movement and touch scrolling are not prevented.
      if (!isTouch && (event.buttons ?? 0) > 0) event.preventDefault?.();
    }
  }
  return true;
}

export function beginPointerTilt(el: HTMLElement, event: TiltEvent) {
  const state = stateFor(el);
  state.hasSample = true;
  state.x = event.clientX;
  state.y = event.clientY;
  state.downX = event.clientX;
  state.downY = event.clientY;
  state.pointerId = event.pointerId ?? null;
  state.dragging = false;
  state.suppressClick = false;
}

export function endPointerTilt(el: HTMLElement, event?: TiltEvent) {
  const state = stateFor(el);
  const wasTouch = event?.pointerType === "touch";
  state.downX = null;
  state.downY = null;
  state.pointerId = null;
  state.dragging = false;
  el.classList.remove("is-tilt-dragging");
  // Dropping a touch drag settles the card. Mouse/pen keeps its lean while
  // still hovering and settles on pointer leave instead.
  if (wasTouch) {
    state.tilt = 0;
    paint(el, 0, true);
  }
}

export function cancelPointerTilt(el: HTMLElement) {
  const state = stateFor(el);
  state.downX = null;
  state.downY = null;
  state.pointerId = null;
  state.dragging = false;
  state.suppressClick = false;
  state.hasSample = false;
  state.tilt = 0;
  el.classList.remove("is-tilt-dragging");
  paint(el, 0, true);
}

export function resetPointerTilt(el: HTMLElement) {
  cancelPointerTilt(el);
}

export function suppressTiltDragClick(el: HTMLElement, event: TiltEvent): boolean {
  const state = states.get(el);
  if (!state?.suppressClick) return false;
  state.suppressClick = false;
  event.preventDefault?.();
  event.stopPropagation?.();
  return true;
}

/** Spread onto the hero section / tournament card article. */
export function pointerTiltHandlers() {
  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) =>
      beginPointerTilt(event.currentTarget, event),
    onPointerMove: (event: React.PointerEvent<HTMLElement>) =>
      applyPointerTilt(event.currentTarget, event),
    onPointerUp: (event: React.PointerEvent<HTMLElement>) =>
      endPointerTilt(event.currentTarget, event),
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) =>
      resetPointerTilt(event.currentTarget),
    onPointerCancel: (event: React.PointerEvent<HTMLElement>) =>
      cancelPointerTilt(event.currentTarget),
    onClickCapture: (event: React.MouseEvent<HTMLElement>) =>
      suppressTiltDragClick(event.currentTarget, event),
  };
}
