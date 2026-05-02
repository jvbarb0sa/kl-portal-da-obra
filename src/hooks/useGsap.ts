import { useEffect, useRef, type DependencyList, type RefObject } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsapSetup';

/**
 * Wraps a GSAP setup function in `gsap.context()` so all tweens/timelines/ScrollTriggers
 * created inside are auto-cleaned on unmount. Recommended pattern for GSAP + React.
 *
 * @param setup  Function that builds the animations. Receives the active context.
 * @param scope  Optional ref scoping selectors (so `'.thing'` only matches inside it).
 * @param deps   Re-run the setup when these change.
 */
export function useGsapContext(
  setup: (ctx: gsap.Context) => void,
  scope?: RefObject<HTMLElement | null>,
  deps: DependencyList = [],
) {
  useEffect(() => {
    // Respect reduced-motion preference: bail out entirely.
    if (typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq.matches) return;
    }

    const ctx = gsap.context((self) => setup(self), scope?.current ?? undefined);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

type ScrollRevealOptions = {
  /** CSS selector (resolved within `scope`) for elements to reveal. Defaults to direct children. */
  selector?: string;
  /** Translate distance in px (default 20). */
  y?: number;
  /** Stagger between items (default 0.08s). */
  stagger?: number;
  /** Duration per item (default 0.6s). */
  duration?: number;
  /** Trigger only the first time element enters (default true). */
  once?: boolean;
  /** ScrollTrigger start position (default 'top 85%'). */
  start?: string;
};

/**
 * Reveals elements with fade + translateY when they enter the viewport.
 * Uses ScrollTrigger.batch for performance on lists.
 */
export function useScrollReveal(
  scope: RefObject<HTMLElement | null>,
  opts: ScrollRevealOptions = {},
  deps: DependencyList = [],
) {
  const {
    selector,
    y = 20,
    stagger = 0.08,
    duration = 0.6,
    once = true,
    start = 'top 85%',
  } = opts;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq.matches) return;
    }
    const root = scope.current;
    if (!root) return;

    const targets = selector
      ? Array.from(root.querySelectorAll<HTMLElement>(selector))
      : Array.from(root.children) as HTMLElement[];

    if (targets.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.set(targets, { opacity: 0, y });

      ScrollTrigger.batch(targets, {
        start,
        once,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration,
            stagger,
            overwrite: true,
          }),
      });

      // Refresh in case layout shifted after mount (lazy images, fonts).
      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Convenience: a ref typed for HTMLDivElement, since most scopes are <div>. */
export function useGsapScopeRef<T extends HTMLElement = HTMLDivElement>() {
  return useRef<T>(null);
}