

## Fix: Portal Switcher requiring double-click

### Root Cause
When the user clicks "Ir para Portal Gestão/Cliente", `setActivePortal(targetPortal)` and `navigate(targetRoute)` fire in the same synchronous block. React 18 batches the state update, so when the new route renders, `activePortal` still holds the **old** value. The new layout reads stale `activePortal`, causing it to not fully switch on the first click — requiring a second press.

### Solution
Use `ReactDOM.flushSync` to force the `activePortal` state update to commit **before** calling `navigate`. This guarantees the new route renders with the correct portal context immediately.

### File Changed
**`src/components/PortalSwitcher.tsx`**

```tsx
import { flushSync } from 'react-dom';

const handleSwitch = () => {
  flushSync(() => {
    setActivePortal(targetPortal);
  });
  navigate(targetRoute);
};
```

Single-file, 2-line change. No other files affected.

