/** How many more dishes the kitchen takes now. */
export function FreeStoves({ free, total }: { free: number; total: number }) {
  return (
    <p role="status" className={`flex items-center gap-1 whitespace-nowrap ${free === 0 ? "text-[#a5352b]" : ""}`}>
      <span aria-hidden className="gm-icon gm-icon-kitchen size-6" />
      <span className="sr-only">
        Fogões livres: {free} de {total}
      </span>
      {/* The key makes it pop at each dish that goes to a stove. */}
      <span key={free} aria-hidden className="gm-pop tabular-nums">
        {free}/{total}
      </span>
    </p>
  );
}
