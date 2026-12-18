// Ember Duel hand-in program: copies game/ and screenshots/ from this
// repository to the output directory and writes dossier.json there with the
// kit's buildDossier, byte for byte the same on every run.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = import.meta.dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log("ember-duel: game, screenshots and dossier.json written to " + outputDir);
