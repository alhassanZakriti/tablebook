"use client";

import { useActionState } from "react";
import type { BookingFormState } from "@/app/actions";

type Props = {
  slotId: number;
  party: number;
  // Passed in as a prop, so tests can use a fake action instead of a server.
  action: (previous: BookingFormState, formData: FormData) => Promise<BookingFormState>;
};

export function BookingForm({ slotId, party, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="grid gap-5">
      <input type="hidden" name="slot" value={slotId} />
      <input type="hidden" name="party" value={party} />

      <Field
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={100}
        defaultValue={state.values?.name}
        errors={state.errors?.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        hint="We'll send your confirmation here."
        defaultValue={state.values?.email}
        errors={state.errors?.email}
      />
      <Field
        label="Phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        hint="In case we need to reach you about your table."
        maxLength={30}
        defaultValue={state.values?.phone}
        errors={state.errors?.phone}
      />

      {state.message && (
        <p role="alert" className="font-medium text-tomato">
          {state.message}
        </p>
      )}
      <button className="button" disabled={pending}>
        {pending ? "Booking…" : "Book table"}
      </button>
    </form>
  );
}

type FieldProps = React.ComponentProps<"input"> & {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
};

function Field({ label, name, hint, errors, ...inputProps }: FieldProps) {
  return (
    <div className="grid gap-1">
      <label htmlFor={name} className="font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="text-muted">
          {hint}
        </p>
      )}
      <input
        {...inputProps}
        id={name}
        name={name}
        required
        aria-invalid={errors ? true : undefined}
        aria-describedby={`${name}-hint ${name}-error`}
        className="input"
      />
      {errors && (
        <p id={`${name}-error`} role="alert" className="text-tomato">
          {errors.join(" ")}
        </p>
      )}
    </div>
  );
}
