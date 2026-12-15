"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type CursorState = "default" | "interactive" | "view" | "text";

export default function CustomCursor() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef<CursorState>("default");
  const visibleRef = useRef(false);

  useEffect(() => {
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncCapability = () => {
      const active = finePointerQuery.matches && !reducedMotionQuery.matches;
      setEnabled(active);
      document.documentElement.classList.toggle("lumen-cursor-active", active);
    };

    syncCapability();
    finePointerQuery.addEventListener("change", syncCapability);
    reducedMotionQuery.addEventListener("change", syncCapability);

    return () => {
      finePointerQuery.removeEventListener("change", syncCapability);
      reducedMotionQuery.removeEventListener("change", syncCapability);
      document.documentElement.classList.remove("lumen-cursor-active");
    };
  }, []);

  // Reset hover state on route navigation
  useEffect(() => {
    stateRef.current = "default";
    if (rootRef.current) {
      rootRef.current.dataset.state = "default";
      rootRef.current.dataset.pressed = "false";
    }
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const setCursorState = (next: CursorState) => {
      if (stateRef.current === next) return;
      stateRef.current = next;
      if (rootRef.current) {
        rootRef.current.dataset.state = next;
      }
    };

    const resolveTargetState = (target: EventTarget | null): CursorState => {
      if (!(target instanceof Element)) return "default";
      if (
        target.closest(
          'input:not([type="radio"]):not([type="checkbox"]):not([type="submit"]):not([type="button"]), textarea, select',
        )
      ) {
        return "text";
      }
      if (target.closest('[data-cursor="view"], article a:has(img)')) {
        return "view";
      }
      if (target.closest('a, button, [role="button"], summary')) {
        return "interactive";
      }
      return "default";
    };

    const onMouseMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!visibleRef.current) {
        visibleRef.current = true;
        ringX = targetX;
        ringY = targetY;
        if (rootRef.current) rootRef.current.dataset.visible = "true";
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      setCursorState(resolveTargetState(event.target));
    };

    const onMouseOver = (event: MouseEvent) => {
      setCursorState(resolveTargetState(event.target));
    };

    const onMouseDown = () => {
      if (rootRef.current) rootRef.current.dataset.pressed = "true";
    };

    const onMouseUp = () => {
      if (rootRef.current) rootRef.current.dataset.pressed = "false";
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      if (rootRef.current) {
        rootRef.current.dataset.visible = "false";
        rootRef.current.dataset.pressed = "false";
      }
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    document.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    document.addEventListener("mousedown", onMouseDown, { passive: true });
    document.addEventListener("mouseup", onMouseUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mouseup", onMouseUp);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-visible="false"
      data-state="default"
      data-pressed="false"
      className="lumen-cursor pointer-events-none fixed inset-0 z-[9999] overflow-hidden mix-blend-difference"
    >
      <div ref={ringRef} className="lumen-cursor-ring">
        <span className="lumen-cursor-label">VIEW</span>
      </div>
      <div ref={dotRef} className="lumen-cursor-dot" />
    </div>
  );
}
