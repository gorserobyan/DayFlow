export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-indigo-500 to-violet-600 shadow-sm">
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
          <path d="M8 18c2.5-5 5.5-8 9-8 2.6 0 4.2 1.5 4.2 3.6 0 4.1-6 4.6-6 8.6 0 .8.2 1.5.6 2" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && <span className="text-[17px] font-semibold tracking-tight">DayFlow</span>}
    </div>
  );
}
