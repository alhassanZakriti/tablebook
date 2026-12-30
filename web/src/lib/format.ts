// The venue's time zone. Guests must see the venue's local time wherever they, or the server, are.
const TIME_ZONE = "Europe/London";

/** "19:00" */
export function formatTime(startsAt: string) {
  return new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone: TIME_ZONE }).format(
    new Date(startsAt),
  );
}

/** "Saturday 2 January 2027" from a time, or from a plain "2027-01-02" date */
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  })
    .format(new Date(value))
    .replace(",", "");
}

/** Today at the venue, as "2027-01-02". The en-CA locale happens to use this format. */
export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

export function formatGuests(count: number) {
  return count === 1 ? "1 guest" : `${count} guests`;
}
