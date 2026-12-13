import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createServerSupabaseClient();

    const { data, error } = await supabase
      .from("sponsors")
      .select("id, name, description, website_url")
      .eq("is_active", true)
      .order("name", { ascending: true })
      .limit(20);

    if (error) {
      return NextResponse.json(
        { error: "Unable to load sponsors" },
        { status: 503 }
      );
    }

    const sponsors = (data ?? []).filter((sponsor) => {
      try {
        const url = new URL(sponsor.website_url);
        return url.protocol === "https:" ||
               url.protocol === "http:";
      } catch {
        return false;
      }
    });

    return NextResponse.json({ sponsors });

  } catch {
    return NextResponse.json(
      { error: "Sponsor service unavailable" },
      { status: 503 }
    );
  }
}
