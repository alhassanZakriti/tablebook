// The one place that talks to the Django API. Only import this from server code:
// API_URL is an address inside the Docker network that browsers cannot reach.

export type Health = "ok" | "database-unavailable" | "api-unreachable";

export type Venue = { name: string; max_party_size: number };

export type Slot = { id: number; starts_at: string; spaces_left: number };

export type Booking = {
  name: string;
  party_size: number;
  starts_at: string;
  status: "confirmed" | "cancelled" | "no_show";
};

export type NewBooking = {
  slot: string;
  party_size: string;
  name: string;
  email: string;
  phone: string;
};

export type FieldErrors = Partial<Record<keyof NewBooking, string[]>>;

export type CreateResult =
  | { outcome: "created"; token: string }
  | { outcome: "invalid"; errors: FieldErrors } // 400: something was typed wrong
  | { outcome: "refused"; reason: string }; // 409: a booking rule said no, such as a full slot

function request(path: string, init?: RequestInit) {
  return fetch(`${process.env.API_URL}/api${path}`, {
    ...init,
    // Longer than the ~4s the API can take to notice that the database is gone.
    signal: AbortSignal.timeout(10_000),
  });
}

function unexpected(response: Response) {
  return new Error(`Unexpected API response: ${response.status}`);
}

export async function getHealth(): Promise<Health> {
  try {
    const response = await request("/health");
    if (response.ok) return "ok";
    if (response.status === 503) return "database-unavailable";
    return "api-unreachable";
  } catch {
    // fetch throws when there is no response at all: connection refused, DNS failure, timeout.
    return "api-unreachable";
  }
}

export async function getVenue(): Promise<Venue> {
  const response = await request("/venue");
  if (!response.ok) throw unexpected(response);
  return response.json();
}

export async function getSlots(date: string): Promise<Slot[]> {
  const response = await request(`/slots?${new URLSearchParams({ date })}`);
  if (!response.ok) throw unexpected(response);
  return response.json();
}

/** The booking behind a link, or null if the link is wrong. */
export async function getBooking(token: string): Promise<Booking | null> {
  const response = await request(`/bookings/${encodeURIComponent(token)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw unexpected(response);
  return response.json();
}

export async function createBooking(booking: NewBooking): Promise<CreateResult> {
  const response = await request("/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(booking),
  });
  if (response.status === 201) return { outcome: "created", token: (await response.json()).token };
  if (response.status === 400) return { outcome: "invalid", errors: await response.json() };
  if (response.status === 409)
    return { outcome: "refused", reason: (await response.json()).detail };
  throw unexpected(response);
}

/** Cancel a booking. Returns the reason if the API refuses, or null when it worked. */
export async function cancelBooking(token: string): Promise<string | null> {
  const response = await request(`/bookings/${encodeURIComponent(token)}/cancel`, {
    method: "POST",
  });
  if (response.ok) return null;
  if (response.status === 404 || response.status === 409) return (await response.json()).detail;
  throw unexpected(response);
}
