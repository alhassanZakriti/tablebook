"use client"; // error boundaries run in the browser

/** Shown when a page fails to load, for example because the API is down. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <h1 className="mb-4 text-4xl font-bold">This page couldn&apos;t load</h1>
      <p className="mb-6">
        Our booking system isn&apos;t responding. Wait a moment, then try again.
      </p>
      <button className="button" onClick={() => retry()}>
        Try again
      </button>
    </>
  );
}
