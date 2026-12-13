
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createServerSupabaseClient();

    const { error } = await supabase
      .from("properties")
      .select("id")
      .limit(1);

    if (error) {
      return NextResponse.json(
        {
          status: "unhealthy",
          database: "unavailable",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        status: "healthy",
        database: "connected",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "unavailable",
      },
      { status: 503 }
    );
  }
}
