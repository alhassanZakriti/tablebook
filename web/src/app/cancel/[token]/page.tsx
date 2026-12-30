import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cancelTable } from "@/app/actions";
import { BookingSummary } from "@/components/booking-summary";
import { CancelForm } from "@/components/cancel-form";
import { Loading } from "@/components/loading";
import { getBooking } from "@/lib/api";

export const metadata: Metadata = {
  title: "Cancel your booking",
  // As on the confirmation page: the address contains the booking's secret token.
  robots: { index: false },
  referrer: "same-origin",
};

type Props = { params: Promise<{ token: string }> };

export default function CancelPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading>Loading your booking…</Loading>}>
      <Cancellation params={params} />
    </Suspense>
  );
}

async function Cancellation({ params }: Props) {
  const { token } = await params;
  const booking = await getBooking(token);
  if (!booking) notFound();

  const cancelled = booking.status === "cancelled";

  return (
    <>
      <h1 className="mb-6 text-4xl font-bold">
        {cancelled ? "Your booking is cancelled" : "Cancel your booking?"}
      </h1>
      <BookingSummary startsAt={booking.starts_at} party={booking.party_size} name={booking.name} />
      <div className="mt-8">
        {cancelled ? (
          <Link href="/" className="link">
            Book another table
          </Link>
        ) : (
          <CancelForm token={token} action={cancelTable} />
        )}
      </div>
    </>
  );
}
