import { createServer } from "node:http";
import next from "next";

const hostname = "0.0.0.0";
const port = 3000;

const app = next({
  dev: false,
  hostname,
  port,
});

const handle = app.getRequestHandler();

const publicRequests = new Map();
const sensitiveRequests = new Map();
const webhookRequests = new Map();

const PUBLIC_LIMIT = 100;
const PUBLIC_WINDOW = 15 * 60 * 1000;

const STRICT_LIMIT = 5;
const STRICT_WINDOW = 60 * 60 * 1000;

const MAX_CLIENTS = 10000;

function checkLimit(store, key, limit, windowMs) {
  const now = Date.now();
  let entry = store.get(key);

  if (!entry || entry.reset <= now) {
    if (!entry && store.size >= MAX_CLIENTS) {
      return {
        allowed: false,
        remaining: 0,
        retryAfter: 60,
      };
    }

    entry = {
      count: 0,
      reset: now + windowMs,
    };

    store.set(key, entry);
  }

  const allowed = entry.count < limit;

  if (allowed) {
    entry.count++;
  }

  return {
    allowed,
    remaining: Math.max(0, limit - entry.count),
    retryAfter: Math.max(
      1,
      Math.ceil((entry.reset - now) / 1000)
    ),
  };
}

function applyLimit(res, store, key, limit, windowMs) {
  const result = checkLimit(
    store,
    key,
    limit,
    windowMs
  );

  res.setHeader("RateLimit-Limit", limit);
  res.setHeader("RateLimit-Remaining", result.remaining);
  res.setHeader("RateLimit-Reset", result.retryAfter);

  if (!result.allowed) {
    res.statusCode = 429;

    res.setHeader("Retry-After", result.retryAfter);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");

    res.end(JSON.stringify({
      error: "Too many requests. Please try again later.",
    }));

    return false;
  }

  return true;
}

setInterval(() => {
  const now = Date.now();

  for (const store of [
    publicRequests,
    sensitiveRequests,
    webhookRequests,
  ]) {
    for (const [key, entry] of store) {
      if (entry.reset <= now) {
        store.delete(key);
      }
    }
  }
}, 60000).unref();

await app.prepare();

createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(
      new URL(
        req.url ?? "/",
        "http://localhost"
      ).pathname
    ).replace(/\/+/g, "/").replace(/\/$/, "");

    const ip = req.socket.remoteAddress ?? "unknown";

    if (
      pathname.startsWith("/api/") &&
      pathname !== "/api/health"
    ) {
      const store =
        pathname === "/api/twilio/voice"
          ? webhookRequests
          : publicRequests;

      if (!applyLimit(
        res,
        store,
        ip,
        PUBLIC_LIMIT,
        PUBLIC_WINDOW
      )) {
        return;
      }

      const sensitive =
        req.method === "POST" &&
        (
          pathname === "/api/inquiries" ||
          pathname === "/api/listings"
        );

      if (sensitive && !applyLimit(
        res,
        sensitiveRequests,
        ip,
        STRICT_LIMIT,
        STRICT_WINDOW
      )) {
        return;
      }
    }

    await handle(req, res);
  } catch {
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end("Internal server error");
    } else {
      res.destroy();
    }
  }
}).listen(port, hostname, () => {
  console.log("Hardened production server running on port 3000");
});
