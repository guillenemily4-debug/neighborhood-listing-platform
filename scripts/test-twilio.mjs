import twilio from "twilio";
import { randomBytes } from "node:crypto";

const url = "http://localhost:3000/api/twilio/voice";
const authToken = "local_test_token_only";

const params = {
  CallSid: "CA" + randomBytes(16).toString("hex"),
  From: "+12025550123",
  To: "+12025550124",
};

const signature = twilio.getExpectedTwilioSignature(
  authToken,
  url,
  params
);

let firstBody = "";

for (let attempt = 1; attempt <= 2; attempt++) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Twilio-Signature": signature,
    },
    body: new URLSearchParams(params),
  });

  const body = await response.text();

  console.log(`Request ${attempt}: HTTP ${response.status}`);
  console.log(body);

  if (
    response.status !== 200 ||
    !body.includes("This number is not currently associated with an available listing")
  ) {
    console.error("FAIL: Expected successful greeting");
    process.exit(1);
  }

  if (attempt === 1) {
    firstBody = body;
  } else if (body !== firstBody) {
    console.error("FAIL: Duplicate response differs");
    process.exit(1);
  }
}

console.log("PASS: Both requests returned identical greeting TwiML");
console.log("Test CallSid:", params.CallSid);
