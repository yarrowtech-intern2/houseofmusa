/** Swaps via Tailwind's `dark:` variant (next-themes toggles the `dark` class on <html>). */
export function Logo({ className = "h-6 w-auto" }: { className?: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo/logo-dark.png" alt="Haus of Musa" className={`${className} block dark:hidden`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo/logo-light.png" alt="Haus of Musa" className={`${className} hidden dark:block`} />
    </>
  );
}
