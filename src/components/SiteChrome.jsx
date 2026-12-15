"use client";

import { usePathname } from "next/navigation";

// The homepage runs its own navigation and closing section. Every other
// route uses the shared site header and footer.
export default function SiteChrome({ header, footer, children }) {
  const pathname = usePathname();
  if (pathname === "/") return children;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-signal focus:bg-signal focus:px-4 focus:py-2 focus:text-shaft"
      >
        Skip to content
      </a>
      {header}
      <main id="main" className="site-main">
        {children}
      </main>
      {footer}
    </>
  );
}
