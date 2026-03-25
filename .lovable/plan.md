

## Improve "Evolução Financeira" Chart

### Problems visible in the screenshot
- The area fill is too subtle — barely visible gradient
- The line sits flat near the budget reference line, making it hard to distinguish
- No planned/projected budget line for comparison over time
- No percentage indicator or summary KPIs
- The chart feels static and uninformative
- No visual distinction between past and future months

### Changes — `src/components/dashboard/FinancialChart.tsx`

**1. Add a planned budget curve (linear distribution)**
- Create a second data series `planejado` that distributes `totalBudget` linearly across the project timeline
- This gives a proper baseline to compare against, making the S-curve shape meaningful

**2. Stronger gradient fill**
- Increase the area fill opacity from 0.15 → 0.25 at top, 0.02 → 0.06 at bottom
- Add a secondary lighter fill for the `planejado` area

**3. Add summary KPIs inside the chart header**
- Show "Realizado: R$ X" and "% do orçamento" as compact stats in the header bar
- Provides instant context without hovering

**4. Visual "today" marker**
- Add a vertical ReferenceLine at the current month with a subtle label
- Distinguishes past execution from future projection

**5. Improved tooltip**
- Show all three values (Realizado, Planejado, Orçamento)
- Add a percentage comparison line (e.g., "72% do orçamento")
- Slightly larger, with better spacing

**6. Better chart dimensions and styling**
- Increase height from 220 → 260px for better readability
- Use `natural` curve type instead of `monotone` for more organic shape
- Add subtle dot markers on the `realizado` line for each data point
- Refine the budget reference line label to show "Orçamento: R$ X"

**7. Add chart export button**
- Integrate the existing `ChartExportButton` component in the header

### Files modified
- `src/components/dashboard/FinancialChart.tsx` — all changes in this single file

