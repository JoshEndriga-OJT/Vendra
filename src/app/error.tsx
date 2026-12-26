"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="wrap py-24 text-center">
      <h1 className="page-title">Something went wrong</h1>
      <p className="mb-6 text-slate-500">We couldn&apos;t load this page. Please try again.</p>
      <button className="btn-primary" onClick={reset}>Try again</button>
    </main>
  );
}
