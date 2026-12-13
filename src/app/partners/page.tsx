import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partner With Us | Neighborhood Listing Platform",
  description: "Explore sponsorship and realtor partnership packages.",
};

function testPaymentLink(value: string | undefined) {
  if (!value) return null;

  return /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/.test(value)
    ? value
    : null;
}

export default function PartnersPage() {
  const packages = [
    {
      name: "Header Showcase Sponsorship",
      price: 500,
      description: "Promote your business on our homepage.",
      features: [
        "Homepage sponsor advertisement",
        "External business website link",
        "Impression and click tracking",
        "Planned monthly performance reporting",
      ],
      link: testPaymentLink(process.env.STRIPE_HEADER_LINK),
    },
    {
      name: "Property Detail Exclusive",
      price: 300,
      description: "Advertise on individual property pages.",
      features: [
        "Property-specific advertisement",
        "Sponsor website link",
        "Impression tracking",
        "Outbound click tracking",
      ],
      link: testPaymentLink(process.env.STRIPE_PROPERTY_LINK),
    },
    {
      name: "Featured Property Listing",
      price: 99,
      description: "Increase visibility for your property.",
      features: [
        "Featured property badge",
        "Priority search placement",
        "One eligible property listing",
        "Monthly promotion period",
      ],
      link: testPaymentLink(process.env.STRIPE_FEATURED_LINK),
    },
    {
      name: "Premium Agent Profile",
      price: 150,
      description: "Connect with prospective homebuyers.",
      features: [
        "Public agent profile",
        "Brokerage and biography",
        "Contact request form",
        "Property tour request form",
      ],
      link: testPaymentLink(process.env.STRIPE_AGENT_LINK),
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="font-medium text-blue-800 underline">
          Back to listings
        </Link>

        <header className="mt-8 text-center">
          <p className="font-semibold text-blue-800">
            Neighborhood Listing Platform
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Partner With Us
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-700">
            Explore sponsorship and realtor partnership
            packages designed to increase local visibility.
          </p>
        </header>

        <div className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <p className="font-semibold">
            University Project - Demonstration Only
          </p>

          <p className="mt-2">
            All subscriptions use Stripe test mode.
            No real money is collected, and test payments
            do not activate advertising services.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {packages.map(plan => (
            <article
              key={plan.name}
              className="flex flex-col rounded-xl border border-gray-300 bg-white p-6 shadow-sm"
            >
              <h2 className="text-2xl font-bold">
                {plan.name}
              </h2>

              <p className="mt-3 text-gray-700">
                {plan.description}
              </p>

              <p className="mt-5">
                <span className="text-4xl font-bold">
                  ${plan.price}
                </span>

                <span className="text-gray-600">
                  {" / month"}
                </span>
              </p>

              <ul className="my-6 list-disc space-y-3 pl-5 text-gray-800">
                {plan.features.map(feature => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <div className="mt-auto">
                {plan.link ? (
                  <a
                    href={plan.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-lg bg-blue-800 px-5 py-3 text-center font-semibold text-white hover:bg-blue-900"
                  >
                    Test Subscribe
                    <span className="sr-only">
                      {" to " + plan.name + " (opens in a new tab)"}
                    </span>
                  </a>
                ) : (
                  <p className="rounded-lg bg-gray-100 p-3 text-center text-gray-700">
                    Test checkout unavailable
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>

        <footer className="mt-10 text-center text-sm text-gray-600">
          <p>
            Proposed partnership packages for educational
            demonstration purposes.
          </p>

          <p className="mt-2">
            Commercial availability, exclusivity, and
            subscription activation are subject to future review.
          </p>
        </footer>
      </div>
    </main>
  );
}
