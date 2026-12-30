import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingSummary } from "@/components/booking-summary";
import { Loading } from "@/components/loading";
import { getBooking } from "@/lib/api";

export const metadata: Metadata = {
  title: "Your booking",
  // The address contains the booking's secret token: keep it out of search engines
  // and don't pass it on to other sites.
  robots: { index: false },
  referrer: "same-origin",
};

type Props = { params: Promise<{ token: string }> };

export default function ConfirmedPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading>Loading your booking…</Loading>}>
      <Confirmation params={params} />
    </Suspense>
  );
}

async function Confirmation({ params }: Props) {
  const { token } = await params;
  const booking = await getBooking(token);
  if (!booking) notFound();

  if (booking.status !== "confirmed") {
    return (
      <>
        <h1 className="mb-6 text-4xl font-bold">This booking is no longer active</h1>
        <Link href="/" className="link">
          Book a table
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="mb-6 text-4xl font-bold">Your table is booked</h1>
      <BookingSummary startsAt={booking.starts_at} party={booking.party_size} name={booking.name} />
      <p className="mt-6">
        We&apos;re emailing you these details with a link to cancel. If your plans change, you can
        also{" "}
        <Link href={`/cancel/${token}`} className="link">
          cancel here
        </Link>
        .
      </p>
    </>
  );
}
