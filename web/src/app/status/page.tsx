import { connection } from "next/server";
import { Suspense } from "react";
import { getHealth, type Health } from "@/lib/api";

const messages: Record<Health, string> = {
  ok: "Healthy: the API and database are running.",
  "database-unavailable": "The API is running, but it can't reach the database.",
  "api-unreachable": "The API can't be reached.",
};

async function SystemStatus() {
  // Wait for a real request, so the check runs on every visit and not at build time.
  await connection();
  const health = await getHealth();

  return <p className={health === "ok" ? "text-cloth" : "text-tomato"}>{messages[health]}</p>;
}

export default function StatusPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">System status</h1>
      <div className="mt-4">
        <Suspense fallback={<p className="text-muted">Checking…</p>}>
          <SystemStatus />
        </Suspense>
      </div>
    </>
  );
}
