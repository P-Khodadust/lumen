/** The letter L with a lamp above its foot. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-wide text-lg font-bold tracking-[-0.02em]">
      <svg aria-hidden viewBox="0 0 20 20" className="size-5">
        <path d="M1 1h5.5v13H19v5H1z" fill="currentColor" />
        <circle cx="14.5" cy="6" r="4" className="fill-rose" />
      </svg>
      Lumen
    </span>
  );
}
