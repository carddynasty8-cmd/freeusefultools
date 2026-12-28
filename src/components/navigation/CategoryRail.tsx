import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Native touch scrolling with generously sized, keyboard-accessible controls. */
export function CategoryRail({ children, activeKey }: { children: ReactNode; activeKey: string }) {
  const rail = useRef<HTMLElement>(null);
  const target = useRef<number | null>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    target.current = null;
    const clearTarget = () => {
      target.current = null;
    };
    const update = () =>
      setEdges({
        start: element.scrollLeft <= 2,
        end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2,
      });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    element.addEventListener("scrollend", clearTarget);
    const selected = element.querySelector<HTMLElement>('[data-selected="true"]');
    if (selected) {
      const offset = selected.offsetLeft - element.offsetLeft;
      if (
        offset < element.scrollLeft ||
        offset + selected.offsetWidth > element.scrollLeft + element.clientWidth
      ) {
        element.scrollTo({ left: offset - (element.clientWidth - selected.offsetWidth) / 2 });
      }
    }
    update();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
      element.removeEventListener("scrollend", clearTarget);
    };
  }, [activeKey]);

  const move = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    target.current = Math.max(
      0,
      Math.min(
        element.scrollWidth - element.clientWidth,
        (target.current ?? element.scrollLeft) + direction * element.clientWidth * 0.75,
      ),
    );
    element.scrollTo({ left: target.current });
  };

  return (
    <div className="category-rail" data-start={edges.start} data-end={edges.end}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">
          Categories <span className="ml-1 font-normal opacity-70">· Swipe to explore</span>
        </p>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Previous categories"
            aria-controls="category-tabs"
            disabled={edges.start}
            onClick={() => move(-1)}
            className="category-rail-arrow"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next categories"
            aria-controls="category-tabs"
            disabled={edges.end}
            onClick={() => move(1)}
            className="category-rail-arrow"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="category-rail-track">
        <nav
          ref={rail}
          id="category-tabs"
          aria-label="Tool categories"
          className="category-tabs no-scrollbar"
          onPointerDown={() => {
            target.current = null;
          }}
          onTouchStart={() => {
            target.current = null;
          }}
          onWheel={() => {
            target.current = null;
          }}
        >
          {children}
        </nav>
      </div>
    </div>
  );
}
