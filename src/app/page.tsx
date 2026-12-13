"use client";

import PartnerLink from "next/link";
import PropertySponsor from "@/components/PropertySponsor";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Image from "next/image";
import SponsorBanner from "@/components/SponsorBanner";
import PropertyCard, { type Property } from "@/components/PropertyCard";
import SearchFilters from "@/components/SearchFilters";

type SearchResult = {
  key: string;
  listings: Property[];
  error: string;
};

function PropertySearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [bedrooms, setBedrooms] = useState(searchParams.get("bedrooms") ?? "");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [retry, setRetry] = useState(0);
  const statusRef = useRef<HTMLParagraphElement>(null);

  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (bedrooms) params.set("bedrooms", bedrooms);
  const query = params.toString();
  const requestKey = `${query}:${retry}`;
  const loading = result?.key !== requestKey;
  const listings = loading ? [] : result?.listings ?? [];
  const error = loading ? "" : result?.error ?? "";

  function updateFilters(nextSearch: string, nextBedrooms: string) {
    setSearch(nextSearch);
    setBedrooms(nextBedrooms);
    const nextParams = new URLSearchParams(window.location.search);
    if (nextSearch.trim()) {
      nextParams.set("search", nextSearch.trim());
    } else {
      nextParams.delete("search");
    }
    if (nextBedrooms) {
      nextParams.set("bedrooms", nextBedrooms);
    } else {
      nextParams.delete("bedrooms");
    }
    const nextQuery = nextParams.toString();
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
      scroll: false,
    });
  }

  useEffect(() => {
    function restoreFilters() {
      const currentParams = new URLSearchParams(window.location.search);
      setSearch(currentParams.get("search") ?? "");
      setBedrooms(currentParams.get("bedrooms") ?? "");
    }
    window.addEventListener("popstate", restoreFilters);
    return () => window.removeEventListener("popstate", restoreFilters);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/listings${query ? `?${query}` : ""}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Unable to load properties");
        const data = await response.json();
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, listings: data.listings ?? [], error: "" });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            listings: [],
            error: "Unable to load properties. Please try again.",
          });
        }
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, requestKey]);

  function retrySearch() {
    // Move focus before the retry button is removed from the DOM.
    statusRef.current?.focus();
    setRetry((previous) => previous + 1);
  }

  const statusMessage = loading
    ? "Loading properties..."
    : error
      ? "Property search unavailable."
      : listings.length === 0
        ? "No properties match your search."
        : `Showing ${listings.length} ${listings.length === 1 ? "property" : "properties"}`;

  return (
    <section className="mt-12" aria-labelledby="property-heading">
      <h2 id="property-heading" className="text-3xl font-bold">
        Available Properties
      </h2>
      <SearchFilters
        search={search}
        bedrooms={bedrooms}
        onSearchChange={(value) => updateFilters(value, bedrooms)}
        onBedroomsChange={(value) => updateFilters(search, value)}
        onReset={() => updateFilters("", "")}
      />
      <p
        id="property-status"
        ref={statusRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        tabIndex={-1}
        className="mt-6 font-medium"
      >
        {statusMessage}
      </p>
      <div aria-busy={loading}>
        {!loading && error && (
          <div className="mt-4">
            <p role="alert" className="text-red-700">{error}</p>
            <button
              type="button"
              onClick={retrySearch}
              className="mt-3 min-h-11 rounded-lg bg-gray-800 px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        )}
        {!loading && !error && listings.length > 0 && (
          <ul
            role="list"
            aria-label="Matching properties"
            className="mt-6 grid grid-cols-1 list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3"
          >
            {listings.map((property) => (
  <li key={property.id} className="min-w-0">
    <PropertyCard property={property} />
    <PropertySponsor propertyId={property.id} />
  </li>
))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-bold">Neighborhood Listing Platform</h1>
        <p className="mt-4 text-lg">
          A community platform that helps neighbors discover local listings,
          neighborhood sponsors, and accessible voice assistance.
        </p>
        <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-label="Platform features">
          <article className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-2xl font-semibold">Listings</h2>
            <p className="mt-2">
              Browse useful property and neighborhood listings in one place.
            </p>
          </article>
          <div className="my-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-300 bg-white p-4 text-gray-900">
          <div>
            <h2 className="font-semibold">
              Grow Your Business With Us
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Explore sponsorship and realtor partnership packages.
            </p>
          </div>

          <PartnerLink
            href="/partners"
            className="inline-block rounded-lg bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900"
          >
            Partner With Us
          </PartnerLink>
        </div>

        <SponsorBanner />
          <article className="rounded-lg bg-white p-6 shadow">
            <Image
              src="/icons/voice-help.svg"
              alt=""
              width={64}
              height={64}
              className="mb-4 h-16 w-16"
              unoptimized
            />
            <h2 className="text-2xl font-semibold">Voice Help</h2>
            <p className="mt-2">
              Access voice-based assistance to help navigate the platform.
            </p>
          </article>
        </section>
        <Suspense fallback={<p role="status">Loading properties...</p>}>
          <PropertySearch />
        </Suspense>
      </div>
    </main>
  );
}
