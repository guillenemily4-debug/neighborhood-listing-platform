"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

export type Property = {
  id: string;
  title: string;
  description: string | null;
  city: string;
  state: string;
  price: number;
  bedrooms: number | null;
  bathrooms: number | null;
  is_featured?: boolean;
};

const FAVORITES_EVENT = "favorites-updated";
const temporaryFavorites = new Map<string, boolean>();

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(FAVORITES_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(FAVORITES_EVENT, callback);
  };
}

function getFavorite(key: string) {
  if (temporaryFavorites.has(key)) return temporaryFavorites.get(key) ?? false;
  try {
    return localStorage.getItem(key) === "true";
  } catch {
    return false;
  }
}

export default function PropertyCard({ property }: { property: Property }) {
  const [imageFailed, setImageFailed] = useState(false);
  const storageKey = `neighborhood-favorite-${property.id}`;
  const favorite = useSyncExternalStore(subscribe, () => getFavorite(storageKey), () => false);

  function toggleFavorite() {
    const nextFavorite = !getFavorite(storageKey);
    try {
      if (nextFavorite) localStorage.setItem(storageKey, "true");
      else localStorage.removeItem(storageKey);
      temporaryFavorites.delete(storageKey);
    } catch {
      temporaryFavorites.set(storageKey, nextFavorite);
    }
    window.dispatchEvent(new Event(FAVORITES_EVENT));
  }

  return (
    <article className="relative rounded-lg bg-white p-6 shadow focus-within:ring-2 focus-within:ring-blue-700">
      {property.title === "Sample Family Home" && (
        <figure className="mb-4">
  <Image
    src={
      imageFailed
        ? "/images/property-placeholder.svg"
        : "/images/property-01.jpg"
    }
    alt=""
    width={800}
    height={450}
    sizes="(max-width: 767px) 100vw, 452px"
    unoptimized={imageFailed}
    onError={() => setImageFailed(true)}
    className="aspect-video h-auto w-full rounded-lg object-cover"
  />
  <figcaption className="mt-1 text-sm text-gray-600">
    {imageFailed
      ? "Property Photo Unavailable"
      : "Illustrative image"}
  </figcaption>
</figure>
      )}
      {property.is_featured && (
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">
          <span aria-hidden="true">{"\u2605"}</span>
          Featured
        </p>
      )}

      <h3 className="text-xl font-semibold">
        <Link
          href={`/properties/${encodeURIComponent(property.id)}`}
          className="text-blue-800 hover:underline after:absolute after:inset-0"
        >
          {property.title}
        </Link>
      </h3>
      <p className="mt-2 text-gray-600">{property.city}, {property.state}</p>
      <p className="mt-3 text-lg font-bold">${Number(property.price).toLocaleString("en-US")}</p>
      <p className="mt-2">
        {property.bedrooms ?? "N/A"} bedrooms, {property.bathrooms ?? "N/A"} bathrooms
      </p>
      {property.description && <p className="mt-3 text-gray-600">{property.description}</p>}
      <button
        type="button"
        aria-pressed={favorite}
        onClick={toggleFavorite}
        className={`relative z-10 mt-4 min-h-11 rounded-lg border px-4 py-2 font-medium ${
          favorite ? "border-red-700 bg-red-700 text-white" : "border-gray-500 bg-white text-gray-900"
        }`}
      >
        <span aria-hidden="true">{favorite ? "\u2665" : "\u2661"}</span>{" "}
        Favorite<span className="sr-only"> {property.title}</span>
      </button>
    </article>
  );
}
