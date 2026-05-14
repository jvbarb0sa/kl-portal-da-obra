import { useEffect, useRef, useState } from 'react';

/**
 * Window virtualization sem dependência externa.
 * Renderiza apenas itens visíveis ± buffer. Usado quando uma lista
 * passa do limite onde render direto vira gargalo de DOM/INP.
 */
interface VirtualListProps<T> {
  items: T[];
  itemHeight: number;
  buffer?: number;
  className?: string;
  renderItem: (item: T, index: number) => React.ReactNode;
  getKey: (item: T, index: number) => string | number;
}

export function VirtualList<T>({
  items,
  itemHeight,
  buffer = 4,
  className,
  renderItem,
  getKey,
}: VirtualListProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportH, setViewportH] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => setScrollTop(el.scrollTop);
    setViewportH(el.clientHeight);
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => setViewportH(el.clientHeight));
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', onScroll);
      ro.disconnect();
    };
  }, []);

  const total = items.length;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer);
  const visibleCount = Math.ceil((viewportH || 600) / itemHeight) + buffer * 2;
  const endIndex = Math.min(total, startIndex + visibleCount);
  const offsetY = startIndex * itemHeight;

  return (
    <div ref={ref} className={className} style={{ overflowY: 'auto', maxHeight: 600 }}>
      <div style={{ height: total * itemHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {items.slice(startIndex, endIndex).map((item, i) => (
            <div key={getKey(item, startIndex + i)} style={{ height: itemHeight }}>
              {renderItem(item, startIndex + i)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}