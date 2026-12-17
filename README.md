# png2svg

Convert monochrome PNG icons into clean SVGs with `currentColor` and typed React (TSX) components for use in Next.js + Tailwind projects.

## Prerequisites

- **Node.js** 22 or newer
- **potrace** system binary

Install potrace:

```bash
# Fedora
sudo dnf install potrace

# Ubuntu/Debian
sudo apt install potrace

# macOS
brew install potrace
```

## Setup

```bash
git clone https://github.com/mavstronaut/png-to-svg.git
cd png-to-svg
npm install   # also builds the CLI into dist/
```

To call it as `png2svg` from anywhere, run `npm link` inside the folder.

## Usage

PNG files can live anywhere — just pass the path.

```bash
# Single file (outputs next to the input)
./bin/png2svg ~/Downloads/arrow-left.png
# → ~/Downloads/arrow-left.svg
# → ~/Downloads/ArrowLeft.tsx

# Multiple files
./bin/png2svg ~/icons/home.png ~/icons/search.png ~/icons/menu.png

# Batch with glob
./bin/png2svg ~/project/assets/*.png

# Output to a specific directory
./bin/png2svg ~/icons/*.png -o src/components/icons/

# SVG only, skip React component generation
./bin/png2svg icon.png --no-tsx
```

## Options

| Flag | Description |
|------|-------------|
| `-o, --output <dir>` | Output directory (default: same directory as input file) |
| `--no-tsx` | Skip React TSX component generation |
| `-h, --help` | Show help |

## What it does

1. Flattens transparency onto white, converts to grayscale, and thresholds the image
2. Traces the bitmap into vector paths using potrace
3. Cleans the SVG: strips boilerplate, replaces `#000` with `currentColor`
4. Generates a typed React component that accepts `className` and all SVG props

## Using the generated components

```tsx
import { ArrowLeft } from "./icons/ArrowLeft";

// Color via Tailwind
<ArrowLeft className="text-blue-500" />

// Size + color
<ArrowLeft className="w-6 h-6 text-gray-700" />

// All standard SVG props work
<ArrowLeft className="w-8 h-8" onClick={handleClick} aria-label="Go back" />
```

The components use `fill="currentColor"` so they inherit color from the parent's `color` CSS property, which Tailwind's `text-*` utilities set.

## File naming

Component names are derived from the PNG filename in PascalCase:

| Input file | Component | Output files |
|-----------|-----------|-------------|
| `arrow-left.png` | `ArrowLeft` | `arrow-left.svg`, `ArrowLeft.tsx` |
| `icon_home_24.png` | `IconHome24` | `icon_home_24.svg`, `IconHome24.tsx` |
| `Search.png` | `Search` | `Search.svg`, `Search.tsx` |

## Tips

- It works best on single-color icons with a transparent or white background. Anything darker than mid-gray becomes the shape, so colors and gradients are flattened to one fill.
- Lowercase and uppercase extensions both work (`logo.png`, `logo.PNG`).

## Development

```bash
npm run build   # compile src/ to dist/
npm run dev     # recompile on change
npm test        # build, then run the unit and CLI tests
```

The CLI tests need `potrace` installed and are skipped without it.

## License

[MIT](LICENSE)
