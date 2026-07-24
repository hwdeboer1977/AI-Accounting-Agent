// Facturis wordmark — violet lock mark + serif name.
export function BrandMark({ size = 30 }) {
  return (
    <span
      className="grid place-items-center rounded-[9px] bg-gradient-to-br from-brand to-[#5b49d6] shadow-glow ring-1 ring-white/10"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size * 0.53}
        height={size * 0.53}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    </span>
  );
}

export function Brand({ size = 30, sub }) {
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark size={size} />
      <div className="leading-tight">
        <div className="font-display text-[19px] text-fg">Facturis</div>
        {sub && <div className="text-[11px] text-fg-faint">{sub}</div>}
      </div>
    </div>
  );
}
