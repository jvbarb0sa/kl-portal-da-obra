

## Fix: Welcome card not centered

### Problem
The welcome card uses `transform: translate(-50%, -50%)` for centering, but framer-motion's `initial/animate` props (with `y` and `scale`) **override** the CSS `transform`, removing the centering translate entirely.

### Solution
For the welcome step (no anchor), calculate absolute pixel positions instead of relying on CSS transform centering. This way framer-motion's animation transforms won't conflict.

### Change — `src/components/ClientTour.tsx`

Update the positioning logic (lines 170-177) for the no-anchor case:

```typescript
if (!current.anchor || !anchorRect) {
  const cardHeight = cardRef.current?.offsetHeight ?? 220;
  setCardStyle({
    position: 'fixed',
    top: `${Math.max(EDGE_MARGIN, (window.innerHeight - cardHeight) / 2)}px`,
    left: `${Math.max(EDGE_MARGIN, (window.innerWidth - CARD_WIDTH) / 2)}px`,
  });
  return;
}
```

This computes the centered position with absolute pixels, so framer-motion's `y`/`scale` animation applies on top without destroying the centering.

