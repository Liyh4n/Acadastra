import React from 'react';

interface AcadastraLogoProps {
  className?: string;
}

/**
 * Clean geometric brand mark: 3 stacked closed books topped with an open book.
 */
export const AcadastraLogo: React.FC<AcadastraLogoProps> = ({
  className = 'w-7 h-7',
}) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Open book resting on top */}
      <path
        d="M20 14.5C17.4 12.2 13.6 11.4 9.5 11.8L8.5 11.9V17.4C12.8 17.1 16.9 17.6 20 19.6C23.1 17.6 27.2 17.1 31.5 17.4V11.9L30.5 11.8C26.4 11.4 22.6 12.2 20 14.5Z"
        fill="var(--primary-light)"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M20 14.5V19.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Top closed book (#1 of 3 in stack) */}
      <rect
        x="8"
        y="21.2"
        width="23"
        height="4.4"
        rx="1.5"
        fill="currentColor"
      />
      <path
        d="M11.2 23.4H28.5"
        stroke="var(--surface)"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Middle closed book (#2 of 3 in stack) */}
      <rect
        x="6.5"
        y="26.4"
        width="26"
        height="4.4"
        rx="1.5"
        fill="currentColor"
        opacity="0.8"
      />
      <path
        d="M9.7 28.6H29.8"
        stroke="var(--surface)"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Bottom closed book (#3 of 3 in stack) */}
      <rect
        x="5"
        y="31.6"
        width="29"
        height="4.6"
        rx="1.6"
        fill="currentColor"
        opacity="0.62"
      />
      <path
        d="M8.5 33.9H31.2"
        stroke="var(--surface)"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
};
