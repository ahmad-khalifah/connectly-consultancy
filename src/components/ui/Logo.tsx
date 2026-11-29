// The official Connectly logo, served unchanged from /public/brand. Never recolour, stretch
// or place it on a dark background (see docs/brand/README.md).

/* eslint-disable @next/next/no-img-element */
export function Logo({ className }: { className?: string }) {
  return <img src="/brand/connectly-logo-horizontal.svg" alt="Connectly" width={468} height={85} className={className} />;
}

export function Mark({ className }: { className?: string }) {
  return <img src="/brand/connectly-mark.svg" alt="" aria-hidden width={100} height={100} className={className} />;
}
