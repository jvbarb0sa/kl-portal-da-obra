

## Fix: Coachmark card overflow on header elements

The card (340px wide) is positioned centered below the anchor element. For notifications and profile icons near the right edge of the screen, this causes the card to overflow and get clipped.

### Change

**`src/components/ClientTour.tsx`** — Update the positioning logic (lines 178-196) to clamp the card within the viewport:

- For `placement: 'bottom'`: calculate the ideal centered `left`, then clamp it so the card stays at least 16px from both edges. Use `Math.min` / `Math.max` with `window.innerWidth - CARD_WIDTH - 16` and `16`.
- For `placement: 'right'`: if the card would overflow the right edge, flip to `left` of the anchor instead. Also clamp vertically.
- Remove the `transform` CSS offset since we'll compute absolute pixel positions directly (avoids the transform causing the overflow).

This ensures the card never clips on any screen size while staying visually close to its anchor.

