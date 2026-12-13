/**
 * Builds the installable plugin: `<out>/.claude-plugin/marketplace.json` and
 * `<out>/plugin/` — skills and docs only, with the CLI resolved from the
 * consumer's PATH. Usage: node scripts/build-plugin.ts <out>
 */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  PLUGIN_DIRECTORY,
  PLUGIN_MANIFEST_PATH,
  strictDirectoryPolicyValidation,
  strictPluginValidation,
  writePluginPackaging,
} from "../packages/host-claude-code/src/packaging.ts";
import {
  releaseManifest,
  releaseMarketplace,
} from "../packages/host-claude-code/src/release-build.ts";

const given = process.argv[2];
if (given === undefined) throw new Error("usage: build-plugin.ts <out>");
const out = resolve(given);
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const plugin = join(out, PLUGIN_DIRECTORY);
const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, ".claude-plugin"), { recursive: true });
mkdirSync(plugin, { recursive: true });

// The specified package passes its own strict validation, and its skill is
// what ships: the release no longer replaces `specstride-run` with the
// foreground skill of `release-build.ts`, because the verbs that path needs
// (derive, the judgment exchange, validate, promote, render, launch, wait)
// are in the CLI. The reverse skill still does not ship: `reverse` is not in
// this build, and a shipped skill must not name a verb that refuses.
writePluginPackaging(plugin);
strictPluginValidation(plugin);

rmSync(join(plugin, ".claude-plugin", "marketplace.json"), { force: true });
rmSync(join(plugin, "skills", "specstride-reverse"), { recursive: true, force: true });
writeFileSync(join(plugin, PLUGIN_MANIFEST_PATH), json(releaseManifest()));
writeFileSync(join(out, ".claude-plugin", "marketplace.json"), json(releaseMarketplace()));

// The release ships no host hooks (owner ruling 2026-11-05): no run depends on
// them (`noRunDependsOnAHostHook`), and the directory will accept command hooks
// only from verified organizations. No bundled CLI either (directory policy
// 2026-11-10): the CLI is whatever `specstride` the consumer has on PATH.
rmSync(join(plugin, "hooks"), { recursive: true, force: true });
rmSync(join(plugin, "bin"), { recursive: true, force: true });

for (const file of ["LICENSE", "NOTICE"]) copyFileSync(join(root, file), join(plugin, file));
copyFileSync(join(here, "plugin-README.md"), join(plugin, "README.md"));
// The directory listing icon: the specstride.ai mark on a white square, 1024 px (the portal takes it at the first save).
copyFileSync(join(here, "plugin-icon.png"), join(plugin, ".claude-plugin", "icon.png"));

// Post-assembly directory-policy gate: checks every final shipped file
// (including plugin.json, README.md, LICENSE, NOTICE, icon.png, and skills).
strictDirectoryPolicyValidation(plugin);

console.log(`built ${plugin}`);
