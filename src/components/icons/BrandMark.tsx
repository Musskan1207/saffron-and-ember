export function BrandMark({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="#B84A32" />
      <path
        d="M20 9C17.2 14.2 13 17.5 13 23C13 27.1421 16.134 30.5 20 30.5C23.866 30.5 27 27.1421 27 23C27 17.5 22.8 14.2 20 9Z"
        stroke="#FBF7F2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 17.5C18.5 20 17 21.8 17 24C17 25.8 18.35 27.2 20 27.2C21.65 27.2 23 25.8 23 24C23 21.8 21.5 20 20 17.5Z"
        fill="#F5C26B"
      />
    </svg>
  );
}
