import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { checkPotrace, toComponentName } from "./utils.js";
import { trace } from "./trace.js";
import { cleanSvg } from "./svg-clean.js";
import { generateComponent } from "./react-gen.js";

function printHelp(): void {
  console.log(`
Usage: png2svg [options] <file.png ...>

Convert PNG icons to SVG with currentColor and optional React TSX components.

Options:
  -o, --output <dir>   Output directory (default: same as input file)
  --no-tsx             Skip React component generation
  -h, --help           Show this help message

Examples:
  png2svg icon.png
  png2svg icons/*.png -o out/
  png2svg logo.png --no-tsx
`.trim());
}

interface Options {
  files: string[];
  outputDir: string | null;
  tsx: boolean;
}

function parseArgs(argv: string[]): Options {
  const files: string[] = [];
  let outputDir: string | null = null;
  let tsx = true;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      printHelp();
      process.exit(0);
    } else if (arg === "--no-tsx") {
      tsx = false;
    } else if (arg === "-o" || arg === "--output") {
      outputDir = argv[++i];
      if (!outputDir) {
        console.error("Error: -o requires a directory argument");
        process.exit(1);
      }
    } else if (arg.startsWith("-")) {
      console.error(`Unknown option: ${arg}`);
      process.exit(1);
    } else {
      files.push(arg);
    }
  }

  return { files, outputDir, tsx };
}

async function processFile(
  inputPath: string,
  outputDir: string | null,
  tsx: boolean
): Promise<void> {
  const basename = path.basename(inputPath, path.extname(inputPath));
  const dir = outputDir ?? path.dirname(inputPath);
  const svgPath = path.join(dir, `${basename}.svg`);

  const { svg: rawSvg, width, height } = await trace(inputPath);
  const svg = cleanSvg(rawSvg, width, height);
  writeFileSync(svgPath, svg);

  const outputs = [svgPath];

  if (tsx) {
    const componentName = toComponentName(path.basename(inputPath));
    const tsxContent = generateComponent(componentName, svg);
    const tsxPath = path.join(dir, `${componentName}.tsx`);
    writeFileSync(tsxPath, tsxContent);
    outputs.push(tsxPath);
  }

  console.log(`${inputPath} → ${outputs.join(", ")}`);
}

async function main(): Promise<void> {
  const { files, outputDir, tsx } = parseArgs(process.argv.slice(2));

  if (files.length === 0) {
    printHelp();
    process.exit(1);
  }

  await checkPotrace();

  if (outputDir) {
    mkdirSync(outputDir, { recursive: true });
  }

  const errors: string[] = [];

  for (const file of files) {
    if (!file.toLowerCase().endsWith(".png")) {
      console.warn(`Skipping non-PNG file: ${file}`);
      continue;
    }
    if (!existsSync(file)) {
      console.error(`File not found: ${file}`);
      errors.push(file);
      continue;
    }
    try {
      await processFile(file, outputDir, tsx);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Error processing ${file}: ${msg}`);
      errors.push(file);
    }
  }

  if (errors.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
