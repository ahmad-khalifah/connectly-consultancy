// The official Connectly logo files, served unchanged (resized only) from /public/brand.
// Use the standard version on light backgrounds and the reverse version on dark green.
// Originals: docs/brand/originals. Never recolour, stretch or redraw.

/* eslint-disable @next/next/no-img-element */
export function Logo({ className, reverse = false }: { className?: string; reverse?: boolean }) {
  return (
    <img
      src={reverse ? "/brand/connectly-horizontal-reverse.png" : "/brand/connectly-horizontal.png"}
      alt="Connectly"
      width={720}
      height={167}
      className={className}
    />
  );
}

export function Symbol({ className, reverse = false }: { className?: string; reverse?: boolean }) {
  return <img src={reverse ? "/brand/connectly-symbol-reverse.png" : "/brand/connectly-symbol.png"} alt="" aria-hidden width={256} height={256} className={className} />;
}
