import { spawnSync } from "child_process";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scope = "mauricioabhs-projects";
const appUrl = "https://te-kae.vercel.app";
const TIMEOUT_MS = 45_000;

function parseEnv(path) {
  const vars = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) vars[m[1]] = m[2].trim();
  }
  return vars;
}

function vercelEnvAdd(key, target, value, { sensitive = false } = {}) {
  const argv = [
    "env",
    "add",
    key,
    target,
    "--value",
    value,
    "--yes",
    "--force",
    "--scope",
    scope,
  ];
  if (sensitive) argv.push("--sensitive");

  // Preview: no usar "main" (Production Branch). Rama develop para deploys preview.
  const isPreview = target === "preview";
  if (isPreview) {
    argv.splice(4, 0, "develop");
  }

  const t0 = Date.now();
  const r = spawnSync("vercel", argv, {
    cwd: root,
    encoding: "utf8",
    timeout: TIMEOUT_MS,
    shell: process.platform === "win32",
  });
  const ms = Date.now() - t0;
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
  const ok =
    !/git_branch_required|branch_not_found|"status":\s*"error"/i.test(out) &&
    (r.status === 0 ||
      /Overrode Environment Variable|Added Environment Variable/i.test(out));

  if (r.error?.code === "ETIMEDOUT") {
    throw new Error(`${key}@${target}: timeout — ${r.error.message}`);
  }
  if (!ok) {
    throw new Error(`${key}@${target}: exit ${r.status} — ${out}`);
  }
  if (/branch_not_found|git_branch_required|"status":\s*"error"/i.test(out)) {
    throw new Error(`${key}@${target}: ${out}`);
  }

  console.log(`OK ${key} → ${target} (${ms}ms)`);
}

const local = parseEnv(join(root, ".env.local"));
const plain = [
  ["TAIKAI_GRAPHQL_URL", local.TAIKAI_GRAPHQL_URL],
  ["MLH_EVENTS_URL", local.MLH_EVENTS_URL],
  ["LABLAB_HACKATHONS_URL", local.LABLAB_HACKATHONS_URL],
  ["HACKCLUB_EVENTS_URL", local.HACKCLUB_EVENTS_URL],
  ["NEXT_PUBLIC_APP_URL", appUrl],
];

const secrets = [
  ["DATABASE_URL", local.DATABASE_URL],
  ["SCRAPER_API_KEY", local.SCRAPER_API_KEY],
];

const targets = ["production", "preview", "development"];

for (const [key, value] of plain) {
  if (!value) continue;
  for (const target of targets) vercelEnvAdd(key, target, value);
}

for (const [key, value] of secrets) {
  if (!value) continue;
  vercelEnvAdd(key, "production", value, { sensitive: true });
  vercelEnvAdd(key, "preview", value, { sensitive: true });
  vercelEnvAdd(key, "development", value);
}

console.log("\n--- vercel env ls ---\n");
spawnSync("vercel", ["env", "ls", "--scope", scope], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32",
});
