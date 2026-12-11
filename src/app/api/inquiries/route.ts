import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { z } from "zod";
import { readLimitedJson } from "@/lib/request-security";

export const runtime = "nodejs";

const inquirySchema = z.object({
  property_id: z.string().uuid(),
  sender_name: z.string().trim().min(2).max(100),
  sender_email: z.string().trim().email().max(254),
  message: z.string().trim().min(5).max(2000),
  inquiry_type: z.enum(["contact", "tour"]),
}).strict();

export async function POST(request: Request) {
  try {
    const url = process.env.SUPABASE_URL;
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SECRET_KEY;

    if (!url || !key) {
      return NextResponse.json(
        { error: "Inquiry service unavailable" },
        { status: 503 }
      );
    }

    // Restrict this demonstration to local Supabase.
    if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) {
      return NextResponse.json(
        { error: "Demo inquiries are available locally only" },
        { status: 403 }
      );
    }

    if (
      request.headers.get("origin") !==
      new URL(request.url).origin
    ) {
      return NextResponse.json(
        { error: "Invalid request origin" },
        { status: 403 }
      );
    }

    const payload = await readLimitedJson(
  request,
  "Please provide valid inquiry information"
);

if (!payload.ok) {
  return payload.response;
}

const body = payload.data;
    const result = inquirySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Please provide valid inquiry information" },
        { status: 400 }
      );
    }

    const inquiry = result.data;
    const publicClient = createServerSupabaseClient();

    const { data: agent, error: lookupError } =
      await publicClient
        .from("property_agent_profiles")
        .select("property_id")
        .eq("property_id", inquiry.property_id)
        .eq("is_published", true)
        .eq("is_demo", true)
        .maybeSingle();

    if (lookupError) {
      return NextResponse.json(
        { error: "Unable to verify property" },
        { status: 503 }
      );
    }

    if (!agent) {
      return NextResponse.json(
        { error: "Demo agent unavailable" },
        { status: 404 }
      );
    }

    const admin = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { error } = await admin
      .from("inquiries")
      .insert(inquiry);

    if (error) {
      console.error("Inquiry creation failed:", error.code);

      return NextResponse.json(
        { error: "Unable to save inquiry" },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Demonstration inquiry saved successfully.",
      },
      { status: 201 }
    );

  } catch {
    return NextResponse.json(
      { error: "Inquiry service unavailable" },
      { status: 500 }
    );
  }
}
