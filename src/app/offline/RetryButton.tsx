"use client";

export function RetryButton() {
  return (
    <button onClick={() => window.location.reload()} className="btn">
      Try again
    </button>
  );
}
