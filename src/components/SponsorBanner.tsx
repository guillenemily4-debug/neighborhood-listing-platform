"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Sponsor = {
  id: string;
  name: string;
  description: string | null;
  website_url: string;
};

export function SponsorBanner() {
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadSponsor() {
      try {
        const response = await fetch(
          "/api/marketing/sponsors",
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
  }, []);

  const isDemo = sponsor &&
    new URL(sponsor.website_url).hostname === "example.com";

  return (
    <aside
      aria-label="Neighborhood Sponsors"
      className="my-6 rounded-xl border border-gray-300 bg-gray-50 p-5 text-gray-900"
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide">
        Neighborhood Sponsors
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
        <div className="mt-4">
          <p className="text-sm text-gray-600">
            {isDemo
              ? "Demonstration advertisement"
              : "Sponsored advertisement"}
          </p>

          {isDemo && (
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
            rel="noopener noreferrer"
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
