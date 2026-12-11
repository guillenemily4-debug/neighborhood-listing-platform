import { Queue, Worker, QueueEvents } from "bullmq";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import IORedis from "ioredis";

const connection = new IORedis({
  host: "127.0.0.1",
  port: 6380,
  maxRetriesPerRequest: null,
});

const queueName = `mls-resilience-demo-${randomUUID()}`;
const attemptTimes = [];

async function getListings() {
  const response = await fetch(
    "http://localhost:3000/api/listings",
    { signal: AbortSignal.timeout(10000) }
  );

  assert.equal(response.status, 200);

  const data = await response.json();

  assert.ok(data.listings.length > 0);

  return JSON.stringify(data.listings);
}

const before = await getListings();

console.log("Baseline property listings verified.");

const mockAPI = createServer((_req, res) => {
  res.writeHead(500, {
    "Content-Type": "application/json",
  });

  res.end(JSON.stringify({
    error: "Simulated upstream MLS failure",
  }));
});

await new Promise((resolve, reject) => {
  mockAPI.once("error", reject);
  mockAPI.listen(0, "127.0.0.1", resolve);
});

const upstreamURL =
  `http://127.0.0.1:${mockAPI.address().port}`;

const queue = new Queue(queueName, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: 50,
    removeOnFail: false,
  },
});

const events = new QueueEvents(queueName, {
  connection,
});

const worker = new Worker(
  queueName,
  async () => {
    const now = Date.now();

    if (attemptTimes.length > 0) {
      const delay =
        now - attemptTimes.at(-1);

      console.log(
        `Retry delay: ${delay} ms`
      );
    }

    attemptTimes.push(now);

    console.log(
      `Attempt ${attemptTimes.length} of 3`
    );

    const response = await fetch(upstreamURL, {
      signal: AbortSignal.timeout(5000),
    });

    console.log(
      `Upstream response: HTTP ${response.status}`
    );

    if (!response.ok) {
      throw new Error(
        `Upstream HTTP ${response.status}`
      );
    }
  },
  { connection }
);

worker.on("error", (error) => {
  console.error("Worker error:", error.message);
});

try {
  await events.waitUntilReady();

  const job = await queue.add("simulated-mls-sync", {});

  try {
    await job.waitUntilFinished(events, 30000);
  } catch (error) {
    console.log("Final result:", error.message);
  }

  const savedJob = await queue.getJob(job.id);

  assert.ok(savedJob);
  assert.equal(await savedJob.getState(), "failed");
  assert.equal(savedJob.attemptsMade, 3);

  assert.equal(attemptTimes.length, 3);
  assert.ok(attemptTimes[1] - attemptTimes[0] >= 1900);
  assert.ok(attemptTimes[2] - attemptTimes[1] >= 3900);

  console.log("PASS: Three total attempts.");
  console.log("PASS: Exponential backoff verified.");
  console.log("PASS: Failed job retained in Redis.");

  const after = await getListings();

  assert.equal(after, before);

  console.log("PASS: Existing public listings unchanged.");
  console.log("PASS: Application remains available.");
  console.log("UPSTREAM RESILIENCE DRILL PASSED.");

} finally {
  await worker.close();
  await events.close();
  await connection.quit();

  await new Promise((resolve) => {
    mockAPI.close(resolve);
  });
}
