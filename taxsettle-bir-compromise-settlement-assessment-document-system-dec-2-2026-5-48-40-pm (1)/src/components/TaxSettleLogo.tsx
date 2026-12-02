import React from 'react';

interface TaxSettleLogoProps {
  size?: number;
  className?: string;
}

export const TaxSettleLogo: React.FC<TaxSettleLogoProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Shield base in BIR Deep Navy */}
      <path
        d="M24 3L6 10.5V22.5C6 33.8 13.7 43.3 24 46C34.3 43.3 42 33.8 42 22.5V10.5L24 3Z"
        fill="#0B2D5B"
      />
      {/* Gold inner border */}
      <path
        d="M24 6.2L9.2 12.4V22.5C9.2 31.9 15.5 40 24 42.6C32.5 40 38.8 31.9 38.8 22.5V12.4L24 6.2Z"
        stroke="#CA8A04"
        strokeWidth="1.6"
      />
      {/* Document & balance geometry */}
      <rect x="16" y="14" width="16" height="20" rx="2" fill="#FFFFFF" />
      <rect x="19" y="18" width="10" height="2.2" rx="1" fill="#0B2D5B" />
      <rect x="19" y="22.5" width="7" height="2.2" rx="1" fill="#475569" />
      {/* Crimson check/seal accent */}
      <circle cx="30" cy="30" r="6" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M27.6 30L29.2 31.6L32.6 28.2"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
