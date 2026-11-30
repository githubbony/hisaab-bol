interface BrandLogoProps {
  className?: string;
  size?: number;
}

export function BrandMark({ className = '', size = 36 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#4A1D6B" />
      {/* Open ledger base */}
      <path
        d="M9 13.5C9 12.1193 10.1193 11 11.5 11H18.5C19.3284 11 20 11.6716 20 12.5V28.5C20 27.6716 19.3284 27 18.5 27H11.5C10.1193 27 9 25.8807 9 24.5V13.5Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />
      <path
        d="M31 13.5C31 12.1193 29.8807 11 28.5 11H21.5C20.6716 11 20 11.6716 20 12.5V28.5C20 27.6716 20.6716 27 21.5 27H28.5C29.8807 27 31 25.8807 31 24.5V13.5Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />
      {/* Warm yellow voice wave / mic bars */}
      <rect x="13" y="17.5" width="2.6" height="6" rx="1.3" fill="#F5B700" />
      <rect x="18.7" y="13" width="2.6" height="15" rx="1.3" fill="#F5B700" />
      <rect x="24.4" y="16" width="2.6" height="9" rx="1.3" fill="#F5B700" />
    </svg>
  );
}
