"use client";

import { useState, type FormEvent } from "react";

export default function AgentInquiryForm({
  propertyId,
}: {
  propertyId: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy) return;

    const form = event.currentTarget;
    const fields = new FormData(form);

    setBusy(true);
    setFailed(false);
    setMessage("");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          property_id: propertyId,
          sender_name: fields.get("sender_name"),
          sender_email: fields.get("sender_email"),
          message: fields.get("message"),
          inquiry_type: fields.get("inquiry_type"),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to submit request."
        );
      }

      setMessage(
        "Your demonstration request has been saved. No email or tour confirmation has been sent."
      );

      form.reset();

    } catch (error) {
      setFailed(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit request."
      );
    } finally {
      setBusy(false);
    }
  }

  const inputStyle =
    "mt-1 w-full rounded-lg border border-gray-500 bg-white p-3 text-gray-900";

  return (
    <section
      aria-labelledby="inquiry-heading"
      className="mt-6 rounded-lg bg-white p-6 shadow"
    >
      <h2 id="inquiry-heading" className="text-xl font-semibold">
        Contact Agent
      </h2>

      <p className="mt-2 text-sm text-gray-700">
        Demonstration form. Please use fictional contact information.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-5 space-y-4"
        aria-busy={busy}
      >
        <div>
          <label htmlFor="inquiry-type" className="font-medium">
            Request type
          </label>

          <select
            id="inquiry-type"
            name="inquiry_type"
            className={inputStyle}
          >
            <option value="contact">Contact Agent</option>
            <option value="tour">Schedule a Tour Request</option>
          </select>
        </div>

        <div>
          <label htmlFor="sender-name" className="font-medium">
            Full name (required)
          </label>

          <input
            id="sender-name"
            name="sender_name"
            required
            minLength={2}
            maxLength={100}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="sender-email" className="font-medium">
            Email address (required)
          </label>

          <input
            id="sender-email"
            name="sender_email"
            type="email"
            required
            maxLength={254}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="inquiry-message" className="font-medium">
            Message (required)
          </label>

          <textarea
            id="inquiry-message"
            name="message"
            rows={5}
            required
            minLength={5}
            maxLength={2000}
            className={inputStyle}
            placeholder="Ask a question or suggest a date and time for your tour."
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="min-h-11 rounded-lg bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-70"
        >
          {busy ? "Submitting..." : "Submit Request"}
        </button>
      </form>

      <p
        role="status"
        aria-live="polite"
        className={
          failed
            ? "mt-4 text-red-800"
            : "mt-4 text-green-800"
        }
      >
        {message}
      </p>
    </section>
  );
}
