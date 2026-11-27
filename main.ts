// Bargain Beacon: hand the Black Friday deal finder in.
// Node 22, standard library only. Copies the site (app/) and the
// screenshots beside this file into the output directory, then writes
// dossier.json with the vendored make.fun library, which the scorer
// rebuilds byte for byte from the same files. Run twice, the two runs
// must write the same bytes:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree(join(repoRoot, "app"), join(outDir, "app"));
if (existsSync(join(repoRoot, "screenshots"))) {
  copyTree(join(repoRoot, "screenshots"), join(outDir, "screenshots"));
}

// Caps mirror the scorer's: at most 4 screenshots of 256 KiB, app/ at most
// 993 files and 16 MiB, the dossier text at most 160 KiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
