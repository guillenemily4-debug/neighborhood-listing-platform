import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const validation = z.string().uuid().safeParse(
      searchParams.get("property_id")
    );

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid property ID" },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    const { data: assignments, error: assignmentError } =
      await supabase
        .from("property_sponsors")
        .select("sponsor_id")
        .eq("property_id", validation.data)
        .order("created_at", { ascending: true })
        .order("sponsor_id", { ascending: true })
        .limit(20);

    if (assignmentError) {
      console.error(
        "Property sponsor lookup failed:",
        assignmentError.code
      );

      return NextResponse.json(
        { error: "Unable to load property sponsors" },
        { status: 503 }
      );
    }

    const ids = (assignments ?? []).map(
      assignment => assignment.sponsor_id
    );

    if (ids.length === 0) {
      return NextResponse.json({ sponsors: [] });
    }

    const { data, error } = await supabase
      .from("sponsors")
      .select("id, name, description, website_url")
      .in("id", ids)
      .eq("is_active", true);

    if (error) {
      return NextResponse.json(
        { error: "Sponsor service unavailable" },
        { status: 503 }
      );
    }

    const validSponsors = (data ?? []).filter(sponsor => {
      try {
        const url = new URL(sponsor.website_url);

        return ["http:", "https:"].includes(url.protocol);
      } catch {
        return false;
      }
    });

    const selected = ids
      .map(id => validSponsors.find(sponsor => sponsor.id === id))
      .find(Boolean);

    return NextResponse.json({
      sponsors: selected ? [selected] : [],
    });

  } catch {
    return NextResponse.json(
      { error: "Property sponsor service unavailable" },
      { status: 503 }
    );
  }
}
