"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Sponsor = {
  id: string;
  name: string;
  description: string | null;
  website_url: string;
};

type EventType = "impression" | "click";
type Placement = "homepage" | "property_detail";

function trackEvent(
  sponsorId: string,
  eventType: EventType,
  placement: Placement
) {
  try {
    const event = {
      event_id: crypto.randomUUID(),
      sponsor_id: sponsorId,
      event_type: eventType,
      placement,
    };

    void fetch("/api/marketing/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Tracking failure must not interrupt browsing.
  }
}

export function SponsorBanner({
  propertyId,
}: {
  propertyId?: string;
}) {
  const placement: Placement = propertyId
    ? "property_detail"
    : "homepage";

  const heading = propertyId
    ? "Property Sponsor"
    : "Neighborhood Sponsors";
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);

  const [status, setStatus] = useState<
    "loading" | "ready" | "empty" | "error"
  >("loading");

  const adRef = useRef<HTMLDivElement>(null);
  const recordedImpressions = useRef(new Set<string>());

  useEffect(() => {
    const controller = new AbortController();

    async function loadSponsor() {
      try {
        const response = await fetch(
          propertyId
            ? `/api/marketing/property-sponsors?property_id=${encodeURIComponent(propertyId)}`
            : "/api/marketing/sponsors",
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Sponsor unavailable");
        }

        const data = await response.json();
        const activeSponsor = data.sponsors?.[0];

        if (controller.signal.aborted) return;

        if (!activeSponsor) {
          setStatus("empty");
          return;
        }

        const url = new URL(activeSponsor.website_url);

        if (!["https:", "http:"].includes(url.protocol)) {
          throw new Error("Invalid sponsor URL");
        }

        setSponsor(activeSponsor);
        setStatus("ready");

      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    loadSponsor();

    return () => controller.abort();
  }, [propertyId]);

  useEffect(() => {
    const element = adRef.current;

    if (!sponsor || status !== "ready" || !element) {
      return;
    }

    const sponsorId = sponsor.id;
    const recorded = recordedImpressions.current;

    if (recorded.has(sponsorId)) return;

    if (!("IntersectionObserver" in window)) return;

    let visible = false;

    function recordImpression() {
      if (
        visible &&
        document.visibilityState === "visible" &&
        !recorded.has(sponsorId)
      ) {
        recorded.add(sponsorId);
        trackEvent(sponsorId, "impression", placement);
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some(
          entry =>
            entry.isIntersecting &&
            entry.intersectionRatio >= 0.5
        );

        recordImpression();
      },
      { threshold: 0.5 }
    );

    observer.observe(element);

    document.addEventListener(
      "visibilitychange",
      recordImpression
    );

    return () => {
      observer.disconnect();

      document.removeEventListener(
        "visibilitychange",
        recordImpression
      );
    };
  }, [sponsor, status, placement]);

  const isDemo = sponsor &&
    new URL(sponsor.website_url).hostname === "example.com";

  if (propertyId && (!sponsor || status !== "ready")) {
    return null;
  }

  return (
    <aside
      aria-label={heading}
      className="my-6 rounded-xl border border-gray-300 bg-gray-50 p-5 text-gray-900"
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide">
        {heading}
      </h2>

      {status === "loading" && (
        <p role="status">Loading sponsor information...</p>
      )}

      {status === "empty" && (
        <p>No active sponsors at this time.</p>
      )}

      {status === "error" && (
        <p>Sponsor information is currently unavailable.</p>
      )}

      {sponsor && status === "ready" && (
        <div ref={adRef} className="mt-4">
          <p className="text-sm text-gray-600">
            {isDemo
              ? "Demonstration advertisement"
              : "Sponsored advertisement"}
          </p>

          {isDemo && !propertyId && (
            <figure className="my-4">
              <Image
                src="/images/sponsor-banner.png"
                alt=""
                width={640}
                height={320}
                className="h-auto w-full max-w-xl rounded-lg"
              />

              <figcaption className="text-xs text-gray-600">
                Illustrative sponsor artwork
              </figcaption>
            </figure>
          )}

          <h3 className="mt-2 text-xl font-bold">
            {sponsor.name}
          </h3>

          <p className="mt-2 text-gray-700">
            {sponsor.description}
          </p>

          <a
            href={sponsor.website_url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => trackEvent(sponsor.id, "click", placement)}
            className="mt-4 inline-block rounded-lg bg-gray-900 px-5 py-3 font-semibold text-white hover:bg-gray-700"
          >
            Visit Sponsor Website
            <span className="sr-only">
              {" (opens in a new tab)"}
            </span>
          </a>
        </div>
      )}
    </aside>
  );
}

export default SponsorBanner;
