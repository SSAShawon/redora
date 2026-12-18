export function LoadingState({
  label = "Loading...",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-2xl border border-[#F1D8DC] bg-white px-6 py-14 text-center"
    >
      <span
        aria-hidden="true"
        className="h-9 w-9 animate-spin rounded-full border-3 border-[#FCEAEC] border-t-[#B91C35]"
      />
      <p className="mt-4 text-sm font-medium text-[#77717A]">{label}</p>
    </div>
  );
}
