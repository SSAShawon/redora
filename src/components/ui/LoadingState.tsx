export function LoadingState({
  label = "Loading...",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-3xl border border-mist bg-white px-6 py-16 text-center"
    >
      <span
        aria-hidden="true"
        className="h-9 w-9 animate-spin-slow rounded-full border-[3px] border-blush border-t-crimson"
      />
      <p className="mt-4 font-mono text-[0.6875rem] font-semibold tracking-[0.16em] text-muted uppercase">
        {label}
      </p>
    </div>
  );
}
