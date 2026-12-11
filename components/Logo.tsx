export function Logo() {
  return (
    <a className="brand" href="#home" aria-label="Qivento home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 42 42" fill="none">
          <path d="M21 3.5 37.5 13v16L21 38.5 4.5 29V13L21 3.5Z" stroke="currentColor" strokeWidth="2.2" />
          <path d="M13 14.5 21 10l8 4.5v9L21 28l-8-4.5v-9Z" stroke="currentColor" strokeWidth="2.2" />
          <path d="m21 28 7 7M29 14.5l-8 4.6-8-4.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span>QIVENTO<span className="period">.</span></span>
    </a>
  );
}