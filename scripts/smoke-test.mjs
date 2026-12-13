const baseURL =
  process.env.BASE_URL ||
  "https://neighborhood-listing-platform-tau.vercel.app";

const endpoints = ["/", "/api/listings", "/api/health"];

let failed = false;

for (const endpoint of endpoints) {
  try {
    const response = await fetch(`${baseURL}${endpoint}`, {
      signal: AbortSignal.timeout(30000),
    });

    if (response.status !== 200) {
      console.error(
        `SMOKE TEST FAILED: ${endpoint} HTTP ${response.status}`
      );
      failed = true;
    } else {
      console.log(
        `PASS: ${endpoint} HTTP ${response.status}`
      );
    }
  } catch (error) {
    console.error(`SMOKE TEST FAILED: ${endpoint}`, error.message);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log("ALL SMOKE TESTS PASSED");
process.exit(0);
