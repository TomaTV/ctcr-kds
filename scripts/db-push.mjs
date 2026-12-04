import { spawnSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manquant dans .env.local");
  process.exit(1);
}

const { status } = spawnSync(
  "npx",
  ["supabase", "db", "push", "--db-url", process.env.DATABASE_URL, ...process.argv.slice(2)],
  { stdio: "inherit", shell: true },
);
process.exit(status ?? 1);
