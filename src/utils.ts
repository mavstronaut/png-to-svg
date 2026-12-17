import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function checkPotrace(): Promise<void> {
  try {
    await execFileAsync("potrace", ["--version"]);
  } catch {
    console.error(
      "Error: potrace binary not found.\n\n" +
        "Install it:\n" +
        "  Ubuntu/Debian: sudo apt install potrace\n" +
        "  Fedora:        sudo dnf install potrace\n" +
        "  macOS:         brew install potrace\n"
    );
    process.exit(1);
  }
}

export function toComponentName(filename: string): string {
  return filename
    .replace(/\.png$/i, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
}
