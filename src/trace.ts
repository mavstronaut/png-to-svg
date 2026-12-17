import sharp from "sharp";
import { spawn } from "node:child_process";

interface TraceResult {
  svg: string;
  width: number;
  height: number;
}

function runPotrace(pgmBuffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const proc = spawn("potrace", ["-s", "-u", "1", "-o", "-", "-"]);
    const chunks: Buffer[] = [];

    proc.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    proc.stderr.on("data", (chunk: Buffer) => {
      const msg = chunk.toString().trim();
      if (msg) console.warn(`potrace: ${msg}`);
    });

    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`potrace exited with code ${code}`));
      } else {
        resolve(Buffer.concat(chunks).toString("utf-8"));
      }
    });

    proc.stdin.write(pgmBuffer);
    proc.stdin.end();
  });
}

export async function trace(pngPath: string): Promise<TraceResult> {
  const image = sharp(pngPath);
  const metadata = await image.metadata();
  const width = metadata.width!;
  const height = metadata.height!;

  const rawBuffer = await sharp(pngPath)
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .grayscale()
    .threshold(128)
    .raw()
    .toBuffer();

  const header = `P5\n${width} ${height}\n255\n`;
  const pgmBuffer = Buffer.concat([Buffer.from(header), rawBuffer]);

  const svg = await runPotrace(pgmBuffer);
  return { svg, width, height };
}
