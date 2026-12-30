import { today } from "./format";

export type SearchParams = Record<string, string | string[] | undefined>;

/** Read the date and party size from the URL. Anyone can edit a URL, so bad values get defaults. */
export function readSearch(params: SearchParams) {
  const party = Number(params.party);
  return {
    date: isDate(params.date) ? params.date : today(),
    party: Number.isInteger(party) && party > 0 ? party : 2,
  };
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // Comparing the round trip rejects dates that don't exist, such as 2027-02-31.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
