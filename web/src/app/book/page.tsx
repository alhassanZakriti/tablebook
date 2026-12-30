import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { bookTable } from "@/app/actions";
import { BookingForm } from "@/components/booking-form";
import { BookingSummary } from "@/components/booking-summary";
import { Loading } from "@/components/loading";
import { getSlots } from "@/lib/api";
import { readSearch, type SearchParams } from "@/lib/search";

export const metadata: Metadata = { title: "Your details" };

type Props = { searchParams: Promise<SearchParams> };

export default function BookPage({ searchParams }: Props) {
  return (
    <>
      <h1 className="mb-6 text-4xl font-bold">Your details</h1>
      <Suspense fallback={<Loading>Loading your table…</Loading>}>
        <Details searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Details({ searchParams }: Props) {
  const params = await searchParams;
  const { date, party } = readSearch(params);
  const slot = (await getSlots(date)).find((slot) => String(slot.id) === params.slot);
  const otherTimes = (
    <Link href={{ pathname: "/", query: { date, party } }} className="link">
      Choose another time
    </Link>
  );

  if (!slot || slot.spaces_left < party) {
    return (
      <>
        <p className="mb-4">This time is no longer available for your party.</p>
        {otherTimes}
      </>
    );
  }

  return (
    <>
      <BookingSummary startsAt={slot.starts_at} party={party} />
      <p className="mt-3 mb-8">{otherTimes}</p>
      <BookingForm slotId={slot.id} party={party} action={bookTable} />
    </>
  );
}
