import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import AgentProfile from "@/components/AgentProfile";
import MortgageCalculator from "@/components/MortgageCalculator";
import SponsorBanner from "@/components/SponsorBanner";
import AgentInquiryForm from "@/components/AgentInquiryForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Property Details | Neighborhood Listing Platform",
  description: "View details about an available neighborhood property.",
};

export default async function PropertyDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createServerSupabaseClient();
  const { data: property, error } = await supabase
    .from("properties")
    .select("id, title, description, city, state, price, bedrooms, bathrooms")
    .eq("id", id)
    .eq("is_approved", true)
    .maybeSingle();
  if (error) throw new Error("Unable to load property details.");
  if (!property) notFound();

  const { data: agent, error: agentError } = await supabase
    .from("property_agent_profiles")
    .select("display_name, brokerage, bio, is_demo")
    .eq("property_id", property.id)
    .eq("is_published", true)
    .maybeSingle();

  if (agentError) {
    console.error("Agent profile unavailable:", agentError.code);
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="font-medium text-blue-800 underline">Back to listings</Link>
        <article className="mt-6 rounded-lg bg-white p-6 shadow">
          <h1 className="text-3xl font-bold">{property.title}</h1>
          <p className="mt-3 text-gray-600">{property.city}, {property.state}</p>
          <p className="mt-4 text-2xl font-bold">${Number(property.price).toLocaleString("en-US")}</p>
          <p className="mt-4">{property.bedrooms ?? "N/A"} bedrooms, {property.bathrooms ?? "N/A"} bathrooms</p>
          <h2 className="mt-6 text-xl font-semibold">Property Description</h2>
          <p className="mt-2">{property.description || "No description available."}</p>
        </article>

        <MortgageCalculator price={Number(property.price)} />

        <SponsorBanner
          key={property.id}
          propertyId={property.id}
        />

        {!agentError && agent && (
          <>
            <AgentProfile agent={agent} />
            {agent.is_demo && (
              <AgentInquiryForm propertyId={property.id} />
            )}
          </>
        )}
      </div>
    </main>
  );
}
