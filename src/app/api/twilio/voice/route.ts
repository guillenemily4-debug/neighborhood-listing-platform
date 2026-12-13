import twilio from "twilio";
import { createClient } from "@supabase/supabase-js";
import { readLimitedText } from "@/lib/form-request-security";

export const runtime = "nodejs";

const fallbackTwiML = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>
    We are sorry. Our voice assistance service is
    temporarily unavailable. Please try again later.
  </Say>
  <Hangup/>
</Response>`;

export async function POST(request: Request) {
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const webhookURL = process.env.TWILIO_WEBHOOK_URL;

  if (!authToken || !webhookURL) {
    console.error("Voice webhook configuration missing");

    return new Response("Service unavailable", {
      status: 503,
    });
  }

  const signature =
    request.headers.get("X-Twilio-Signature") || "";

  if (!signature) {
    return new Response("Invalid Twilio signature", {
      status: 403,
    });
  }

  if (
    !request.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  ) {
    return new Response("Unsupported content type", {
      status: 415,
    });
  }

  const payload = await readLimitedText(request);

if (!payload.ok) {
  return payload.response;
}

const form = new URLSearchParams(payload.data);
  const params: Record<string, string | string[]> =
    Object.create(null);

  for (const key of new Set(form.keys())) {
    const values = form.getAll(key);
    params[key] = values.length === 1 ? values[0] : values;
  }

  const isValid = twilio.validateRequest(
    authToken,
    signature,
    webhookURL,
    params
  );

  if (!isValid) {
    console.warn("Rejected invalid Twilio signature");

    return new Response("Invalid Twilio signature", {
      status: 403,
    });
  }

  try {
    const callSid = form.get("CallSid");

    if (!callSid || !/^CA[a-fA-F0-9]{32}$/.test(callSid)) {
      return new Response("Invalid CallSid", {
        status: 400,
      });
    }

    console.log("Incoming voice webhook", {
      event: "incoming_call",
      caller: "[REDACTED]",
      transcript: "[REDACTED]",
    });

    const supabaseURL = process.env.SUPABASE_URL;

const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY;

if (!supabaseURL || !serviceKey) {
  throw new Error("Database configuration missing");
}

const supabase = createClient(supabaseURL, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
const dialedNumber = form.get("To");

const { data: routing, error: routingError } = await supabase
  .from("voice_routing")
  .select("property_id, properties!inner(title, is_approved)")
  .eq("phone_number", dialedNumber ?? "")
  .eq("is_active", true)
  .eq("properties.is_approved", true)
  .maybeSingle();

if (routingError) {
  throw new Error("Voice routing lookup failed");
}

const response = new twilio.twiml.VoiceResponse();

if (!routing) {
  console.warn("Routing failure: No active listing mapping");

  response.say(
    "Thank you for calling Neighborhood Listing Platform. " +
    "This number is not currently associated with an available listing. " +
    "Please visit our website to browse available properties."
  );
} else {
  response.say(
    "Welcome to Neighborhood Listing Platform. " +
    "You have reached our property information service."
  );
}

response.hangup();

const { error } = await supabase
  .from("voice_webhook_events")
  .insert({
    call_sid: callSid,
    response_twiml: response.toString(),
  });

if (error) {
  if (error.code === "23505") {
    const { data, error: lookupError } = await supabase
      .from("voice_webhook_events")
      .select("response_twiml")
      .eq("call_sid", callSid)
      .single();

    if (lookupError || !data) {
      throw new Error("Unable to retrieve stored response");
    }

    console.log("Duplicate voice webhook detected");

    return new Response(data.response_twiml, {
      status: 200,
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
      },
    });
  }

  throw new Error("Webhook database operation failed");
}

console.log("Voice webhook event stored");

    return new Response(response.toString(), {
      status: 200,
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
      },
    });
  } catch {
    console.error("Voice webhook processing failed");

    return new Response(fallbackTwiML, {
      status: 200,
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
      },
    });
  }
}
