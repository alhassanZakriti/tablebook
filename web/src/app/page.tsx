import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { SearchForm } from "@/components/search-form";
import { SlotList } from "@/components/slot-list";
import { getSlots, getVenue } from "@/lib/api";
import { formatDate, formatGuests, today } from "@/lib/format";
import { readSearch, type SearchParams } from "@/lib/search";

type Props = { searchParams: Promise<SearchParams> };

export default function HomePage({ searchParams }: Props) {
  return (
    <>
      <h1 className="text-4xl font-bold">Book a table</h1>
      <Suspense fallback={<Loading>Loading…</Loading>}>
        <Search searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Search({ searchParams }: Props) {
  const { date, party } = readSearch(await searchParams);
  const venue = await getVenue();
  // Someone may type a bigger party into the URL than the form allows.
  const size = Math.min(party, venue.max_party_size);

  return (
    <>
      <p className="mt-2 mb-8 text-lg text-muted">
        At {venue.name}. For more than {formatGuests(venue.max_party_size)}, please call us.
      </p>
      <SearchForm date={date} party={size} minDate={today()} maxParty={venue.max_party_size} />

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">
          {formatDate(date)}, {formatGuests(size)}
        </h2>
        {/* A new key for each search makes React show the loading text again. */}
        <Suspense key={`${date} ${size}`} fallback={<Loading>Finding times…</Loading>}>
          <Slots date={date} party={size} />
        </Suspense>
      </section>
    </>
  );
}

async function Slots({ date, party }: { date: string; party: number }) {
  return <SlotList slots={await getSlots(date)} date={date} party={party} />;
}
