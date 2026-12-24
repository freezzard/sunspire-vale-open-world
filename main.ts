// Sunspire Vale hand-in: copy game + screenshots, write the dossier.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRootDir = dirname(fileURLToPath(import.meta.url));
const outputDirPath = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyEntryFolder(folderName: string): void {
  const sourceFolderPath = join(repoRootDir, folderName);
  const targetFolderPath = join(outputDirPath, folderName);
  if (existsSync(targetFolderPath)) {
    rmSync(targetFolderPath, { recursive: true, force: true });
  }
  cpSync(sourceFolderPath, targetFolderPath, { recursive: true });
}

mkdirSync(outputDirPath, { recursive: true });
copyEntryFolder("game");
copyEntryFolder("screenshots");

const dossierBytes = buildDossier(outputDirPath, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
});
writeFileSync(join(outputDirPath, "dossier.json"), dossierBytes);
console.log("Sunspire Vale dossier written:", dossierBytes.length, "bytes");
