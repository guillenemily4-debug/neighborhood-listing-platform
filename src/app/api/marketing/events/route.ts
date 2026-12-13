import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { readLimitedJson } from "@/lib/request-security";
import { isAllowedOrigin } from "@/lib/allowed-origins";

export const runtime = "nodejs";

const eventSchema = z.object({
  event_id: z.string().uuid(),
  sponsor_id: z.string().uuid(),
  event_type: z.enum(["impression", "click"]),
  placement: z.enum(["homepage", "property_detail"]),
}).strict();

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");

   if (!isAllowedOrigin(origin)) {
      return NextResponse.json(
        { error: "Invalid request origin" },
        { status: 403 }
      );
    }

    const payload = await readLimitedJson(
  request,
  "Invalid sponsor event"
);

if (!payload.ok) {
  return payload.response;
}

const body = payload.data;
    const parsed = eventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid sponsor event" },
        { status: 400 }
      );
    }

    const url = process.env.SUPABASE_URL;
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SECRET_KEY;

    if (!url || !key) {
      return NextResponse.json(
        { error: "Tracking configuration unavailable" },
        { status: 503 }
      );
    }

    const supabase = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const event = parsed.data;

    const { data: sponsor, error: sponsorError } =
      await supabase
        .from("sponsors")
        .select("id")
        .eq("id", event.sponsor_id)
        .eq("is_active", true)
        .maybeSingle();

    if (sponsorError) {
      return NextResponse.json(
        { error: "Sponsor lookup failed" },
        { status: 503 }
      );
    }

    if (!sponsor) {
      return NextResponse.json(
        { error: "Active sponsor not found" },
        { status: 404 }
      );
    }

    const { error } = await supabase
      .from("sponsor_events")
      .insert({
        id: event.event_id,
        sponsor_id: event.sponsor_id,
        event_type: event.event_type,
        placement: event.placement,
      });

    if (error?.code === "23505") {
      return NextResponse.json({
        success: true,
        recorded: false,
      });
    }

    if (error) {
      return NextResponse.json(
        { error: "Unable to record event" },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { success: true, recorded: true },
      { status: 201 }
    );

  } catch {
    return NextResponse.json(
      { error: "Tracking service unavailable" },
      { status: 503 }
    );
  }
}
