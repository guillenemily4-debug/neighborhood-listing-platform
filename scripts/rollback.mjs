import { spawnSync } from "node:child_process";

console.log("Running production smoke tests...");

const smoke = spawnSync(
  process.execPath,
  ["scripts/smoke-test.mjs"],
  { stdio: "inherit" }
);

if (smoke.status !== 0) {
  console.error("RELEASE BLOCKED: Smoke test failed.");
  console.log("ROLLBACK TRIGGERED");
  console.log("DRY RUN: Would restore previous stable deployment.");
  console.log("DRY RUN: No production changes were made.");
  process.exit(1);
}

console.log("RELEASE PASSED: Rollback not required.");
process.exit(0);
