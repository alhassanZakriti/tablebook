import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="mb-4 text-4xl font-bold">We can&apos;t find that page</h1>
      <p className="mb-6">
        If you followed a link from your confirmation email, check that you copied all of it.
      </p>
      <Link href="/" className="link">
        Book a table
      </Link>
    </>
  );
}
