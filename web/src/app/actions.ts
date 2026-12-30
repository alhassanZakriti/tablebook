"use server";

// Server Actions: forms call these functions, but they run on the Next.js server.
// Django checks all the input, so the rules live in one place.

import { redirect } from "next/navigation";
import * as api from "@/lib/api";

export type BookingFormState = {
  message?: string;
  errors?: api.FieldErrors;
  // What the guest typed. React clears a form after its action runs, so we fill it in again.
  values?: { name: string; email: string; phone: string };
};

export async function bookTable(
  _previous: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const text = (name: string) => String(formData.get(name) ?? "");
  const values = { name: text("name"), email: text("email"), phone: text("phone") };

  let result: api.CreateResult;
  try {
    result = await api.createBooking({ slot: text("slot"), party_size: text("party"), ...values });
  } catch (error) {
    console.error(error);
    // After a timeout we can't know whether the booking was saved, so don't claim that it failed.
    return {
      message:
        "We couldn't confirm your booking. Check your email, and try again if nothing has arrived.",
      values,
    };
  }

  if (result.outcome === "refused") return { message: result.reason, values };
  if (result.outcome === "invalid") {
    const { slot, party_size } = result.errors;
    return {
      message: slot || party_size ? "Go back and choose your time again." : undefined,
      errors: result.errors,
      values,
    };
  }
  // Redirecting after a successful POST means a refresh can't book a second table.
  // redirect() works by throwing, so it must stay outside the try block.
  redirect(`/confirmed/${result.token}`);
}

export type CancelFormState = { message?: string };

export async function cancelTable(
  _previous: CancelFormState,
  formData: FormData,
): Promise<CancelFormState> {
  const token = String(formData.get("token") ?? "");
  let refusal: string | null;
  try {
    refusal = await api.cancelBooking(token);
  } catch (error) {
    console.error(error);
    return { message: "We couldn't cancel your booking. Please try again." };
  }
  if (refusal) return { message: refusal };
  // Load the page again: it now shows the booking as cancelled.
  redirect(`/cancel/${encodeURIComponent(token)}`);
}
