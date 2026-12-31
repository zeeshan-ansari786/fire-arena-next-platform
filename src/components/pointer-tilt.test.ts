import { describe, expect, it } from "vitest";
import {
  applyPointerTilt,
  beginPointerTilt,
  endPointerTilt,
  KANBAN_TILT_MAX,
  KANBAN_TILT_MIN,
  nextKanbanTilt,
  suppressTiltDragClick,
} from "./pointer-tilt";

function fakeElement() {
  const values = new Map<string, string>();
  const classes = new Set<string>();
  return {
    dataset: {} as Record<string, string>,
    style: {
      setProperty: (name: string, value: string) => values.set(name, value),
      getPropertyValue: (name: string) => values.get(name) ?? "",
    },
    classList: {
      add: (name: string) => classes.add(name),
      remove: (name: string) => classes.delete(name),
      contains: (name: string) => classes.has(name),
      toggle: (name: string, force?: boolean) => {
        if (force) classes.add(name); else classes.delete(name);
        return classes.has(name);
      },
    },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 300 }),
  } as unknown as HTMLElement;
}

describe("TrueValue Kanban tilt", () => {
  it("is proportional to horizontal travel and clamps to +13 / -12 degrees", () => {
    expect(nextKanbanTilt(0, 100)).toBeCloseTo(9);
    expect(nextKanbanTilt(0, 1_000)).toBe(KANBAN_TILT_MAX);
    expect(nextKanbanTilt(0, -1_000)).toBe(KANBAN_TILT_MIN);
  });

  it("small counter-move reduces the lean instead of flipping it", () => {
    const right = nextKanbanTilt(0, 120);
    const reduced = nextKanbanTilt(right, -20);
    expect(right).toBeCloseTo(10.8);
    expect(reduced).toBeCloseTo(9);
    expect(reduced).toBeGreaterThan(0);
  });

  it("continued reverse travel crosses zero to the opposite lean", () => {
    expect(nextKanbanTilt(10.8, -200)).toBeCloseTo(-7.2);
  });

  it("holds the same angle while the pointer is held still", () => {
    const el = fakeElement();
    applyPointerTilt(el, { clientX: 100, clientY: 100, pointerType: "mouse" });
    applyPointerTilt(el, { clientX: 220, clientY: 100, pointerType: "mouse" });
    const held = el.dataset.tilt;
    applyPointerTilt(el, { clientX: 220, clientY: 100, pointerType: "mouse" });
    applyPointerTilt(el, { clientX: 220, clientY: 140, pointerType: "mouse" });
    expect(held).toBe("10.80");
    expect(el.dataset.tilt).toBe(held);
    expect(el.style.getPropertyValue("--tilt-z")).toBe("10.80deg");
  });

  it("touch tilts only during contact, then settles and suppresses drag click", () => {
    const el = fakeElement();
    expect(
      applyPointerTilt(el, { clientX: 100, clientY: 100, pointerType: "touch", pointerId: 1 }),
    ).toBe(false);

    beginPointerTilt(el, { clientX: 100, clientY: 100, pointerType: "touch", pointerId: 1 });
    applyPointerTilt(el, { clientX: 60, clientY: 104, pointerType: "touch", pointerId: 1 });
    expect(el.dataset.tilt).toBe("-3.60");
    expect(el.classList.contains("is-tilt-dragging")).toBe(true);

    endPointerTilt(el, { clientX: 60, clientY: 104, pointerType: "touch", pointerId: 1 });
    expect(el.dataset.tilt).toBe("0.00");

    let prevented = false;
    let stopped = false;
    expect(
      suppressTiltDragClick(el, {
        clientX: 60,
        clientY: 104,
        preventDefault: () => { prevented = true; },
        stopPropagation: () => { stopped = true; },
      }),
    ).toBe(true);
    expect(prevented).toBe(true);
    expect(stopped).toBe(true);
  });

  it("a normal tap does not suppress its click", () => {
    const el = fakeElement();
    beginPointerTilt(el, { clientX: 100, clientY: 100, pointerType: "touch", pointerId: 2 });
    applyPointerTilt(el, { clientX: 103, clientY: 101, pointerType: "touch", pointerId: 2 });
    endPointerTilt(el, { clientX: 103, clientY: 101, pointerType: "touch", pointerId: 2 });
    expect(suppressTiltDragClick(el, { clientX: 103, clientY: 101 })).toBe(false);
  });
});
