export function cleanSvg(
  rawSvg: string,
  width: number,
  height: number
): string {
  let svg = rawSvg;

  svg = svg.replace(/<\?xml[^?]*\?>\s*/g, "");
  svg = svg.replace(/<!DOCTYPE[^>]*>\s*/g, "");
  svg = svg.replace(/<metadata>[\s\S]*?<\/metadata>\s*/g, "");

  svg = svg.replace(
    /<svg[^>]*>/,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">`
  );

  svg = svg.replace(/fill="#000000"/g, 'fill="currentColor"');
  svg = svg.replace(/fill="#000"/g, 'fill="currentColor"');
  svg = svg.replace(/fill="black"/g, 'fill="currentColor"');

  svg = svg.replace(/\s*stroke="none"/g, "");

  svg = svg.replace(/\n{3,}/g, "\n");
  svg = svg.trimEnd() + "\n";

  return svg;
}
