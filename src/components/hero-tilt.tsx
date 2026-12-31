"use client";
import type { ReactNode } from "react";
import { applyPointerTilt, resetPointerTilt } from "@/components/pointer-tilt";

/**
 * Home hero surface. No automatic float: it only moves while a fine
 * pointer (mouse/pen) travels over it, tilting toward the pointer's
 * position and direction like a kanban card being hovered/dragged.
 * Touch pointers are ignored by applyPointerTilt.
 */
export function HeroTilt({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={className}
      onPointerMove={(e) =>
        applyPointerTilt(e.currentTarget, e, { maxRotateX: 3, maxRotateY: 4.5, maxRotateZ: 0.5 })
      }
      onPointerLeave={(e) => resetPointerTilt(e.currentTarget)}
      onPointerCancel={(e) => resetPointerTilt(e.currentTarget)}
    >
      {children}
    </section>
  );
}
