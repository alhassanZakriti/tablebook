import Link from "next/link";
import type { Slot } from "@/lib/api";
import { formatTime } from "@/lib/format";

type Props = { slots: Slot[]; date: string; party: number };

export function SlotList({ slots, date, party }: Props) {
  if (slots.length === 0) {
    return <p>There are no times to book on this day. Try another date.</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {slots.map((slot) => {
        const time = (
          <span className="block text-xl font-semibold">{formatTime(slot.starts_at)}</span>
        );
        return (
          <li key={slot.id}>
            {slot.spaces_left >= party ? (
              <Link
                href={{ pathname: "/book", query: { date, party, slot: slot.id } }}
                className="block rounded-md border-2 border-cloth px-4 py-3 text-cloth hover:bg-cloth-pale"
              >
                {time}
                Book
              </Link>
            ) : (
              <div className="rounded-md border-2 border-transparent bg-gray-100 px-4 py-3 text-muted">
                {time}
                {slot.spaces_left === 0 ? "Full" : `Only ${slot.spaces_left} left`}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
