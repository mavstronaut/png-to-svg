import { test } from "node:test";
import assert from "node:assert/strict";
import { toComponentName } from "../dist/utils.js";
import { cleanSvg } from "../dist/svg-clean.js";
import { svgToJsx } from "../dist/svg-to-jsx.js";
import { generateComponent } from "../dist/react-gen.js";

test("toComponentName turns file names into PascalCase", () => {
  assert.equal(toComponentName("arrow-left.png"), "ArrowLeft");
  assert.equal(toComponentName("icon_home_24.png"), "IconHome24");
  assert.equal(toComponentName("Search.png"), "Search");
  assert.equal(toComponentName("LOGO.PNG"), "Logo");
});

test("cleanSvg strips boilerplate and uses currentColor", () => {
  const raw = `<?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 20010904//EN" "http://www.w3.org/TR/2001/REC-SVG-20010904/DTD/svg10.dtd">
<svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="10pt" height="10pt">
<metadata>
Created by potrace
</metadata>
<g fill="#000000" stroke="none">
<path d="M0 0h10v10H0z"/>
</g>
</svg>`;
  const svg = cleanSvg(raw, 10, 10);
  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">'));
  assert.ok(!svg.includes("<?xml"));
  assert.ok(!svg.includes("DOCTYPE"));
  assert.ok(!svg.includes("metadata"));
  assert.ok(!svg.includes("#000000"));
  assert.ok(!svg.includes("stroke="));
  assert.ok(svg.includes('fill="currentColor"'));
});

test("svgToJsx renames hyphenated attributes", () => {
  const out = svgToJsx('<path fill-rule="evenodd" clip-rule="evenodd" stroke-width="2"/>');
  assert.equal(out, '<path fillRule="evenodd" clipRule="evenodd" strokeWidth="2"/>');
});

test("generateComponent wraps the SVG in a typed React component", () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">\n<path fill-rule="evenodd" d="M0 0h24v24H0z"/>\n</svg>\n';
  const tsx = generateComponent("Box", svg);
  assert.match(tsx, /import type \{ SVGProps \} from "react";/);
  assert.match(tsx, /export function Box\(props: SVGProps<SVGSVGElement>\)/);
  assert.match(tsx, /viewBox="0 0 24 24"/);
  assert.match(tsx, /\{\.\.\.props\}/);
  assert.match(tsx, /fillRule="evenodd"/);
});

test("generateComponent rejects markup with no svg element", () => {
  assert.throws(() => generateComponent("Bad", "<path/>"), /Could not extract/);
});
