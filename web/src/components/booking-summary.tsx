import { formatDate, formatGuests, formatTime } from "@/lib/format";

type Props = { startsAt: string; party: number; name?: string };

/** When, and for how many. Shown on every page after a time is chosen. */
export function BookingSummary({ startsAt, party, name }: Props) {
  return (
    <div className="border-l-4 border-cloth pl-4">
      <p className="text-xl font-semibold">
        {formatDate(startsAt)} at {formatTime(startsAt)}
      </p>
      <p className="text-muted">
        {formatGuests(party)}
        {name && `, booked by ${name}`}
      </p>
    </div>
  );
}
