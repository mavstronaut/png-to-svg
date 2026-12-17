import { svgToJsx } from "./svg-to-jsx.js";

export function generateComponent(
  componentName: string,
  cleanedSvg: string
): string {
  const viewBoxMatch = cleanedSvg.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : "0 0 24 24";

  const innerMatch = cleanedSvg.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  if (!innerMatch) {
    throw new Error("Could not extract SVG inner content");
  }

  const innerJsx = svgToJsx(innerMatch[1].trim())
    .split("\n")
    .map((line) => `      ${line}`)
    .join("\n")
    .trimStart();

  return `import type { SVGProps } from "react";

export function ${componentName}(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${viewBox}"
      fill="currentColor"
      {...props}
    >
      ${innerJsx}
    </svg>
  );
}
`;
}
