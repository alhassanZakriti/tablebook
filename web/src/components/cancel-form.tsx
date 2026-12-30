"use client";

import { useActionState } from "react";
import type { CancelFormState } from "@/app/actions";

type Props = {
  token: string;
  action: (previous: CancelFormState, formData: FormData) => Promise<CancelFormState>;
};

export function CancelForm({ token, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="grid justify-items-start gap-4">
      <input type="hidden" name="token" value={token} />
      {state.message && (
        <p role="alert" className="font-medium text-tomato">
          {state.message}
        </p>
      )}
      <button className="button button-danger" disabled={pending}>
        {pending ? "Cancelling…" : "Cancel booking"}
      </button>
    </form>
  );
}
