
import { createAuthenticatedClient } from "@/lib/supabase-auth";
import { listingSchema } from "@/lib/listing-schema";
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function GET(request: Request) {
  try {
    const supabase = createServerSupabaseClient();
    const { searchParams } = new URL(request.url);

    const search = (searchParams.get("search") ?? "").trim();
    const bedrooms = searchParams.get("bedrooms") ?? "";

    const minPrice = searchParams.get("minPrice") ?? "";

if (
  minPrice !== "" &&
  (
    !/^\d+$/.test(minPrice) ||
    !Number.isSafeInteger(Number(minPrice)) ||
    Number(minPrice) > 100000000
  )
) {
  return NextResponse.json(
    { error: "Invalid minPrice parameter." },
    { status: 400 }
  );
}

    if (
      search.length > 100 ||
      !/^[\p{L}\p{N} .'-]*$/u.test(search)
    ) {
      return NextResponse.json(
        { error: "Invalid search value" },
        { status: 400 }
      );
    }

    if (
      bedrooms !== "" &&
      !["1", "2", "3", "4"].includes(bedrooms)
    ) {
      return NextResponse.json(
        { error: "Invalid bedroom filter" },
        { status: 400 }
      );
    }

    function matchingListings() {
      let query = supabase
        .from("properties")
        .select(
          "id, title, description, address, city, state, zip_code, price, bedrooms, bathrooms, created_at"
        )
        .eq("is_approved", true);

      if (search) {
        query = query.or(
          `title.ilike.%${search}%,city.ilike.%${search}%,state.ilike.%${search}%`
        );
      }

      if (bedrooms !== "") {
        query = query.gte("bedrooms", Number(bedrooms));
      }

      if (minPrice !== "") {
  query = query.gte("price", Number(minPrice));
}

      return query;
    }

    const now = new Date().toISOString();

    const { data: featured, error: featuredError } =
      await matchingListings()
        .eq("is_featured", true)
        .gt("featured_until", now)
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .limit(3);

    if (featuredError) {
      console.error("Featured query error:", {
        code: featuredError.code,
        message: featuredError.message,
        details: featuredError.details,
        hint: featuredError.hint,
      });

      console.error(
        "Database host:",
        new URL(process.env.SUPABASE_URL ?? "http://unknown").host
      );

      throw new Error("Unable to load featured properties");
    }

    const featuredIds = (featured ?? []).map(
      property => property.id
    );

    let standardQuery = matchingListings();

    if (featuredIds.length > 0) {
      standardQuery = standardQuery.not(
        "id",
        "in",
        `(${featuredIds.join(",")})`
      );
    }

    const { data, error } = await standardQuery
  .order("created_at", { ascending: false })
  .order("id", { ascending: true })
  .limit(50 - featuredIds.length);

    if (error) {
      console.error("Error fetching listings:", error.message);

      return NextResponse.json(
        { error: "Unable to load listings" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        listings: [
          ...(featured ?? []).map(property => ({
            ...property,
            is_featured: true,
          })),
          ...(data ?? []).map(property => ({
            ...property,
            is_featured: false,
          })),
        ],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Listings server error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createAuthenticatedClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON" },
        { status: 400 }
      );
    }

    const validation = listingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid listing information" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("properties")
      .insert({
        ...validation.data,
        owner_id: user.id,
      });

    if (error) {
      console.error("Listing creation failed:", error.code);

      return NextResponse.json(
        { error: "Unable to create listing" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Listing created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Listing route error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
