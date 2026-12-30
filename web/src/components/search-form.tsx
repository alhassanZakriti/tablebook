import Form from "next/form";
import { formatGuests } from "@/lib/format";

type Props = { date: string; party: number; minDate: string; maxParty: number };

/** Puts the date and party size in the URL, so a refresh or the back button keeps them. */
export function SearchForm({ date, party, minDate, maxParty }: Props) {
  const sizes = Array.from({ length: maxParty }, (_, index) => index + 1);

  return (
    <Form action="/" scroll={false} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <label className="grid gap-1 font-medium">
        Date
        <input
          type="date"
          name="date"
          required
          min={minDate}
          defaultValue={date}
          className="input"
        />
      </label>
      <label className="grid gap-1 font-medium">
        Party size
        <select name="party" defaultValue={party} className="input">
          {sizes.map((size) => (
            <option key={size} value={size}>
              {formatGuests(size)}
            </option>
          ))}
        </select>
      </label>
      <button className="button">Show times</button>
    </Form>
  );
}
