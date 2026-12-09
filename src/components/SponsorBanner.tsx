
import Image from "next/image";

export default function SponsorBanner() {
  return (
    <aside
      aria-labelledby="sponsor-heading"
      className="rounded-lg bg-white p-6 shadow"
    >
      <Image
        src="/images/sponsor-banner.png"
        alt="Neighborhood Coffee Co. advertisement for coffee, pastries, and sandwiches"
        width={1728}
        height={864}
        sizes="(max-width: 767px) calc(100vw - 96px), (max-width: 1071px) calc(33.33vw - 80px), 277px"
        className="mb-4 h-auto w-full rounded-lg object-contain"
      />

      <h2
        id="sponsor-heading"
        className="text-2xl font-semibold"
      >
        Neighborhood Sponsors
      </h2>

      <p className="mt-2">
        Discover local businesses and organizations
        that support the community.
      </p>
    </aside>
  );
}
