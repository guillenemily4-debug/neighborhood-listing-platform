import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 2500);

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const url = new URL(request.url);

    // Simulate a timeout in development only.
    if (
      process.env.NODE_ENV === "development" &&
      url.searchParams.get("simulateTimeout") === "true"
    ) {
      await new Promise<void>((resolve, reject) => {
        controller.signal.addEventListener(
          "abort",
          () => reject(new Error("Simulated timeout")),
          { once: true }
        );
      });
    }

    const { data, error } = await supabase
      .from("sponsors")
      .select("id, name, description, website_url")
      .eq("is_active", true)
      .abortSignal(controller.signal);

    if (error) {
      throw new Error("Sponsor query failed");
    }

    return Response.json({
      results: data,
    });

  } catch {
    if (controller.signal.aborted) {
      console.warn("Sponsor query exceeded 2500ms timeout");

      return Response.json(
        {
          error: "Sponsor query timed out",
          results: [],
          fallback: "Continue with standard listing information",
        },
        { status: 504 }
      );
    }

    console.error("Sponsor query failed");

    return Response.json(
      {
        error: "Sponsor service unavailable",
        results: [],
      },
      { status: 503 }
    );

  } finally {
    clearTimeout(timeout);
  }
}