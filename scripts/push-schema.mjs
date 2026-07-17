/*
 * One-shot schema pusher for Sondar.
 *
 * Runs supabase/schema.sql against the live database using the SECRET key via a
 * temporary public.exec_sql() bootstrap function (installed once by hand in the
 * dashboard SQL editor — see supabase/_bootstrap_exec_sql.sql).
 *
 * Steps:
 *   1. Confirm the bootstrap exec_sql RPC is reachable with the secret key.
 *   2. Push schema.sql (idempotent — safe to re-run).
 *   3. DROP the bootstrap function so it doesn't linger.
 *   4. Verify every expected table is reachable via the Data API.
 *
 * Usage:  node scripts/push-schema.mjs [--keep-bootstrap]
 * Reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SECRET_KEY from .env / .env.local.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(file) {
  let text;
  try {
    text = readFileSync(join(root, file), "utf8");
  } catch {
    return;
  }
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}
// .env.local wins over .env, matching Next.js precedence.
loadEnv(".env.local");
loadEnv(".env");

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SECRET =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!URL_ || !SECRET) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  process.exit(1);
}

const keepBootstrap = process.argv.includes("--keep-bootstrap");
const TABLES = ["emails", "recipients", "links", "events", "webhooks"];

async function execSql(sql) {
  const res = await fetch(`${URL_}/rest/v1/rpc/exec_sql`, {
    method: "POST",
    headers: {
      apikey: SECRET,
      Authorization: `Bearer ${SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql }),
  });
  const body = await res.text();
  return { ok: res.ok, status: res.status, body };
}

async function tableStatus(table) {
  const res = await fetch(
    `${URL_}/rest/v1/${table}?select=*&limit=0`,
    { headers: { apikey: SECRET, Authorization: `Bearer ${SECRET}` } },
  );
  return res.status; // 200 = reachable, 404 = missing
}

async function main() {
  console.log("→ Target:", URL_);

  // 1. Bootstrap present?
  const probe = await execSql("select 1;");
  if (probe.status === 404) {
    console.error(
      "\n✗ Bootstrap function public.exec_sql not found.\n" +
        "  Paste supabase/_bootstrap_exec_sql.sql into the dashboard SQL editor first.\n",
    );
    process.exit(2);
  }
  if (!probe.ok) {
    console.error(`\n✗ exec_sql probe failed (${probe.status}): ${probe.body}\n`);
    process.exit(2);
  }
  console.log("✓ Bootstrap exec_sql reachable");

  // 2. Push schema.
  const schema = readFileSync(join(root, "supabase", "schema.sql"), "utf8");
  const pushed = await execSql(schema);
  if (!pushed.ok) {
    console.error(`\n✗ Schema push failed (${pushed.status}): ${pushed.body}\n`);
    process.exit(3);
  }
  console.log("✓ Schema applied");

  // 3. Drop bootstrap unless told to keep it.
  if (!keepBootstrap) {
    const dropped = await execSql("drop function if exists public.exec_sql(text);");
    // The drop runs inside exec_sql itself; Postgres allows dropping the running
    // function's definition — the call completes before the drop takes effect.
    if (dropped.ok) console.log("✓ Bootstrap exec_sql removed");
    else console.log(`! Could not drop bootstrap (${dropped.status}): ${dropped.body}`);
  } else {
    console.log("! Keeping bootstrap exec_sql (--keep-bootstrap)");
  }

  // 4. Verify tables.
  console.log("\nVerifying tables via Data API:");
  let allOk = true;
  for (const t of TABLES) {
    const s = await tableStatus(t);
    const ok = s === 200;
    allOk = allOk && ok;
    console.log(`  ${ok ? "✓" : "✗"} ${t.padEnd(12)} ${s}`);
  }

  console.log(allOk ? "\nRESULT: schema live ✓" : "\nRESULT: some tables missing ✗");
  process.exit(allOk ? 0 : 4);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
