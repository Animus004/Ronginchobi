export function Alpona({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <path d="M32 29C20 21 25 13 32 6c7 7 12 15 0 23Zm3 3c8-12 16-7 23 0-7 7-15 12-23 0Zm-3 3c12 8 7 16 0 23-7-7-12-15 0-23Zm-3-3C21 44 13 39 6 32c7-7 15-12 23 0Z" />
      <path d="M28 28C18 30 13 24 13 13c11 0 17 5 15 15Zm8 0c-2-10 4-15 15-15 0 11-5 17-15 15Zm0 8c10-2 15 4 15 15-11 0-17-5-15-15Zm-8 0c2 10-4 15-15 15 0-11 5-17 15-15Z" />
      <circle cx="32" cy="32" r="3.5" />
      <path d="M32 10v11m0 22v11M10 32h11m22 0h11" />
      <circle cx="32" cy="2" r="1" /><circle cx="62" cy="32" r="1" /><circle cx="32" cy="62" r="1" /><circle cx="2" cy="32" r="1" />
    </svg>
  )
}

export function AlponaCorner({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M3 116V3h113M10 100V10h90M4 61c22 0 33-16 33-28 0-12-16-12-16-2 0 6 8 6 8 0M61 4c0 22-16 33-28 33-12 0-12-16-2-16 6 0 6 8 0 8" />
      <path d="M12 79c24-4 34-16 39-29m28-38c-4 24-16 34-29 39m-7-8c13-4 23-1 32 10-13 5-25 1-32-10Zm0 0c-4 13-1 23 10 32 5-13 1-25-10-32Z" />
      <circle cx="52" cy="14" r="2" /><circle cx="14" cy="52" r="2" /><circle cx="18" cy="18" r="2" />
    </svg>
  )
}

export function AlponaDivider() {
  return <div className="alpona-divider" aria-hidden="true"><span /><Alpona /><span /></div>
}
