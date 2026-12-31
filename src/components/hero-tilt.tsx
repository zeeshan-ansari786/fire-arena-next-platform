"use client";
import type { ReactNode } from "react";
import { pointerTiltHandlers } from "@/components/pointer-tilt";

/**
 * Home hero surface. No automatic float and no hover lift: CSS hover only
 * changes the accent border/shadow, while horizontal pointer travel gives
 * the Kanban rotateZ lean (right clockwise, left counter-clockwise).
 */
export function HeroTilt({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={className} {...pointerTiltHandlers()}>
      {children}
    </section>
  );
}
