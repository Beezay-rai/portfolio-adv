import type { Metadata } from "next";
import { RetryButton } from "./RetryButton";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };
export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-2xl text-accent">
        ⌁
      </div>
      <h1 className="text-3xl">You&apos;re offline</h1>
      <p className="mt-3 max-w-sm text-ink-soft">
        This page isn&apos;t saved on your device yet. Pages you&apos;ve already visited are still
        available — check your connection and try again.
      </p>
      <div className="mt-8 flex gap-3">
        <RetryButton />
        <a href="/" className="btn-ghost">
          Go home
        </a>
      </div>
    </main>
  );
}
