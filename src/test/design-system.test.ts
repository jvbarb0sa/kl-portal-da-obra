/// <reference types="node" />
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

/**
 * Design System Guard Tests
 * --------------------------------------------------------------
 * These tests enforce KL_CONTROL_DESIGN_SYSTEM_v3_ENTERPRISE.md
 * on critical UI primitives: Button, Input, Textarea, Table, Dialog.
 *
 * They FAIL when:
 *  - Raw colors (hex, rgb, hsl literal, named tailwind colors) are used
 *  - Border-radius diverges from the canonical 6px (rounded-full / xl / 2xl)
 *  - Forbidden visual tropes appear (gradients, glassmorphism, blur)
 *  - Required semantic tokens are missing
 */

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const FORBIDDEN_RAW_COLOR = /#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(/;
// Bare tailwind palette classes (text-red-500, bg-blue-600 …). Allow neutral white/black tokens only via semantic vars.
const FORBIDDEN_PALETTE_CLASS =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:red|blue|green|yellow|orange|purple|pink|indigo|violet|teal|cyan|lime|emerald|sky|rose|fuchsia|amber|slate|gray|zinc|neutral|stone)-\d{2,3}\b/;
const FORBIDDEN_RADIUS = /\brounded-(?:full|xl|2xl|3xl)\b/;
const FORBIDDEN_VISUAL = /\b(?:bg-gradient-|backdrop-blur-|glassmorphism)\b/;

const components: Array<{ name: string; path: string; mustInclude: RegExp[] }> = [
  {
    name: "Button",
    path: "src/components/ui/button.tsx",
    mustInclude: [
      /rounded-\[6px\]/,
      /bg-primary/,
      /text-primary-foreground/,
      /focus-visible:ring-ring/,
    ],
  },
  {
    name: "Input",
    path: "src/components/ui/input.tsx",
    mustInclude: [/rounded-\[6px\]/, /border-input/, /bg-transparent/, /focus-visible:ring-ring/],
  },
  {
    name: "Textarea",
    path: "src/components/ui/textarea.tsx",
    mustInclude: [/rounded-\[6px\]/, /border-input/, /focus-visible:ring-ring/],
  },
  {
    name: "Table",
    path: "src/components/ui/table.tsx",
    mustInclude: [/text-muted-foreground/],
  },
  {
    name: "Dialog",
    path: "src/components/ui/dialog.tsx",
    mustInclude: [/bg-card/, /text-card-foreground/, /sm:rounded-\[6px\]/],
  },
];

describe("Design System — critical primitives", () => {
  for (const c of components) {
    describe(c.name, () => {
      const src = read(c.path);

      it("does not embed raw colors (hex / rgb)", () => {
        const match = src.match(FORBIDDEN_RAW_COLOR);
        expect(match, `Raw color found in ${c.path}: ${match?.[0]}`).toBeNull();
      });

      it("does not use bare tailwind palette classes", () => {
        const match = src.match(FORBIDDEN_PALETTE_CLASS);
        expect(
          match,
          `Forbidden palette class in ${c.path}: ${match?.[0]}. Use semantic tokens (bg-primary, text-foreground …).`,
        ).toBeNull();
      });

      it("does not diverge from the 6px radius", () => {
        const match = src.match(FORBIDDEN_RADIUS);
        expect(match, `Forbidden radius in ${c.path}: ${match?.[0]}`).toBeNull();
      });

      it("does not use gradients, glassmorphism or backdrop-blur", () => {
        const match = src.match(FORBIDDEN_VISUAL);
        expect(match, `Forbidden visual trope in ${c.path}: ${match?.[0]}`).toBeNull();
      });

      it("contains all required semantic tokens", () => {
        for (const re of c.mustInclude) {
          expect(re.test(src), `Missing required token ${re} in ${c.path}`).toBe(true);
        }
      });
    });
  }
});
