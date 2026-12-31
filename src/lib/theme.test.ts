import {describe,it,expect} from "vitest";
import {readFileSync} from "node:fs";
import {join} from "node:path";

const css=readFileSync(join(process.cwd(),"src/app/globals.css"),"utf8");
const pkg=readFileSync(join(process.cwd(),"package.json"),"utf8");

describe("Fire Arena design system tokens",()=>{
 it("uses Night only with animation always on",()=>{
  expect(css).toContain('[data-theme="night"]');
  for(const t of ["purple","emerald","white"])
   expect(css).not.toContain(`[data-theme="${t}"]`);
  expect(css).toContain("@keyframes hero-float");
  expect(css).toContain("@keyframes mobile-menu-in");
 });
 it("defines semantic surface, text and status roles",()=>{
  for(const token of ["--canvas","--nav","--surface-panel","--surface-card",
   "--surface-well","--surface-overlay","--backdrop","--text-primary","--text-muted",
   "--text-hint","--text-placeholder","--text-disabled","--text-link","--text-inverse",
   "--success-bg","--success-fg","--warning-bg","--warning-fg","--danger-bg",
   "--danger-fg","--info-bg","--info-fg","--focus"])
   expect(css).toContain(token);
 });
 it("uses the agreed geometry and motion scale",()=>{
  expect(css).toContain("--control-h:36px");
  expect(css).toContain("--control-h:44px"); // mobile override
  expect(css).toContain("--badge-h:22px");
  expect(css).toContain("--row-h:40px");
  for(const m of ["--motion-fast:150ms","--motion-normal:220ms","--motion-sheet:300ms","--motion-exit:200ms"])
   expect(css).toContain(m);
 });
 it("supports focus, forced colours, reduced motion and tabular numerals",()=>{
  expect(css).toContain(":focus-visible");
  expect(css).toContain("forced-colors:active");
  expect(css).toContain("prefers-reduced-motion:reduce");
  expect(css).toContain("font-variant-numeric:tabular-nums");
 });
 it("preserves shooting stars and uses no private ThemeKit package",()=>{
  expect(css).toContain(".shooting-stars");
  expect(pkg).not.toContain("platform-shell");
  expect(css).not.toContain("truevalue-themekit");
 });
});
