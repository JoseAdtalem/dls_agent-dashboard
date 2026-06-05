/**
 * Build static export for CDN deploy (API routes temporarily moved aside).
 */
import { spawnSync } from "child_process";
import { existsSync, renameSync, rmSync } from "fs";
import { join } from "path";

const root = process.cwd();
const apiDir = join(root, "src/app/api");
const apiBackup = join(root, "src/app/_api_backup");

function moveApiAside() {
  if (existsSync(apiDir)) {
    if (existsSync(apiBackup)) {
      rmSync(apiBackup, { recursive: true, force: true });
    }
    renameSync(apiDir, apiBackup);
  }
}

function restoreApi() {
  if (existsSync(apiBackup)) {
    if (existsSync(apiDir)) {
      rmSync(apiDir, { recursive: true, force: true });
    }
    renameSync(apiBackup, apiDir);
  }
}

moveApiAside();

const result = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "true" },
  cwd: root
});

restoreApi();

process.exit(result.status ?? 1);
