export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="38" height="38" fill="#17365D" />
      <rect x="4" y="4" width="32" height="32" stroke="#EAF1F8" strokeWidth="1" strokeOpacity="0.45" />
      <path d="M12 13V27M16.5 13L22.5 27M22.5 13L16.5 27" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="square" />
      <path d="M26 13V27M31 13V27M26 20H31" stroke="#EAF1F8" strokeWidth="1.75" strokeLinecap="square" />
    </svg>
  );
}
