const SVG_ATTR_MAP: Record<string, string> = {
  "clip-path": "clipPath",
  "clip-rule": "clipRule",
  "fill-opacity": "fillOpacity",
  "fill-rule": "fillRule",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "letter-spacing": "letterSpacing",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-opacity": "strokeOpacity",
  "stroke-width": "strokeWidth",
  "text-anchor": "textAnchor",
  "text-decoration": "textDecoration",
  "xlink:href": "xlinkHref",
};

export function svgToJsx(svgMarkup: string): string {
  let jsx = svgMarkup;
  for (const [attr, jsxAttr] of Object.entries(SVG_ATTR_MAP)) {
    jsx = jsx.replaceAll(`${attr}=`, `${jsxAttr}=`);
  }
  return jsx;
}
