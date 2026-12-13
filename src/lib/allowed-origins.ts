export function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) {
    return true;
  }

  const allowedOrigins = new Set<string>();

  function addOrigin(value: string | undefined) {
    if (!value) return;

    try {
      allowedOrigins.add(new URL(value).origin);
    } catch {
      // Ignore invalid configuration values.
    }
  }

  if (process.env.FRONTEND_URL) {
    addOrigin(process.env.FRONTEND_URL);
  } else if (process.env.VERCEL !== "1") {
    addOrigin("http://localhost:3000");
    addOrigin("http://127.0.0.1:3000");
  }

  if (process.env.VERCEL_URL) {
    addOrigin(`https://${process.env.VERCEL_URL}`);
  }

  if (process.env.VERCEL_BRANCH_URL) {
    addOrigin(`https://${process.env.VERCEL_BRANCH_URL}`);
  }

  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.VERCEL_PROJECT_PRODUCTION_URL
  ) {
    addOrigin(
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    );
  }

  return allowedOrigins.has(origin);
}